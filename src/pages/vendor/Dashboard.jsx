import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Package, Users, MessageSquare, ArrowRight } from 'lucide-react';
import { VendorCard } from '../../components/vendor/VendorCard';
import { Button } from '../../components/ui/Button';

export function Dashboard() {
  const { business } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ products: 0, collabs: 0, invites: 0 });
  const [pendingInvites, setPendingInvites] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [recentThreads, setRecentThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (business) {
      fetchDashboardData();
    }
  }, [business]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Stats
      const [productsRes, collabsRes, invitesRes] = await Promise.all([
        supabase.from('products_services').select('id', { count: 'exact' }).eq('business_id', business.id),
        supabase.from('collaborations').select('id', { count: 'exact' })
          .or(`initiator_business_id.eq.${business.id},partner_business_id.eq.${business.id}`)
          .in('status', ['accepted', 'active']),
        supabase.from('collaborations').select('id', { count: 'exact' })
          .eq('partner_business_id', business.id)
          .eq('status', 'pending')
      ]);

      setStats({
        products: productsRes.count || 0,
        collabs: collabsRes.count || 0,
        invites: invitesRes.count || 0
      });

      // 2. Pending Invites (detailed)
      const { data: invites } = await supabase
        .from('collaborations')
        .select(`*, initiator:initiator_business_id(id, name, category, logo_url)`)
        .eq('partner_business_id', business.id)
        .eq('status', 'pending')
        .limit(3);
      if (invites) setPendingInvites(invites);

      // 3. Suggestions (simplified for MVP: just get a few random businesses not me)
      const { data: sugg } = await supabase
        .from('businesses')
        .select('*')
        .neq('id', business.id)
        .limit(4);
      if (sugg) setSuggestions(sugg);

      // 4. Recent Threads
      const { data: threads } = await supabase
        .from('collaborations')
        .select(`id, status, initiator:initiator_business_id(id, name, logo_url), partner:partner_business_id(id, name, logo_url)`)
        .or(`initiator_business_id.eq.${business.id},partner_business_id.eq.${business.id}`)
        .in('status', ['accepted', 'active'])
        .order('updated_at', { ascending: false })
        .limit(4);
      if (threads) setRecentThreads(threads);

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateInviteStatus = async (id, status) => {
    await supabase.from('collaborations').update({ 
      status, 
      updated_at: new Date().toISOString() 
    }).eq('id', id);
    fetchDashboardData();
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Welcome back, {business?.name}</h1>
        <p className="text-text-muted">Here's what's happening with your business today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Active Listings', value: stats.products, icon: Package, color: 'text-primary' },
          { label: 'Active Collabs', value: stats.collabs, icon: Users, color: 'text-secondary' },
          { label: 'Pending Invites', value: stats.invites, icon: MessageSquare, color: 'text-accent-foreground' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-surface p-6 rounded-2xl border border-border shadow-soft flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full bg-bg flex items-center justify-center ${s.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-text-muted">{s.label}</p>
                <p className="text-2xl font-bold font-heading">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Pending Invites */}
          <div className="bg-surface rounded-2xl border border-border shadow-soft p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-heading font-bold">Collaboration Invites</h2>
              <Link to="/dashboard/collaborations" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View All <ArrowRight size={16} />
              </Link>
            </div>
            
            {pendingInvites.length === 0 ? (
              <p className="text-text-muted">No pending invites at the moment.</p>
            ) : (
              <div className="space-y-4">
                {pendingInvites.map(invite => (
                  <div key={invite?.id} className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center p-4 border border-border rounded-xl bg-bg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-surface border border-border overflow-hidden">
                        {invite?.initiator?.logo_url && <img src={invite.initiator.logo_url} className="w-full h-full object-cover" alt="" />}
                      </div>
                      <div>
                        <p className="font-bold">{invite?.initiator?.name || 'Unknown Business'}</p>
                        <p className="text-xs text-text-muted capitalize">{invite?.initiator?.category || 'Category'}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => updateInviteStatus(invite?.id, 'rejected')} className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-border text-text-muted text-sm hover:bg-surface">Decline</button>
                      <button onClick={() => updateInviteStatus(invite?.id, 'accepted')} className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary/90">Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Suggestions */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-heading font-bold">Partner Suggestions</h2>
              <Link to="/discover" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                Explore Map <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {suggestions.map(s => (
                <VendorCard 
                  key={s.id} 
                  business={s} 
                  onViewProfile={() => {}} 
                  showInviteButton 
                  onInvite={() => {}} 
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Recent Messages */}
        <div className="lg:col-span-1">
          <div className="bg-surface rounded-2xl border border-border shadow-soft p-6">
            <h2 className="text-xl font-heading font-bold mb-6">Recent Messages</h2>
            {recentThreads.length === 0 ? (
              <p className="text-text-muted text-sm text-center py-8">No active conversations.</p>
            ) : (
              <div className="space-y-4">
                {recentThreads.map(t => {
                  const other = t?.initiator?.id === business?.id ? t?.partner : t?.initiator;
                  return (
                    <div key={t?.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg cursor-pointer transition-colors" onClick={() => navigate('/dashboard/messages')}>
                      <div className="w-10 h-10 rounded-full bg-surface border border-border overflow-hidden flex-shrink-0">
                        {other?.logo_url && <img src={other.logo_url} className="w-full h-full object-cover" alt="" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">{other?.name || 'Unknown'}</p>
                        <p className="text-xs text-text-muted truncate capitalize">Collab: {t?.status || 'unknown'}</p>
                      </div>
                    </div>
                  );
                })}
                <Button variant="outline" className="w-full mt-4 text-sm" onClick={() => navigate('/dashboard/messages')}>
                  Open Chat
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
