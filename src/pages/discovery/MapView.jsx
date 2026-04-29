import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { BusinessMap } from '../../components/map/BusinessMap';
import { VendorCard } from '../../components/vendor/VendorCard';

export function MapView() {
  const { business: currentBusiness } = useAuthStore();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [compatibleOnly, setCompatibleOnly] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Modals
  const [selectedBusiness, setSelectedBusiness] = useState(null);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    setLoading(true);
    let query = supabase.from('businesses').select('*');
    
    // Don't show current vendor's own business
    if (currentBusiness) {
      query = query.neq('id', currentBusiness.id);
    }
    
    const { data, error } = await query;
    if (!error && data) {
      setBusinesses(data);
    }
    setLoading(false);
  };

  // Filter logic
  const filteredBusinesses = businesses.filter(b => {
    // Text search
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    // Category filter
    if (categoryFilter && b.category !== categoryFilter) return false;
    // Compatible filter logic
    if (compatibleOnly && currentBusiness) {
      // Show if B's category is in My interests OR My category is in B's interests
      const theyWantMe = b.collaboration_interests?.includes(currentBusiness.category);
      const iWantThem = currentBusiness.collaboration_interests?.includes(b.category);
      if (!theyWantMe && !iWantThem) return false;
    }
    return true;
  });

  return (
    <div className="h-[calc(100vh-6rem)] md:h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      
      {/* Left Panel - List */}
      <div className="w-full md:w-1/3 lg:w-2/5 flex flex-col gap-4 bg-bg">
        <div className="flex flex-col gap-3">
          <h1 className="text-2xl font-heading font-bold">Discover Partners</h1>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search businesses..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-surface text-text focus:outline-none focus:border-primary"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button 
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${compatibleOnly ? 'bg-primary border-primary text-white' : 'bg-surface border-border text-text-muted hover:border-primary/50'}`}
              onClick={() => setCompatibleOnly(!compatibleOnly)}
            >
              Compatible with me
            </button>
            <select 
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium bg-surface border border-border text-text-muted outline-none"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="cafe">Cafe</option>
              <option value="bakery">Bakery</option>
              <option value="salon">Salon</option>
              <option value="photographer">Photographer</option>
              {/* Add more as needed */}
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-20 md:pb-0">
          {loading ? (
            <p className="text-center text-text-muted mt-8">Loading businesses...</p>
          ) : filteredBusinesses.length > 0 ? (
            filteredBusinesses.map(b => (
              <VendorCard 
                key={b.id} 
                business={b} 
                onViewProfile={() => setSelectedBusiness(b)}
                showInviteButton={!!currentBusiness}
                onInvite={() => {
                  // Handle invite logic
                  console.log('Invite', b.name);
                }}
              />
            ))
          ) : (
            <div className="text-center p-8 bg-surface rounded-2xl border border-border">
              <p className="text-text-muted">No businesses found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Map */}
      <div className="hidden md:block w-full md:w-2/3 lg:w-3/5 relative">
        <BusinessMap 
          businesses={filteredBusinesses} 
          onMarkerClick={(b) => setSelectedBusiness(b)}
        />
        
        {/* Simple popover for selected business on map could go here or replace with a modal */}
      </div>

      {/* TODO: Vendor Profile Modal would be rendered here when selectedBusiness !== null */}
    </div>
  );
}
