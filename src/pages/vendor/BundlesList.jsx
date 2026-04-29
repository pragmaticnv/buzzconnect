import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Package, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

export function BundlesList() {
  const { business } = useAuthStore();
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (business) {
      fetchBundles();
    }
  }, [business]);

  const fetchBundles = async () => {
    try {
      // First, get collaborations involving this business
      const { data: collabs } = await supabase
        .from('collaborations')
        .select('id')
        .or(`initiator_business_id.eq.${business.id},partner_business_id.eq.${business.id}`);

      const collabIds = collabs?.map(c => c.id) || [];

      if (collabIds.length > 0) {
        // Fetch bundles for these collaborations
        const { data: bundlesData } = await supabase
          .from('bundles')
          .select(`
            *,
            collaboration:collaboration_id (
              initiator:initiator_business_id(id, name),
              partner:partner_business_id(id, name)
            )
          `)
          .in('collaboration_id', collabIds);
          
        setBundles(bundlesData || []);
      }
    } catch (error) {
      console.error('Error fetching bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading bundles...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-heading font-bold mb-2">My Bundles</h1>
          <p className="text-text-muted">Manage your co-created packages and deals.</p>
        </div>
        <Link to="/dashboard/bundles/new">
          <Button className="flex items-center gap-2 rounded-full shadow-glow">
            <Plus size={20} /> Create Bundle
          </Button>
        </Link>
      </div>

      {bundles.length === 0 ? (
        <div className="text-center py-16 bg-surface border border-border rounded-2xl shadow-soft">
          <Package size={48} className="mx-auto text-primary/50 mb-4" />
          <h2 className="text-xl font-heading font-bold mb-2">No Active Bundles</h2>
          <p className="text-text-muted mb-6">You haven't published any bundles yet.</p>
          <Link to="/dashboard/bundles/new">
            <Button className="rounded-full shadow-glow">Start Building</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bundles.map(bundle => {
             const collab = bundle.collaboration;
             const partnerName = collab?.initiator?.id === business.id ? collab?.partner?.name : collab?.initiator?.name;

             return (
              <div key={bundle.id} className="bg-surface rounded-2xl border border-border overflow-hidden hover:-translate-y-1 hover:shadow-glow transition-all duration-300 group">
                <div className="h-48 bg-bg relative overflow-hidden">
                  {bundle.cover_image_url ? (
                    <img src={bundle.cover_image_url} alt={bundle.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-bg text-primary font-heading font-bold text-4xl">
                      {bundle.title.charAt(0)}
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-primary text-bg font-bold px-3 py-1 rounded-full text-xs shadow-lg">
                    {bundle.discount_percent}% OFF
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-heading font-bold mb-2 truncate text-white">{bundle.title}</h3>
                  <p className="text-sm text-text-muted mb-4 line-clamp-2 leading-relaxed">{bundle.description}</p>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-border">
                    <div className="text-sm">
                      <span className="text-text-muted block text-xs uppercase tracking-wider mb-1">Partner</span>
                      <span className="font-medium truncate block max-w-[120px] text-white">{partnerName || 'Unknown'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-text-muted block text-xs uppercase tracking-wider mb-1">Total Price</span>
                      <span className="font-bold text-primary text-xl">₹{bundle.total_price}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
}
