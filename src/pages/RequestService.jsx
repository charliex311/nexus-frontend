import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Briefcase, Loader2, CheckCircle, DollarSign, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function RequestService() {
  const navigate = useNavigate();
  const [listingId, setListingId] = useState(null);
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    service_type: "",
    project_description: "",
    timeline: "",
    budget_range: "",
    location: ""
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
          setFormData(prevData => ({
            ...prevData,
            customer_name: response.data.full_name || "",
            customer_email: response.data.email || ""
          }));
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    loadUser();
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const submitLeadMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create(data),
    onSuccess: () => {
      setSubmitted(true);
      setTimeout(() => {
        navigate(createPageUrl(`ListingDetail?id=${listingId}`));
      }, 3000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!user) {
      window.location.href = '/Login';
      return;
    }

    const leadData = {
      ...formData,
      listing_id: listingId,
      company_name: listing.company_name,
      status: 'pending',
      payment_status: 'charged',
      provider_charge_status: 'pending',
      customer_charge_amount: 5,
      provider_charge_amount: 5
    };

    submitLeadMutation.mutate(leadData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="bg-white rounded-lg md-elevation-4 p-12 text-center max-w-2xl">
          <div 
            className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: '#4CAF5020' }}
          >
            <CheckCircle className="w-12 h-12" style={{ color: '#4CAF50' }} />
          </div>
          <h2 className="text-3xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Service Request Submitted!
          </h2>
          <p className="text-lg mb-4" style={{ color: 'var(--md-text-secondary)' }}>
            Your request has been sent to {listing?.company_name}.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm" style={{ color: 'var(--md-text-primary)' }}>
              <strong>What happens next:</strong>
            </p>
            <ul className="text-sm mt-2 space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
              <li>• You've been charged $5 for this service request</li>
              <li>• The service provider will review your request</li>
              <li>• If they <strong>accept</strong>, they'll contact you directly</li>
              <li>• If they <strong>decline</strong>, you'll receive a full $5 refund</li>
            </ul>
          </div>
          <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
            Redirecting back to business profile...
          </p>
        </div>
      </div>
    );
  }

  const timelines = [
    "ASAP",
    "Within 1 week",
    "Within 1 month",
    "Within 3 months",
    "Within 6 months",
    "Planning ahead"
  ];

  const budgetRanges = [
    "Under $1,000",
    "$1,000 - $5,000",
    "$5,000 - $10,000",
    "$10,000 - $25,000",
    "$25,000 - $50,000",
    "$50,000+",
    "Not sure yet"
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Profile
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <Briefcase className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Request Service
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 mb-6">
            <div className="flex items-start gap-3">
              <DollarSign className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-900 mb-1">Service Request Fee: $5</h3>
                <p className="text-sm text-yellow-800">
                  You'll be charged $5 to submit this service request. If the service provider declines, you'll receive a full refund. 
                  If they accept, you'll be contacted directly to discuss your project.
                </p>
              </div>
            </div>
          </div>

          {!user && (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900 mb-1">Login Required</h3>
                  <p className="text-sm text-blue-800">
                    You need to be logged in to request services. You'll be redirected to login when you submit.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Your Name *</label>
                <Input
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  required
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email *</label>
                <Input
                  type="email"
                  value={formData.customer_email}
                  onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                  required
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number *</label>
                <Input
                  type="tel"
                  value={formData.customer_phone}
                  onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                  required
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Service Location *</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="City, State"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Service Type / Category *</label>
              <Input
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                required
                placeholder="e.g., Kitchen Remodeling, Logo Design, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Project Description *</label>
              <Textarea
                value={formData.project_description}
                onChange={(e) => setFormData({ ...formData, project_description: e.target.value })}
                required
                className="h-32"
                placeholder="Please describe your project in detail. Include any specific requirements, preferences, or concerns..."
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Timeline</label>
                <select
                  value={formData.timeline}
                  onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border bg-white"
                >
                  <option value="">Select timeline</option>
                  {timelines.map(timeline => (
                    <option key={timeline} value={timeline}>{timeline}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Budget Range</label>
                <select
                  value={formData.budget_range}
                  onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border bg-white"
                >
                  <option value="">Select budget range</option>
                  {budgetRanges.map(budget => (
                    <option key={budget} value={budget}>{budget}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Review Before Submitting
              </h3>
              <ul className="text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                <li>• $5 service request fee will be charged</li>
                <li>• Your contact information will be shared if the provider accepts</li>
                <li>• Full refund if the provider declines your request</li>
                <li>• Response time varies by provider</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={submitLeadMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                {submitLeadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Briefcase className="w-4 h-4 mr-2" />
                    Submit Request ($5)
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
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