import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Building2, DollarSign, TrendingUp, Users, CheckCircle, FileText, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ListingFranchise() {
  const navigate = useNavigate();
  const [listingId, setListingId] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const { data: franchise, isLoading: franchiseLoading } = useQuery({
    queryKey: ['listing-franchise', listingId],
    queryFn: async () => {
      if (!listingId) return null;
      const franchises = await base44.entities.Franchise.filter({ 
        listing_id: listingId,
        active: true 
      });
      return franchises[0] || null;
    },
    enabled: !!listingId,
  });

  if (listingLoading || franchiseLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Business not found
        </h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  if (!franchise) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          No franchise information available
        </h2>
        <Button onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Profile
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            {listing.logo_url ? (
              <img
                src={listing.logo_url}
                alt={listing.company_name}
                className="w-16 h-16 rounded-lg object-cover md-elevation-2"
              />
            ) : (
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#9C27B020' }}
              >
                <Building2 className="w-8 h-8" style={{ color: '#9C27B0' }} />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Franchise Opportunity
              </h1>
              <p className="text-xl" style={{ color: 'var(--md-text-secondary)' }}>
                {listing.company_name}
              </p>
            </div>
          </div>

          <p className="text-lg leading-relaxed mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            {franchise.franchise_description}
          </p>

          {/* Key Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {franchise.units_operating && (
              <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-6 h-6" style={{ color: '#9C27B0' }} />
                  <h3 className="font-medium">Units Operating</h3>
                </div>
                <p className="text-2xl font-bold" style={{ color: '#9C27B0' }}>
                  {franchise.units_operating}
                </p>
              </div>
            )}

            {franchise.year_founded && (
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <div className="flex items-center gap-3 mb-2">
                  <Building2 className="w-6 h-6" style={{ color: '#2196F3' }} />
                  <h3 className="font-medium">Year Founded</h3>
                </div>
                <p className="text-2xl font-bold" style={{ color: '#2196F3' }}>
                  {franchise.year_founded}
                </p>
              </div>
            )}

            {franchise.franchising_since && (
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6" style={{ color: '#4CAF50' }} />
                  <h3 className="font-medium">Franchising Since</h3>
                </div>
                <p className="text-2xl font-bold" style={{ color: '#4CAF50' }}>
                  {franchise.franchising_since}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Investment Details */}
        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <h2 className="text-2xl font-medium mb-6 flex items-center gap-3">
            <DollarSign className="w-8 h-8" style={{ color: '#FF9800' }} />
            Investment Details
          </h2>

          <div className="space-y-6">
            {franchise.franchise_fee && (
              <div className="pb-6 border-b">
                <h3 className="text-lg font-medium mb-2">Initial Franchise Fee</h3>
                <p className="text-2xl font-bold" style={{ color: '#FF9800' }}>
                  {franchise.franchise_fee}
                </p>
              </div>
            )}

            {franchise.total_investment && (
              <div className="pb-6 border-b">
                <h3 className="text-lg font-medium mb-2">Total Investment</h3>
                <p className="text-2xl font-bold" style={{ color: '#FF9800' }}>
                  {franchise.total_investment}
                </p>
              </div>
            )}

            {franchise.royalty_fee && (
              <div className="pb-6 border-b">
                <h3 className="text-lg font-medium mb-2">Royalty Fee</h3>
                <p className="text-xl font-bold" style={{ color: '#FF9800' }}>
                  {franchise.royalty_fee}
                </p>
              </div>
            )}

            {franchise.minimum_net_worth && (
              <div>
                <h3 className="text-lg font-medium mb-2">Minimum Net Worth Required</h3>
                <p className="text-xl font-bold" style={{ color: '#FF9800' }}>
                  {franchise.minimum_net_worth}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Support & Training */}
        {(franchise.support_provided || franchise.training_provided) && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6 flex items-center gap-3">
              <CheckCircle className="w-8 h-8" style={{ color: '#4CAF50' }} />
              Support & Training
            </h2>

            {franchise.training_provided && (
              <div className="flex items-center gap-3 mb-4 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="w-6 h-6" style={{ color: '#4CAF50' }} />
                <span className="text-lg font-medium">Comprehensive Training Provided</span>
              </div>
            )}

            {franchise.support_provided && (
              <div>
                <h3 className="text-lg font-medium mb-3">Support Services</h3>
                <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                  {franchise.support_provided}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Territory */}
        {franchise.territory_available && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6 flex items-center gap-3">
              <TrendingUp className="w-8 h-8" style={{ color: '#3F51B5' }} />
              Available Territories
            </h2>
            <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
              {franchise.territory_available}
            </p>
          </div>
        )}

        {/* Contact Information */}
        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6">Contact Franchise Development</h2>

          <div className="space-y-4">
            {franchise.contact_name && (
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Contact Person</p>
                  <p className="font-medium">{franchise.contact_name}</p>
                </div>
              </div>
            )}

            {franchise.contact_email && (
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Email</p>
                  <a href={`mailto:${franchise.contact_email}`} className="font-medium hover:underline" style={{ color: '#3F51B5' }}>
                    {franchise.contact_email}
                  </a>
                </div>
              </div>
            )}

            {franchise.contact_phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Phone</p>
                  <a href={`tel:${franchise.contact_phone}`} className="font-medium hover:underline" style={{ color: '#3F51B5' }}>
                    {franchise.contact_phone}
                  </a>
                </div>
              </div>
            )}

            {franchise.brochure_url && (
              <div className="pt-6 border-t">
                <Button
                  onClick={() => window.open(franchise.brochure_url, '_blank')}
                  className="md-ripple"
                  style={{ backgroundColor: '#9C27B0', color: 'white' }}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Download Franchise Brochure
                </Button>
              </div>
            )}

            {!franchise.contact_email && !franchise.contact_phone && listing.email && (
              <div className="pt-6 border-t">
                <Button
                  onClick={() => window.location.href = `mailto:${listing.email}?subject=Franchise Inquiry`}
                  className="md-ripple"
                  style={{ backgroundColor: '#9C27B0', color: 'white' }}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Contact About Franchising
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}