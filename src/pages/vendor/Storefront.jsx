import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Store, Package, Plus, Edit2, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function Storefront() {
  const { user, business } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'products'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);

  // Load products
  useEffect(() => {
    if (business) {
      fetchProducts();
    }
  }, [business]);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products_services')
      .select('*')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setProducts(data);
    }
  };

  const { register, handleSubmit } = useForm({
    defaultValues: business || {}
  });

  const onProfileSave = async (data) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          name: data.name,
          description: data.description,
          // Add other fields as needed
        })
        .eq('id', business.id);

      if (error) throw error;
      toast.success('Profile updated successfully');
      // trigger refresh in auth store ideally
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">My Storefront</h1>
          <p className="text-text-muted">Manage your business profile and listings.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button 
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'profile' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'}`}
          onClick={() => setActiveTab('profile')}
        >
          <Store size={18} /> Business Profile
        </button>
        <button 
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'products' ? 'border-primary text-primary' : 'border-transparent text-text-muted hover:text-text'}`}
          onClick={() => setActiveTab('products')}
        >
          <Package size={18} /> Products & Services
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-surface rounded-2xl shadow-soft border border-border p-6">
        {activeTab === 'profile' && (
          <form onSubmit={handleSubmit(onProfileSave)} className="max-w-2xl space-y-6">
            <Input label="Business Name" {...register('name')} />
            <div>
              <label className="block text-sm font-medium text-text mb-1">Description</label>
              <textarea {...register('description')} rows={4} className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface text-text focus:outline-none focus:ring-2 focus:border-primary resize-none"></textarea>
            </div>
            {/* Add more fields for location, hours, etc */}
            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-heading font-bold">Your Listings</h2>
              <Button size="sm" onClick={() => setShowProductModal(true)}>
                <Plus size={16} className="mr-1" /> Add New
              </Button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-12 bg-bg rounded-xl border border-dashed border-border">
                <Package size={48} className="mx-auto text-text-muted mb-4" />
                <p className="text-text-muted">You haven't added any products or services yet.</p>
                <Button variant="outline" className="mt-4" onClick={() => setShowProductModal(true)}>
                  Add Your First Item
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {products.map(p => (
                  <div key={p.id} className="border border-border rounded-xl p-4 flex flex-col group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium px-2 py-1 rounded bg-bg uppercase tracking-wide text-text-muted">{p.type}</span>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="text-text-muted hover:text-primary"><Edit2 size={16} /></button>
                        <button className="text-text-muted hover:text-red-500"><Trash2 size={16} /></button>
                      </div>
                    </div>
                    <h3 className="font-medium text-text">{p.name}</h3>
                    <p className="text-sm text-text-muted line-clamp-2 my-2 flex-1">{p.description}</p>
                    <div className="font-bold text-lg">₹{p.price}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Simple Product Modal (To be refactored into a separate component) */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl w-full max-w-md p-6">
            <h2 className="text-xl font-heading font-bold mb-4">Add Listing</h2>
            {/* Form would go here */}
            <p className="text-text-muted mb-6">Form goes here...</p>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowProductModal(false)}>Cancel</Button>
              <Button onClick={() => setShowProductModal(false)}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
