import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Filter, MapPin } from 'lucide-react';
import { VendorCard } from '../../components/vendor/VendorCard';
import { BusinessProfileModal } from '../../components/vendor/BusinessProfileModal';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

export function BrowsePage() {
  const [businesses, setBusinesses] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showBundles, setShowBundles] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    // Fetch verified businesses
    const { data: bData } = await supabase
      .from('businesses')
      .select('*');
      // .eq('is_verified', true) // assuming all are verified for MVP

    if (bData) setBusinesses(bData);

    // Fetch active bundles
    const { data: bunData } = await supabase
      .from('bundles')
      .select(`
        *,
        collaboration:collaboration_id(
          initiator:initiator_business_id(name, logo_url),
          partner:partner_business_id(name, logo_url)
        )
      `)
      .eq('is_active', true);

    if (bunData) setBundles(bunData);

    setLoading(false);
  };

  const filteredBusinesses = businesses.filter(b => {
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter && b.category !== categoryFilter) return false;
    return true;
  });

  const filteredBundles = bundles.filter(b => {
    if (search && !b.title.toLowerCase().includes(search.toLowerCase())) return false;
    // Bundle category filter could check if either business matches category
    return true;
  });

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-surface border-b border-border py-6 px-4 md:px-8 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold font-heading">
              B
            </div>
            <span className="font-heading font-bold text-xl text-text">BizConnect</span>
          </Link>
          
          <div className="flex-1 w-full max-w-2xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input 
                type="text" 
                placeholder={showBundles ? "Search bundles..." : "Search local businesses..."}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-border bg-bg text-text focus:outline-none focus:border-primary"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <Link to="/login" className="text-primary font-medium hover:underline hidden md:block">
            Vendor Login
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex bg-surface rounded-full p-1 border border-border">
            <button 
              className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${!showBundles ? 'bg-bg shadow-sm' : 'text-text-muted hover:text-text'}`}
              onClick={() => setShowBundles(false)}
            >
              Businesses
            </button>
            <button 
              className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${showBundles ? 'bg-bg shadow-sm text-primary' : 'text-text-muted hover:text-text'}`}
              onClick={() => setShowBundles(true)}
            >
              Bundled Deals
            </button>
          </div>

          {!showBundles && (
            <select 
              className="px-4 py-2.5 rounded-full text-sm font-medium bg-surface border border-border text-text outline-none"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="cafe">Cafe</option>
              <option value="bakery">Bakery</option>
              <option value="salon">Salon</option>
              <option value="photographer">Photographer</option>
            </select>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><p className="text-text-muted">Loading...</p></div>
        ) : (
          showBundles ? (
            /* Bundles Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBundles.map(bundle => {
                const init = bundle.collaboration.initiator;
                const part = bundle.collaboration.partner;
                return (
                  <div key={bundle.id} className="bg-surface rounded-2xl shadow-soft border border-border overflow-hidden group hover:shadow-md transition-all hover:-translate-y-1 flex flex-col">
                    <div className="h-40 bg-bg relative">
                      {bundle.cover_image_url ? (
                        <img src={bundle.cover_image_url} alt={bundle.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                          <span className="text-4xl">🎁</span>
                        </div>
                      )}
                      {bundle.discount_percent > 0 && (
                        <div className="absolute top-4 right-4 bg-accent text-accent-foreground font-bold px-3 py-1 rounded-full text-sm shadow-sm">
                          {bundle.discount_percent}% OFF
                        </div>
                      )}
                    </div>
                    
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-heading font-bold text-lg leading-tight mb-2 group-hover:text-primary transition-colors">{bundle.title}</h3>
                      
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex -space-x-2">
                          <div className="w-6 h-6 rounded-full bg-bg border-2 border-surface overflow-hidden">{init.logo_url && <img src={init.logo_url} alt="" className="w-full h-full object-cover"/>}</div>
                          <div className="w-6 h-6 rounded-full bg-bg border-2 border-surface overflow-hidden">{part.logo_url && <img src={part.logo_url} alt="" className="w-full h-full object-cover"/>}</div>
                        </div>
                        <span className="text-xs text-text-muted truncate flex-1">By {init.name} & {part.name}</span>
                      </div>

                      <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
                        <div>
                          <span className="text-lg font-bold text-text">₹{bundle.total_price}</span>
                          {bundle.discount_percent > 0 && (
                            <span className="text-xs text-text-muted line-through ml-2">
                              ₹{(bundle.total_price / (1 - bundle.discount_percent/100)).toFixed(0)}
                            </span>
                          )}
                        </div>
                        <Link to={`/bundles/${bundle.id}`}>
                          <Button size="sm">View Deal</Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
              {filteredBundles.length === 0 && (
                <div className="col-span-full text-center py-20 bg-surface rounded-2xl border border-border">
                  <p className="text-text-muted text-lg">No active bundles found.</p>
                </div>
              )}
            </div>
          ) : (
            /* Businesses Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBusinesses.map(b => (
                <VendorCard 
                  key={b.id} 
                  business={b} 
                  onViewProfile={() => setSelectedBusiness(b)}
                  showInviteButton={false}
                />
              ))}
              {filteredBusinesses.length === 0 && (
                <div className="col-span-full text-center py-20 bg-surface rounded-2xl border border-border">
                  <p className="text-text-muted text-lg">No businesses found.</p>
                </div>
              )}
            </div>
          )
        )}
      </main>
      
      {/* Profile Modal */}
      <BusinessProfileModal 
        business={selectedBusiness} 
        onClose={() => setSelectedBusiness(null)} 
      />
    </div>
  );
}
