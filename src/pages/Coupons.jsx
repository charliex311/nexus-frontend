import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Tag, Loader2, Building, ArrowLeft, Calendar, MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function Coupons() {
  const navigate = useNavigate();
  const [scopeFilter, setScopeFilter] = useState("all");

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: async () => {
      const allCoupons = await base44.entities.Coupon.filter({ active: true }, '-created_date');
      return allCoupons;
    },
    initialData: [],
  });

  const filteredCoupons = scopeFilter === "all" 
    ? coupons 
    : coupons.filter(coupon => coupon.scope === scopeFilter);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("Directory"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Tag className="w-12 h-12" style={{ color: '#FF9800' }} />
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Coupons & Deals
            </h1>
          </div>
          <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
            Save money with local and national offers
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setScopeFilter("all")}
            className={`px-6 py-2 rounded-full md-ripple md-transition ${
              scopeFilter === "all" ? "md-elevation-2" : "hover:bg-white"
            }`}
            style={{
              backgroundColor: scopeFilter === "all" ? '#FF9800' : 'white',
              color: scopeFilter === "all" ? 'white' : 'var(--md-text-primary)'
            }}
          >
            All Coupons
          </button>
          <button
            onClick={() => setScopeFilter("local")}
            className={`px-6 py-2 rounded-full md-ripple md-transition ${
              scopeFilter === "local" ? "md-elevation-2" : "hover:bg-white"
            }`}
            style={{
              backgroundColor: scopeFilter === "local" ? '#FF9800' : 'white',
              color: scopeFilter === "local" ? 'white' : 'var(--md-text-primary)'
            }}
          >
            <MapPin className="w-4 h-4 inline mr-2" />
            Local Offers
          </button>
          <button
            onClick={() => setScopeFilter("national")}
            className={`px-6 py-2 rounded-full md-ripple md-transition ${
              scopeFilter === "national" ? "md-elevation-2" : "hover:bg-white"
            }`}
            style={{
              backgroundColor: scopeFilter === "national" ? '#FF9800' : 'white',
              color: scopeFilter === "national" ? 'white' : 'var(--md-text-primary)'
            }}
          >
            National Offers
          </button>
        </div>

        {filteredCoupons.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-4 md-transition"
              >
                <div 
                  className="p-6 pb-4"
                  style={{ 
                    background: `linear-gradient(135deg, #FF9800 0%, #FF980080 100%)`,
                    color: 'white'
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-3xl font-bold">
                      {coupon.discount_value}
                    </span>
                    {coupon.scope && (
                      <span 
                        className="px-3 py-1 rounded-full text-xs font-medium bg-white"
                        style={{ color: '#FF9800' }}
                      >
                        {coupon.scope === 'local' ? 'Local' : 'National'}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-medium">
                    {coupon.title}
                  </h3>
                </div>

                <div className="p-6 pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Building className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                    <span className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                      {coupon.company_name}
                    </span>
                  </div>

                  {coupon.description && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {coupon.description}
                    </p>
                  )}

                  {coupon.code && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-xs font-medium mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                        Coupon Code
                      </p>
                      <p className="text-lg font-bold tracking-wider" style={{ color: 'var(--md-primary)' }}>
                        {coupon.code}
                      </p>
                    </div>
                  )}

                  {coupon.expiry_date && (
                    <div className="flex items-center gap-2 mb-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <Calendar className="w-4 h-4" />
                      <span>Expires {format(new Date(coupon.expiry_date), 'MMM d, yyyy')}</span>
                    </div>
                  )}

                  {coupon.terms_conditions && (
                    <details className="text-xs mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                      <summary className="cursor-pointer font-medium">Terms & Conditions</summary>
                      <p className="mt-2">{coupon.terms_conditions}</p>
                    </details>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(createPageUrl(`ListingDetail?id=${coupon.listing_id}`))}
                    className="w-full md-ripple"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Business
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#FF980020' }}
            >
              <Tag className="w-12 h-12" style={{ color: '#FF9800' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No coupons available
            </h3>
            <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {scopeFilter === "all" 
                ? "Check back soon for great deals from local businesses" 
                : `No ${scopeFilter} coupons available at the moment`}
            </p>
            <Button
              onClick={() => navigate(createPageUrl("Directory"))}
              className="md-ripple md-elevation-2"
              style={{ 
                backgroundColor: '#FF9800',
                color: 'white'
              }}
            >
              Browse Directory
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}