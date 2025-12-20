import React from "react";
import { MapPin, Phone, CheckCircle, Building, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ListingCard({ listing, directoryColor }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(createPageUrl(`ListingDetail?id=${listing.id}`));
  };

  return (
    <div 
      onClick={handleClick}
      className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer relative"
    >
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          {listing.logo_url ? (
            <img 
              src={listing.logo_url} 
              alt={listing.company_name}
              className="w-16 h-16 rounded-lg object-cover md-elevation-1"
            />
          ) : (
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${directoryColor}20` }}
            >
              <Building className="w-8 h-8" style={{ color: directoryColor }} />
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                {listing.company_name}
              </h3>
              {listing.verified && (
                <div 
                  className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                  style={{ backgroundColor: `${directoryColor}20`, color: directoryColor }}
                >
                  <CheckCircle className="w-3 h-3" />
                  Verified
                </div>
              )}
            </div>
            
            <div 
              className="inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium"
              style={{ backgroundColor: `${directoryColor}15`, color: directoryColor }}
            >
              {listing.category}
            </div>
          </div>
        </div>
        
        {listing.description && (
          <p className="mb-4 text-sm leading-relaxed line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
            {listing.description}
          </p>
        )}
        
        <div className="space-y-2">
          {listing.address && (
            <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{listing.address}</span>
            </div>
          )}
          
          {listing.phone && (
            <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>{listing.phone}</span>
            </div>
          )}
        </div>
        
        <div className="mt-4 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--md-divider)' }}>
          {listing.service_area && (
            <span 
              className="inline-block px-3 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: `${directoryColor}10`, color: directoryColor }}
            >
              {listing.service_area.charAt(0).toUpperCase() + listing.service_area.slice(1)} Service
            </span>
          )}
          <button 
            className="flex items-center gap-2 text-sm font-medium md-ripple px-3 py-1 rounded-lg hover:bg-gray-50"
            style={{ color: directoryColor }}
          >
            View Details
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}