import React, { useState, useEffect } from "react";
import listingService from "@/services/listingService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Info, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const PAYMENT_METHODS = [
  "Cash",
  "Credit Card",
  "Debit Card",
  "PayPal",
  "Venmo",
  "Zelle",
  "Financing Available",
  "Cryptocurrency",
  "Check",
  "Wire Transfer"
];

export default function ManageBasicInfo() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get('id');
  
  const [formData, setFormData] = useState({
    company_name: "",
    tagline: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    city: "",
    state: "",
    country: "",
    description: "",
    mission_statement: "",
    seo_keywords: "",
    year_established: "",
    hours: "",
    payment_methods: [],
    accepts_volunteers: false,
    accepts_donations: false
  });

  console.log('=== ManageBasicInfo - Current listingId from URL:', listingId);

  const { data: listing, isLoading, error } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      console.log('=== Starting fetch for listing ID:', listingId);
      const response = await listingService.get(listingId);
      console.log('=== Listing API Response:', response);
      
      if (response.success && response.data) {
        return response.data;
      }
      console.error('=== Failed to load listing:', response);
      return null;
    },
    enabled: !!listingId,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  // Populate form data when listing is loaded
  useEffect(() => {
    if (listing) {
      console.log('=== Populating form data with listing:', listing);
      setFormData({
        company_name: listing.company_name || "",
        tagline: listing.tagline || "",
        phone: listing.phone || "",
        email: listing.email || "",
        website: listing.website || "",
        address: listing.address || "",
        city: listing.city || "",
        state: listing.state || "",
        country: listing.country || "USA",
        description: listing.description || "",
        mission_statement: listing.mission_statement || "",
        seo_keywords: listing.seo_keywords || "",
        year_established: listing.year_established || "",
        hours: listing.hours || "",
        payment_methods: listing.payment_methods || [],
        accepts_volunteers: listing.accepts_volunteers || false,
        accepts_donations: listing.accepts_donations || false
      });
    }
  }, [listing]);

  console.log('=== Current listing data:', listing);
  console.log('=== Current form data:', formData);
  console.log('=== Is loading?', isLoading);
  console.log('=== Error?', error);

  const updateListingMutation = useMutation({
    mutationFn: async (data) => {
      console.log('=== Updating listing ID:', listingId);
      console.log('=== Update data:', data);
      const response = await listingService.update(listingId, data);
      console.log('=== Update response:', response);
      if (!response.success) {
        throw new Error(response.message || 'Failed to update listing');
      }
      return response;
    },
    onSuccess: async (response) => {
      console.log('=== Update successful:', response);
      // Invalidate and wait for refetch before navigating
      await queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      await queryClient.refetchQueries({ queryKey: ['listing', listingId] });
      // Small delay to ensure cache is updated
      setTimeout(() => {
        navigate(createPageUrl(`ManageListing?id=${listingId}`));
      }, 100);
    },
    onError: (error) => {
      console.error('=== Update error:', error);
      alert(error.message || 'Failed to update listing. Please try again.');
    },
  });

  const handleWebsiteBlur = (e) => {
    let value = e.target.value.trim();
    if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
      value = 'https://' + value;
      setFormData({ ...formData, website: value });
    }
  };

  const handlePaymentMethodToggle = (method) => {
    const currentMethods = formData.payment_methods || [];
    const newMethods = currentMethods.includes(method)
      ? currentMethods.filter(m => m !== method)
      : [...currentMethods, method];
    setFormData({ ...formData, payment_methods: newMethods });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateListingMutation.mutate(formData);
  };

  if (isLoading || !listing) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-95 flex flex-col items-center justify-center z-50">
        <Loader2 className="w-12 h-12 animate-spin mb-4" style={{ color: 'var(--md-primary)' }} />
        <p className="text-lg font-medium" style={{ color: 'var(--md-text-primary)' }}>
          Loading information...
        </p>
        <p className="text-sm mt-2" style={{ color: 'var(--md-text-secondary)' }}>
          Please wait while we fetch your listing details
        </p>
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
              style={{ backgroundColor: '#3F51B520' }}
            >
              <Info className="w-8 h-8" style={{ color: '#3F51B5' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Basic Information
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business Name *
              </label>
              <Input
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Tagline
              </label>
              <Input
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="Your business in one line..."
                className="w-full"
              />
              <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                A short, catchy phrase that describes your business
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Description *
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your business..."
                required
                className="w-full h-32"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Mission Statement
              </label>
              <Textarea
                value={formData.mission_statement}
                onChange={(e) => setFormData({ ...formData, mission_statement: e.target.value })}
                placeholder="What is your business's mission and purpose?"
                className="w-full h-24"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Phone *
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Email *
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Website
              </label>
              <Input
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                onBlur={handleWebsiteBlur}
                placeholder="www.yourbusiness.com"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Street Address
              </label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  City
                </label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  State
                </label>
                <Input
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Country
                </label>
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Year Established
              </label>
              <Input
                type="number"
                min="1800"
                max={new Date().getFullYear()}
                value={formData.year_established}
                onChange={(e) => setFormData({ ...formData, year_established: e.target.value })}
                placeholder="e.g., 2010"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business Hours
              </label>
              <Input
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                placeholder="e.g., Mon-Fri 9AM-5PM, Sat 10AM-2PM"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                Payment Methods Accepted
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((method) => (
                  <label key={method} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.payment_methods?.includes(method)}
                      onChange={() => handlePaymentMethodToggle(method)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">{method}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.accepts_volunteers}
                    onChange={(e) => setFormData({ ...formData, accepts_volunteers: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <div>
                    <span className="font-medium block">Accepts Volunteers</span>
                    <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                      We welcome volunteer support
                    </span>
                  </div>
                </label>
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.accepts_donations}
                    onChange={(e) => setFormData({ ...formData, accepts_donations: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <div>
                    <span className="font-medium block">Accepts Donations</span>
                    <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                      We accept financial donations
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                SEO Keywords
              </label>
              <Input
                value={formData.seo_keywords}
                onChange={(e) => setFormData({ ...formData, seo_keywords: e.target.value })}
                placeholder="e.g., plumber, emergency repairs, licensed contractor"
                className="w-full"
              />
              <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                Comma-separated keywords to help customers find you
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#3F51B5', color: 'white' }}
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