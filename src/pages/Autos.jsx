import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Car, Loader2, Search, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Autos() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: listings, isLoading } = useQuery({
    queryKey: ['auto-dealers'],
    queryFn: async () => {
      const allListings = await base44.entities.Listing.list();
      return allListings.filter(l => 
        l.business_details?.auto_inventory && 
        l.business_details.auto_inventory.length > 0
      );
    },
    initialData: [],
  });

  const allVehicles = listings.flatMap(listing => 
    (listing.business_details?.auto_inventory || []).map(vehicle => ({
      ...vehicle,
      dealer: listing.company_name,
      dealer_id: listing.id,
      dealer_phone: listing.phone,
      dealer_city: listing.city,
      dealer_state: listing.state
    }))
  );

  const filteredVehicles = allVehicles.filter(vehicle => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      vehicle.year?.toString().includes(query) ||
      vehicle.make?.toLowerCase().includes(query) ||
      vehicle.model?.toLowerCase().includes(query) ||
      vehicle.dealer?.toLowerCase().includes(query)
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
            <div className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#FF572220' }}>
              <Car className="w-8 h-8" style={{ color: '#FF5722' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Auto Marketplace
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Browse vehicles from local dealers
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by year, make, model, or dealer..."
                className="pl-10"
              />
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--md-text-secondary)' }}>
              {filteredVehicles.length} vehicles available
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#FF5722' }} />
          </div>
        ) : filteredVehicles.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVehicles.map((vehicle, index) => (
              <div key={`${vehicle.dealer_id}-${vehicle.id}-${index}`} className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-4 md-transition">
                {vehicle.images && vehicle.images.length > 0 && (
                  <img
                    src={vehicle.images[0]}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-semibold mb-1">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h3>
                      {vehicle.trim && (
                        <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          {vehicle.trim}
                        </p>
                      )}
                    </div>
                    <span className="text-xl font-bold" style={{ color: '#FF5722' }}>
                      {vehicle.price}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {vehicle.mileage && <p>Mileage: {vehicle.mileage}</p>}
                    {vehicle.exterior_color && <p>Color: {vehicle.exterior_color}</p>}
                    {vehicle.transmission && <p>Trans: {vehicle.transmission}</p>}
                    {vehicle.fuel_type && <p>Fuel: {vehicle.fuel_type}</p>}
                  </div>

                  {vehicle.features && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {vehicle.features}
                    </p>
                  )}

                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 mb-3">
                      <Car className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                      <span className="text-sm font-medium">{vehicle.dealer}</span>
                    </div>
                    {(vehicle.dealer_city || vehicle.dealer_state) && (
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                        <span className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          {vehicle.dealer_city}{vehicle.dealer_city && vehicle.dealer_state ? ', ' : ''}{vehicle.dealer_state}
                        </span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => navigate(createPageUrl(`ListingDetail?id=${vehicle.dealer_id}`))}
                        className="flex-1"
                        variant="outline"
                      >
                        View Dealer
                      </Button>
                      {vehicle.dealer_phone && (
                        <Button
                          onClick={() => window.location.href = `tel:${vehicle.dealer_phone}`}
                          style={{ backgroundColor: '#FF5722', color: 'white' }}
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
            <Car className="w-16 h-16 mx-auto mb-4" style={{ color: '#FF5722' }} />
            <h3 className="text-xl font-medium mb-2">No Vehicles Found</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery 
                ? "Try adjusting your search terms"
                : "No dealers have added vehicles yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}