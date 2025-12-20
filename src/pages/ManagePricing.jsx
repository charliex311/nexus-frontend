import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, DollarSign, Loader2, Save, Plus, Trash2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

export default function ManagePricing() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({ name: "", price: "", description: "" });
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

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
        console.log('Loaded listing:', found);
        // Load services from business_details.services_offered if it exists
        const loadedServices = found.business_details?.services_offered || [];
        console.log('Current services:', loadedServices);
        setServices(loadedServices);
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Attempting to save services:', data);
      const result = await base44.entities.Listing.update(listingId, data);
      console.log('Save result:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('Successfully saved! Updated listing:', data);
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      
      // Hide success message after 2 seconds and navigate
      setTimeout(() => {
        setShowSuccessMessage(false);
        navigate(createPageUrl(`ManageListing?id=${listingId}`));
      }, 2000);
    },
    onError: (error) => {
      console.error('Error saving services:', error);
      alert(`Failed to save services: ${error.message || 'Unknown error'}`);
    },
  });

  const handleAddService = () => {
    if (newService.name.trim()) {
      const serviceToAdd = {
        name: newService.name.trim(),
        price: newService.price.trim() || "",
        description: newService.description.trim() || ""
      };
      console.log('Adding service:', serviceToAdd);
      setServices([...services, serviceToAdd]);
      setNewService({ name: "", price: "", description: "" });
    }
  };

  const handleRemoveService = (index) => {
    console.log('Removing service at index:', index);
    setServices(services.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitting form with services:', services);
    
    if (services.length === 0) {
      alert('Please add at least one service before saving.');
      return;
    }
    
    // Save services in business_details
    const updatedBusinessDetails = {
      ...(listing.business_details || {}),
      services_offered: services
    };
    
    updateListingMutation.mutate({
      business_details: updatedBusinessDetails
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

        {/* Success Message */}
        {showSuccessMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-medium text-green-900">Services Saved Successfully!</h3>
              <p className="text-sm text-green-700">
                Your services have been updated and are now visible on your public profile.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#FF980020' }}
            >
              <DollarSign className="w-8 h-8" style={{ color: '#FF9800' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Services & Pricing
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Services Offered
              </label>
              
              {/* Add Service Form */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="space-y-3 mb-3">
                  <div className="grid md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                        Service Name *
                      </label>
                      <Input
                        value={newService.name}
                        onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                        placeholder="e.g., Kitchen Remodeling"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddService();
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                        Price (Optional)
                      </label>
                      <Input
                        value={newService.price}
                        onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                        placeholder="e.g., Starting at $500 or $50/hr"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddService();
                          }
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                      Service Description (Optional)
                    </label>
                    <Textarea
                      value={newService.description}
                      onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                      placeholder="Describe what's included in this service..."
                      className="h-20"
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleAddService}
                  variant="outline"
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Service
                </Button>
              </div>

              {/* Services List */}
              {services.length > 0 ? (
                <div className="space-y-3">
                  <div className="text-sm font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                    {services.length} {services.length === 1 ? 'service' : 'services'} added
                  </div>
                  {services.map((service, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between bg-white border rounded-lg p-4"
                    >
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-medium text-sm mb-1">
                              {service.name}
                            </h4>
                            {service.price && (
                              <p className="text-sm font-medium" style={{ color: '#FF9800' }}>
                                {service.price}
                              </p>
                            )}
                          </div>
                        </div>
                        {service.description && (
                          <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--md-text-secondary)' }}>
                            {service.description}
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        onClick={() => handleRemoveService(index)}
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed">
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    No services added yet. Add your first service above.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Tip: Create Coupons
              </h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                After saving, you can create promotional coupons for your services from the main dashboard. Coupons help attract new customers and encourage repeat business.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || services.length === 0}
                className="md-ripple"
                style={{ backgroundColor: '#FF9800', color: 'white' }}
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
            
            {services.length === 0 && (
              <p className="text-sm text-center" style={{ color: 'var(--md-text-secondary)' }}>
                Add at least one service to enable saving
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}