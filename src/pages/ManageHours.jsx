import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Clock, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ManageHours() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [hours, setHours] = useState("");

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
        setHours(found.hours || "");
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

  const handleSubmit = (e) => {
    e.preventDefault();
    updateListingMutation.mutate({ hours });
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
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <Clock className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Hours & Availability
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business Hours
              </label>
              <Textarea
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="e.g., Mon-Fri: 9am-5pm, Sat: 10am-2pm, Sun: Closed"
                className="w-full h-40"
              />
              <p className="text-sm mt-2" style={{ color: 'var(--md-text-secondary)' }}>
                Enter your business hours. You can format this however works best for your business.
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Example Format:
              </h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Monday - Friday: 9:00 AM - 5:00 PM<br />
                Saturday: 10:00 AM - 2:00 PM<br />
                Sunday: Closed<br />
                <br />
                Or: Open 24/7<br />
                Or: By Appointment Only
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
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