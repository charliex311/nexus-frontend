import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Home, Loader2, Search, MapPin, Phone, Bed, Bath } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RealEstate() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: listings, isLoading } = useQuery({
    queryKey: ['real-estate-listings'],
    queryFn: async () => {
      const allListings = await base44.entities.Listing.list();
      return allListings.filter(l => 
        l.business_details?.real_estate_listings && 
        l.business_details.real_estate_listings.length > 0
      );
    },
    initialData: [],
  });

  const allProperties = listings.flatMap(listing => 
    (listing.business_details?.real_estate_listings || []).map(property => ({
      ...property,
      agent: listing.company_name,
      agent_id: listing.id,
      agent_phone: listing.phone,
      agent_email: listing.email
    }))
  );

  const filteredProperties = allProperties.filter(property => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      property.address?.toLowerCase().includes(query) ||
      property.city?.toLowerCase().includes(query) ||
      property.state?.toLowerCase().includes(query) ||
      property.property_type?.toLowerCase().includes(query) ||
      property.agent?.toLowerCase().includes(query)
    );
  });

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

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00BCD420' }}>
              <Home className="w-8 h-8" style={{ color: '#00BCD4' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Real Estate Listings
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Browse properties from local real estate agents
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by address, city, property type, or agent..."
                className="pl-10"
              />
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--md-text-secondary)' }}>
              {filteredProperties.length} properties available
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#00BCD4' }} />
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property, index) => (
              <div key={`${property.agent_id}-${property.id}-${index}`} className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-4 md-transition">
                {property.images && property.images.length > 0 && (
                  <img
                    src={property.images[0]}
                    alt={property.address}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-1">
                        {property.address}
                      </h3>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {property.city}, {property.state} {property.zip_code}
                      </p>
                    </div>
                    <span className="text-xl font-bold" style={{ color: '#00BCD4' }}>
                      {property.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mb-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {property.bedrooms && (
                      <div className="flex items-center gap-1">
                        <Bed className="w-4 h-4" />
                        <span>{property.bedrooms} Beds</span>
                      </div>
                    )}
                    {property.bathrooms && (
                      <div className="flex items-center gap-1">
                        <Bath className="w-4 h-4" />
                        <span>{property.bathrooms} Baths</span>
                      </div>
                    )}
                    {property.square_feet && <p>{property.square_feet} sqft</p>}
                  </div>

                  {property.property_type && (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3" style={{ backgroundColor: '#00BCD420', color: '#00BCD4' }}>
                      {property.property_type}
                    </span>
                  )}

                  {property.description && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {property.description}
                    </p>
                  )}

                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 mb-3">
                      <Home className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                      <span className="text-sm font-medium">{property.agent}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => navigate(createPageUrl(`ListingDetail?id=${property.agent_id}`))}
                        className="flex-1"
                        variant="outline"
                      >
                        View Agent
                      </Button>
                      {property.agent_phone && (
                        <Button
                          onClick={() => window.location.href = `tel:${property.agent_phone}`}
                          style={{ backgroundColor: '#00BCD4', color: 'white' }}
                        >
                          <Phone className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Home className="w-16 h-16 mx-auto mb-4" style={{ color: '#00BCD4' }} />
            <h3 className="text-xl font-medium mb-2">No Properties Found</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery 
                ? "Try adjusting your search terms"
                : "No agents have added properties yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}