import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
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
  const [listingId, setListingId] = useState(null);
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
          company_name: found.company_name || "",
          tagline: found.tagline || "",
          phone: found.phone || "",
          email: found.email || "",
          website: found.website || "",
          address: found.address || "",
          city: found.city || "",
          state: found.state || "",
          country: found.country || "USA",
          description: found.description || "",
          mission_statement: found.mission_statement || "",
          seo_keywords: found.seo_keywords || "",
          year_established: found.year_established || "",
          hours: found.hours || "",
          payment_methods: found.payment_methods || [],
          accepts_volunteers: found.accepts_volunteers || false,
          accepts_donations: found.accepts_donations || false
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