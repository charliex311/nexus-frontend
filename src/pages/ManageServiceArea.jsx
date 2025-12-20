import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, MapPin, Loader2, Save, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageServiceArea() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  
  const [formData, setFormData] = useState({
    counties: [],
    cities: [],
    service_radius: "",
    service_notes: ""
  });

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
        setFormData({
          counties: found.service_counties || [],
          cities: found.service_cities || [],
          service_radius: found.service_radius || "",
          service_notes: found.service_notes || ""
        });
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

  const addCounty = () => {
    setFormData({ ...formData, counties: [...formData.counties, ""] });
  };

  const removeCounty = (index) => {
    setFormData({ 
      ...formData, 
      counties: formData.counties.filter((_, i) => i !== index) 
    });
  };

  const updateCounty = (index, value) => {
    const updated = [...formData.counties];
    updated[index] = value;
    setFormData({ ...formData, counties: updated });
  };

  const addCity = () => {
    setFormData({ ...formData, cities: [...formData.cities, ""] });
  };

  const removeCity = (index) => {
    setFormData({ 
      ...formData, 
      cities: formData.cities.filter((_, i) => i !== index) 
    });
  };

  const updateCity = (index, value) => {
    const updated = [...formData.cities];
    updated[index] = value;
    setFormData({ ...formData, cities: updated });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    updateListingMutation.mutate({
      service_counties: formData.counties.filter(c => c.trim()),
      service_cities: formData.cities.filter(c => c.trim()),
      service_radius: formData.service_radius,
      service_notes: formData.service_notes
    });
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
              style={{ backgroundColor: '#FF572220' }}
            >
              <MapPin className="w-8 h-8" style={{ color: '#FF5722' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Service Area
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Service Radius</label>
              <Input
                value={formData.service_radius}
                onChange={(e) => setFormData({ ...formData, service_radius: e.target.value })}
                placeholder="e.g., 50 miles from business location"
              />
              <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                Describe your general service area radius
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium">Counties Serviced</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCounty}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add County
                </Button>
              </div>
              {formData.counties.length > 0 ? (
                <div className="space-y-2">
                  {formData.counties.map((county, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={county}
                        onChange={(e) => updateCounty(index, e.target.value)}
                        placeholder="County name"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeCounty(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm py-4 text-center" style={{ color: 'var(--md-text-secondary)' }}>
                  No counties added yet. Click "Add County" to get started.
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium">Cities Serviced</label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCity}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add City
                </Button>
              </div>
              {formData.cities.length > 0 ? (
                <div className="space-y-2">
                  {formData.cities.map((city, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={city}
                        onChange={(e) => updateCity(index, e.target.value)}
                        placeholder="City name"
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeCity(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm py-4 text-center" style={{ color: 'var(--md-text-secondary)' }}>
                  No cities added yet. Click "Add City" to get started.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Additional Service Notes</label>
              <Textarea
                value={formData.service_notes}
                onChange={(e) => setFormData({ ...formData, service_notes: e.target.value })}
                className="h-24"
                placeholder="Any additional information about your service area, travel fees, etc..."
              />
            </div>

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#FF5722', color: 'white' }}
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