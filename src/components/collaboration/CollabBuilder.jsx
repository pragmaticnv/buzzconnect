import React, { useState, useEffect, useReducer } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Info, PackagePlus, Plus, Minus, ArrowRight, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const initialState = {
  step: 1,
  title: '',
  description: '',
  discountPercent: 10,
  myItems: [],
  partnerItems: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'NEXT_STEP': return { ...state, step: state.step + 1 };
    case 'PREV_STEP': return { ...state, step: state.step - 1 };
    case 'SET_FIELD': return { ...state, [action.field]: action.value };
    case 'TOGGLE_ITEM': {
      const list = state[action.listType];
      const exists = list.find(i => i.id === action.item.id);
      return {
        ...state,
        [action.listType]: exists 
          ? list.filter(i => i.id !== action.item.id)
          : [...list, action.item]
      };
    }
    default: return state;
  }
}

export function CollabBuilder() {
  const [searchParams] = useSearchParams();
  const collabId = searchParams.get('collab');
  const navigate = useNavigate();
  const { business } = useAuthStore();
  
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [collaboration, setCollaboration] = useState(null);
  const [myProducts, setMyProducts] = useState([]);
  const [partnerProducts, setPartnerProducts] = useState([]);

  useEffect(() => {
    if (!collabId || !business) return;
    fetchData();
  }, [collabId, business]);

  const fetchData = async () => {
    setLoading(true);
    // Fetch Collaboration
    const { data: collab } = await supabase
      .from('collaborations')
      .select('*, initiator:initiator_business_id(*), partner:partner_business_id(*)')
      .eq('id', collabId)
      .single();
    
    if (collab) {
      setCollaboration(collab);
      const isInitiator = collab.initiator_business_id === business.id;
      const partnerId = isInitiator ? collab.partner_business_id : collab.initiator_business_id;

      // Fetch Products
      const [myRes, partnerRes] = await Promise.all([
        supabase.from('products_services').select('*').eq('business_id', business.id).eq('is_active', true),
        supabase.from('products_services').select('*').eq('business_id', partnerId).eq('is_active', true)
      ]);

      if (myRes.data) setMyProducts(myRes.data);
      if (partnerRes.data) setPartnerProducts(partnerRes.data);
    }
    setLoading(false);
  };

  const publishBundle = async () => {
    setSaving(true);
    try {
      // Calculate total price based on selected items
      const originalTotal = [...state.myItems, ...state.partnerItems].reduce((sum, item) => sum + Number(item.price), 0);
      const finalPrice = originalTotal * (1 - state.discountPercent / 100);

      // Insert bundle
      const { data: bundle, error: bundleError } = await supabase
        .from('bundles')
        .insert({
          collaboration_id: collabId,
          title: state.title,
          description: state.description,
          discount_percent: state.discountPercent,
          total_price: finalPrice,
          // cover_image_url could be handled here if added to state
        })
        .select()
        .single();

      if (bundleError) throw bundleError;

      // Insert bundle items
      const itemsToInsert = [...state.myItems, ...state.partnerItems].map(item => ({
        bundle_id: bundle.id,
        product_service_id: item.id,
        business_id: item.business_id
      }));

      const { error: itemsError } = await supabase
        .from('bundle_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      toast.success('Bundle created successfully!');
      navigate('/dashboard/bundles');
    } catch (error) {
      toast.error('Failed to create bundle');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading Builder...</div>;
  if (!collaboration) return <div>Collaboration not found</div>;

  const partnerBusiness = collaboration.initiator_business_id === business.id ? collaboration.partner : collaboration.initiator;

  const renderProductList = (products, listType) => (
    <div className="space-y-3">
      {products.map(p => {
        const isSelected = state[listType].some(i => i.id === p.id);
        return (
          <div 
            key={p.id} 
            className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-primary bg-primary/5' : 'border-border bg-surface hover:border-primary/30'}`}
            onClick={() => dispatch({ type: 'TOGGLE_ITEM', listType, item: p })}
          >
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${isSelected ? 'bg-primary border-primary text-white' : 'border-border'}`}>
                {isSelected && <Check size={14} />}
              </div>
              <div>
                <p className="font-medium text-text">{p.name}</p>
                <p className="text-sm text-text-muted">₹{p.price}</p>
              </div>
            </div>
          </div>
        );
      })}
      {products.length === 0 && (
        <p className="text-text-muted text-sm p-4 text-center border border-dashed border-border rounded-xl">No active items found.</p>
      )}
    </div>
  );

  const calculatePricing = () => {
    const original = [...state.myItems, ...state.partnerItems].reduce((sum, item) => sum + Number(item.price), 0);
    const discounted = original * (1 - state.discountPercent / 100);
    return { original, discounted };
  };

  const { original, discounted } = calculatePricing();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-heading font-bold flex items-center gap-2">
          <PackagePlus className="text-primary" /> Build a Bundle
        </h1>
        <p className="text-text-muted mt-1">Co-creating with <span className="font-medium text-text">{partnerBusiness.name}</span></p>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft">
        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`h-2 flex-1 rounded-full ${state.step >= s ? 'bg-primary' : 'bg-bg'}`} />
          ))}
        </div>

        {/* Step 1: Basics */}
        {state.step === 1 && (
          <div className="space-y-5 animate-in fade-in">
            <h2 className="text-xl font-bold font-heading mb-4">Bundle Basics</h2>
            <Input 
              label="Bundle Title" 
              placeholder="e.g. Bridal Glow & Glam Package" 
              value={state.title} 
              onChange={e => dispatch({ type: 'SET_FIELD', field: 'title', value: e.target.value })} 
            />
            <div>
              <label className="block text-sm font-medium text-text mb-1">Description</label>
              <textarea 
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:border-primary resize-none" 
                rows={3}
                placeholder="What makes this bundle special?"
                value={state.description}
                onChange={e => dispatch({ type: 'SET_FIELD', field: 'description', value: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Bundle Discount (%)</label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" min="0" max="100" step="5" 
                  className="flex-1 accent-primary"
                  value={state.discountPercent}
                  onChange={e => dispatch({ type: 'SET_FIELD', field: 'discountPercent', value: Number(e.target.value) })}
                />
                <span className="font-bold w-12 text-right">{state.discountPercent}%</span>
              </div>
              <p className="text-xs text-text-muted mt-1"><Info size={12} className="inline mr-1" /> This discount applies to the combined total price of all items.</p>
            </div>
          </div>
        )}

        {/* Step 2: My Items */}
        {state.step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-xl font-bold font-heading">Add Your Items</h2>
            <p className="text-sm text-text-muted mb-4">Select the products or services you want to contribute to this bundle.</p>
            {renderProductList(myProducts, 'myItems')}
          </div>
        )}

        {/* Step 3: Partner Items */}
        {state.step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-xl font-bold font-heading">Add Partner's Items</h2>
            <p className="text-sm text-text-muted mb-4">Select the products or services from <span className="font-medium">{partnerBusiness.name}</span>.</p>
            {renderProductList(partnerProducts, 'partnerItems')}
          </div>
        )}

        {/* Step 4: Summary */}
        {state.step === 4 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-xl font-bold font-heading">Review & Pricing</h2>
            
            <div className="bg-bg rounded-xl p-5 border border-border">
              <h3 className="font-bold text-lg mb-1">{state.title || 'Untitled Bundle'}</h3>
              <p className="text-sm text-text-muted mb-4">{state.description}</p>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">From You</p>
                  {state.myItems.map(i => (
                    <div key={i.id} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                      <span>{i.name}</span>
                      <span>₹{i.price}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">From {partnerBusiness.name}</p>
                  {state.partnerItems.map(i => (
                    <div key={i.id} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                      <span>{i.name}</span>
                      <span>₹{i.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-5 flex flex-col gap-2">
              <div className="flex justify-between text-sm text-text-muted">
                <span>Total Value</span>
                <span className="line-through">₹{original.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-primary font-medium">
                <span>Bundle Discount</span>
                <span>-{state.discountPercent}%</span>
              </div>
              <div className="h-px bg-border my-1"></div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Final Bundle Price</span>
                <span className="font-bold text-2xl text-secondary">₹{discounted.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 pt-6 border-t border-border flex justify-between">
          {state.step > 1 ? (
            <Button variant="ghost" onClick={() => dispatch({ type: 'PREV_STEP' })} disabled={saving}>Back</Button>
          ) : <div></div>}

          {state.step < 4 ? (
            <Button 
              onClick={() => dispatch({ type: 'NEXT_STEP' })}
              disabled={(state.step === 1 && !state.title) || (state.step === 2 && state.myItems.length === 0) || (state.step === 3 && state.partnerItems.length === 0)}
            >
              Continue <ArrowRight size={16} className="ml-2" />
            </Button>
          ) : (
            <Button onClick={publishBundle} disabled={saving || state.myItems.length === 0 || state.partnerItems.length === 0}>
              {saving ? 'Publishing...' : 'Publish Bundle'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
