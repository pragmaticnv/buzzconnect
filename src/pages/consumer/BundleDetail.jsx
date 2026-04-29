import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { MapPin, ArrowLeft, Check, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export function BundleDetail() {
  const { id } = useParams();
  const [bundle, setBundle] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBooked, setIsBooked] = useState(false);

  useEffect(() => {
    fetchBundleDetails();
  }, [id]);

  const fetchBundleDetails = async () => {
    // Fetch bundle
    const { data: bData } = await supabase
      .from('bundles')
      .select(`
        *,
        collaboration:collaboration_id(
          initiator:initiator_business_id(*),
          partner:partner_business_id(*)
        )
      `)
      .eq('id', id)
      .single();

    if (bData) {
      setBundle(bData);
      
      // Fetch bundle items
      const { data: itemsData } = await supabase
        .from('bundle_items')
        .select(`
          *,
          product:product_service_id(*),
          business:business_id(name)
        `)
        .eq('bundle_id', id);
        
      if (itemsData) setItems(itemsData);
    }
    setLoading(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!bundle) return <div className="min-h-screen flex items-center justify-center">Bundle not found</div>;

  const { initiator, partner } = bundle.collaboration;
  const originalPrice = bundle.total_price / (1 - bundle.discount_percent/100);

  const handleBookNow = () => {
    setIsBooked(true);
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* Header Nav */}
      <div className="bg-surface/80 backdrop-blur border-b border-border sticky top-0 z-40 px-4 py-3">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link to="/browse" className="flex items-center gap-2 text-text-muted hover:text-text transition-colors">
            <ArrowLeft size={20} /> Back to Browse
          </Link>
          <div className="font-heading font-bold">BizConnect</div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto py-8 px-4">
        {/* Hero Image */}
        <div className="w-full h-64 md:h-96 rounded-3xl overflow-hidden bg-bg relative mb-8 shadow-sm">
          {bundle.cover_image_url ? (
            <img src={bundle.cover_image_url} alt={bundle.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex flex-col items-center justify-center">
              <span className="text-6xl mb-4">🎁</span>
              <span className="font-heading font-bold text-xl text-primary/50">BizConnect Bundle</span>
            </div>
          )}
          {bundle.discount_percent > 0 && (
            <div className="absolute top-6 right-6 bg-accent text-accent-foreground font-bold px-4 py-2 rounded-full shadow-md text-lg">
              {bundle.discount_percent}% OFF
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold leading-tight mb-4">{bundle.title}</h1>
              <p className="text-lg text-text-muted leading-relaxed">{bundle.description}</p>
            </div>

            {/* Offered By */}
            <div>
              <h3 className="font-heading font-bold text-xl mb-4">A collaboration between</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                {[initiator, partner].map((bus, i) => (
                  <div key={i} className="flex-1 bg-surface border border-border rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-bg border border-border overflow-hidden flex-shrink-0">
                      {bus.logo_url && <img src={bus.logo_url} alt="" className="w-full h-full object-cover"/>}
                    </div>
                    <div>
                      <h4 className="font-bold text-text">{bus.name}</h4>
                      <p className="text-sm text-text-muted capitalize">{bus.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What's Included */}
            <div>
              <h3 className="font-heading font-bold text-xl mb-4">What's Included</h3>
              <div className="bg-surface border border-border rounded-2xl overflow-hidden">
                {items.map((item, idx) => (
                  <div key={item.id} className={`p-4 flex gap-4 ${idx !== items.length - 1 ? 'border-b border-border/50' : ''}`}>
                    <div className="mt-1 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      <Check size={14} />
                    </div>
                    <div>
                      <h4 className="font-bold text-text">{item.product.name}</h4>
                      <p className="text-sm text-text-muted mt-1">{item.product.description}</p>
                      <span className="inline-block mt-2 text-xs font-medium bg-bg px-2 py-1 rounded text-text-muted">
                        Provided by {item.business.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Sidebar / Pricing Card */}
          <div className="md:col-span-1">
            <div className="bg-surface border border-border rounded-3xl p-6 shadow-soft sticky top-24">
              <h3 className="font-heading font-bold text-xl mb-4 text-center">Bundle Pricing</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-text-muted">
                  <span>Total Value</span>
                  <span className="line-through">₹{originalPrice.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-primary font-medium">
                  <span>Discount</span>
                  <span>-{bundle.discount_percent}%</span>
                </div>
                <div className="h-px bg-border my-2"></div>
                <div className="flex justify-between items-end">
                  <span className="font-bold">You Pay</span>
                  <span className="font-heading font-bold text-4xl text-secondary">₹{bundle.total_price}</span>
                </div>
              </div>

              {isBooked ? (
                <div className="w-full text-center py-4 bg-green-500/20 text-green-400 border border-green-500/50 rounded-xl mb-3 font-bold flex items-center justify-center gap-2 animate-fade-up">
                  <Check size={20} /> Order Confirmed!
                </div>
              ) : (
                <Button onClick={handleBookNow} className="w-full text-lg py-4 shadow-md rounded-xl mb-3 hover:shadow-glow transition-all duration-300">Book This Bundle</Button>
              )}
              
              <p className="text-xs text-center text-text-muted">
                {isBooked 
                  ? "A confirmation email has been sent to you. The vendors will contact you shortly." 
                  : "Secure checkout via BizConnect. Vendors will be notified instantly."}
              </p>

              <div className="mt-6 pt-6 border-t border-border space-y-4">
                <div className="flex items-start gap-3 text-sm text-text-muted">
                  <MapPin className="flex-shrink-0" size={18} />
                  <div>
                    <span className="block font-medium text-text mb-1">Locations</span>
                    <p>{initiator.name}: {initiator.city}</p>
                    <p>{partner.name}: {partner.city}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
