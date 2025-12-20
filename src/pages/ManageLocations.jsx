import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, MapPin, Loader2, Save, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ManageLocations() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [additionalLocations, setAdditionalLocations] = useState([]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      const found = listings.find(l => l.id === listingId);
      if (found) {
        setAdditionalLocations(found.additional_locations || []);
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => base44.entities.Listing.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      navigate(createPageUrl(`ManageListing?id=${listingId}`));
    },
  });

  const handleAddLocation = () => {
    setAdditionalLocations([
      ...additionalLocations,
      { address: "", city: "", state: "", phone: "" }
    ]);
  };

  const handleLocationChange = (index, field, value) => {
    const newLocations = [...additionalLocations];
    newLocations[index][field] = value;
    setAdditionalLocations(newLocations);
  };

  const handleRemoveLocation = (index) => {
    setAdditionalLocations(additionalLocations.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateListingMutation.mutate({ additional_locations: additionalLocations });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#9C27B020' }}
            >
              <MapPin className="w-8 h-8" style={{ color: '#9C27B0' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Additional Locations
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <div className="mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Primary Location
            </h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              {listing?.address && `${listing.address}, `}
              {listing?.city && `${listing.city}, `}
              {listing?.state}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--md-text-secondary)' }}>
              To edit your primary location, go to Basic Information.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {additionalLocations.length > 0 && (
              <div className="space-y-6">
                {additionalLocations.map((location, index) => (
                  <div key={index} className="border rounded-lg p-6 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveLocation(index)}
                      className="absolute top-4 right-4 text-red-600 hover:text-red-700"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                      Location {index + 2}
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                          Street Address
                        </label>
                        <Input
                          value={location.address}
                          onChange={(e) => handleLocationChange(index, 'address', e.target.value)}
                          placeholder="123 Main Street"
                          className="w-full"
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                            City
                          </label>
                          <Input
                            value={location.city}
                            onChange={(e) => handleLocationChange(index, 'city', e.target.value)}
                            placeholder="Los Angeles"
                            className="w-full"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                            State
                          </label>
                          <Input
                            value={location.state}
                            onChange={(e) => handleLocationChange(index, 'state', e.target.value)}
                            placeholder="CA"
                            className="w-full"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                          Phone Number
                        </label>
                        <Input
                          type="tel"
                          value={location.phone}
                          onChange={(e) => handleLocationChange(index, 'phone', e.target.value)}
                          placeholder="(555) 123-4567"
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleAddLocation}
              className="w-full md-ripple"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Additional Location
            </Button>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#9C27B0', color: 'white' }}
              >
                {updateListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}