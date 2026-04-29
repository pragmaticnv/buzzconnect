import React from 'react';
import { Store, MapPin, UserPlus } from 'lucide-react';
import { Button } from '../ui/Button';

export function VendorCard({ business, distance, onViewProfile, onInvite, showInviteButton }) {
  return (
    <div className="bg-surface rounded-2xl shadow-soft border border-border overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all group">
      <div className="h-32 bg-bg relative">
        {business.cover_image_url ? (
          <img src={business.cover_image_url} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-muted">
            <Store size={48} className="opacity-20" />
          </div>
        )}
        <div className="absolute -bottom-6 left-4 w-16 h-16 rounded-full bg-surface border-4 border-surface shadow-sm overflow-hidden flex items-center justify-center">
          {business.logo_url ? (
            <img src={business.logo_url} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            <Store className="text-text-muted" size={24} />
          )}
        </div>
      </div>
      
      <div className="pt-8 p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-heading font-bold text-text truncate group-hover:text-primary transition-colors">{business.name}</h3>
            <span className="inline-block px-2 py-0.5 rounded-full bg-accent/20 text-accent-foreground text-xs font-medium capitalize mt-1">
              {business.category}
            </span>
          </div>
          {distance && (
            <div className="flex items-center gap-1 text-xs font-medium text-text-muted bg-bg px-2 py-1 rounded-full">
              <MapPin size={12} />
              {distance}
            </div>
          )}
        </div>

        {business.collaboration_interests && business.collaboration_interests.length > 0 && (
          <div className="mt-3">
            <p className="text-xs text-text-muted mb-1">Looking for:</p>
            <div className="flex flex-wrap gap-1">
              {business.collaboration_interests.map(i => (
                <span key={i} className="text-[10px] px-1.5 py-0.5 border border-border rounded text-text-muted capitalize">
                  {i}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 text-xs py-1.5" onClick={() => onViewProfile(business)}>
            View Profile
          </Button>
          {showInviteButton && (
            <Button size="sm" className="flex-1 text-xs py-1.5 gap-1 bg-secondary hover:bg-green-800" onClick={() => onInvite(business)}>
              <UserPlus size={14} /> Invite
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
