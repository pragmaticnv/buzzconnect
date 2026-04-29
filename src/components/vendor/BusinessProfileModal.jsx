import React from 'react';
import { X, MapPin, Mail, Phone, Package, Star } from 'lucide-react';
import { Button } from '../ui/Button';

export function BusinessProfileModal({ business, onClose }) {
  if (!business) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-surface border border-border w-full max-w-2xl rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 duration-300">
        
        {/* Header Cover */}
        <div className="h-48 bg-bg relative">
          {business.cover_image_url ? (
            <img src={business.cover_image_url} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20"></div>
          )}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors backdrop-blur-md"
          >
            <X size={18} />
          </button>
        </div>

        {/* Profile Info */}
        <div className="px-8 pb-8 pt-0 relative flex-1 overflow-y-auto">
          {/* Avatar floating over cover */}
          <div className="w-24 h-24 rounded-full border-4 border-surface bg-bg overflow-hidden -mt-12 relative z-10 shadow-lg">
            {business.logo_url ? (
              <img src={business.logo_url} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary font-heading font-bold text-3xl">
                {business.name.charAt(0)}
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col md:flex-row justify-between items-start gap-4">
            <div>
              <h2 className="text-2xl font-heading font-bold text-text">{business.name}</h2>
              <p className="text-primary font-medium capitalize mt-1">{business.category}</p>
              
              <div className="flex items-center gap-4 mt-3 text-sm text-text-muted">
                <div className="flex items-center gap-1">
                  <MapPin size={16} />
                  <span>{business.address}, {business.city}</span>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star size={16} fill="currentColor" />
                  <span className="text-text-muted">4.8 (124 reviews)</span>
                </div>
              </div>
            </div>
            
            <Button className="rounded-full shadow-glow shrink-0 px-6">
              Contact Business
            </Button>
          </div>

          <div className="mt-8 space-y-6">
            <div>
              <h3 className="text-lg font-heading font-bold mb-2">About Us</h3>
              <p className="text-text-muted leading-relaxed">
                {business.description || "We are a local business dedicated to providing the best quality services to our community. Connect with us to explore collaboration opportunities!"}
              </p>
            </div>

            <div>
              <h3 className="text-lg font-heading font-bold mb-3">Looking to Collaborate with</h3>
              <div className="flex flex-wrap gap-2">
                {business.collaboration_interests && business.collaboration_interests.length > 0 ? (
                  business.collaboration_interests.map((interest, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-surface border border-border text-xs font-medium capitalize">
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-text-muted text-sm">Open to all collaborations</span>
                )}
              </div>
            </div>

            <div className="bg-bg border border-border rounded-xl p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Package size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Active Bundles</h4>
                  <p className="text-xs text-text-muted">Currently part of 3 deals</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="rounded-full">View Deals</Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
