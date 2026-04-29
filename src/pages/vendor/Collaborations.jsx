import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Handshake, MessageSquare, PackagePlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Collaborations() {
  const { business } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('active'); // active, pending, history
  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (business) {
      fetchCollaborations();
    }
  }, [business]);

  const fetchCollaborations = async () => {
    setLoading(true);
    // Fetch collaborations where business is either initiator or partner
    const { data, error } = await supabase
      .from('collaborations')
      .select(`
        *,
        initiator:initiator_business_id(id, name, category, logo_url),
        partner:partner_business_id(id, name, category, logo_url)
      `)
      .or(`initiator_business_id.eq.${business.id},partner_business_id.eq.${business.id}`)
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setCollaborations(data);
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from('collaborations')
      .update({ status, updated_at: new Date() })
      .eq('id', id);
    
    if (!error) {
      fetchCollaborations();
    }
  };

  const activeCollabs = collaborations.filter(c => c.status === 'accepted' || c.status === 'active');
  const pendingCollabs = collaborations.filter(c => c.status === 'pending');
  const historyCollabs = collaborations.filter(c => c.status === 'rejected' || c.status === 'ended');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Collaborations</h1>
        <p className="text-text-muted">Manage your partnerships with other businesses.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {['active', 'pending', 'history'].map(tab => (
          <button 
            key={tab}
            className={`px-6 py-3 font-medium text-sm capitalize transition-colors border-b-2 ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-text-muted">Loading...</p>
        ) : (
          <>
            {activeTab === 'active' && (
              activeCollabs.length === 0 ? (
                <div className="text-center p-8 bg-surface border border-border rounded-xl">
                  <p className="text-text-muted">No active collaborations.</p>
                </div>
              ) : (
                activeCollabs.map(c => {
                  const otherBusiness = c.initiator_business_id === business.id ? c.partner : c.initiator;
                  return (
                    <div key={c.id} className="bg-surface border border-border p-5 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-bg border border-border overflow-hidden">
                          {otherBusiness.logo_url && <img src={otherBusiness.logo_url} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <h3 className="font-bold">{otherBusiness.name}</h3>
                          <span className="text-xs px-2 py-0.5 bg-bg rounded-full text-text-muted capitalize">{otherBusiness.category}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="gap-2 text-xs" onClick={() => navigate('/dashboard/messages')}>
                          <MessageSquare size={14} /> Message
                        </Button>
                        <Button size="sm" className="gap-2 text-xs bg-accent text-accent-foreground hover:bg-accent/90 border-none" onClick={() => navigate(`/dashboard/bundles/new?collab=${c.id}`)}>
                          <PackagePlus size={14} /> Build Bundle
                        </Button>
                      </div>
                    </div>
                  );
                })
              )
            )}

            {activeTab === 'pending' && (
              pendingCollabs.length === 0 ? (
                <div className="text-center p-8 bg-surface border border-border rounded-xl">
                  <p className="text-text-muted">No pending requests.</p>
                </div>
              ) : (
                pendingCollabs.map(c => {
                  const isReceived = c.partner_business_id === business.id;
                  const otherBusiness = isReceived ? c.initiator : c.partner;
                  return (
                    <div key={c.id} className="bg-surface border border-border p-5 rounded-xl">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-bg border border-border overflow-hidden">
                            {otherBusiness.logo_url && <img src={otherBusiness.logo_url} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <span className="text-xs font-medium text-primary uppercase tracking-wider">{isReceived ? 'Received Invite' : 'Sent Invite'}</span>
                            <h3 className="font-bold">{otherBusiness.name}</h3>
                          </div>
                        </div>
                        <span className="text-xs text-text-muted">{new Date(c.created_at).toLocaleDateString()}</span>
                      </div>
                      
                      {c.message && (
                        <div className="bg-bg p-3 rounded-lg text-sm text-text-muted mb-4 border border-border/50 italic">
                          "{c.message}"
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        {isReceived ? (
                          <>
                            <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-50" onClick={() => updateStatus(c.id, 'rejected')}>Decline</Button>
                            <Button size="sm" onClick={() => updateStatus(c.id, 'accepted')}>Accept</Button>
                          </>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(c.id, 'ended')}>Cancel Request</Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )
            )}

            {activeTab === 'history' && (
              historyCollabs.length === 0 ? (
                <div className="text-center p-8 bg-surface border border-border rounded-xl">
                  <p className="text-text-muted">No collaboration history.</p>
                </div>
              ) : (
                historyCollabs.map(c => {
                  const otherBusiness = c.initiator_business_id === business.id ? c.partner : c.initiator;
                  return (
                    <div key={c.id} className="bg-surface border border-border p-4 rounded-xl flex items-center justify-between opacity-75">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${c.status === 'rejected' ? 'bg-red-500' : 'bg-gray-400'}`}></span>
                        <div>
                          <h3 className="font-bold text-sm">{otherBusiness.name}</h3>
                          <span className="text-xs text-text-muted capitalize">{c.status}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
