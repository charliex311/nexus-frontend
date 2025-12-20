import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, DollarSign, Loader2, Save, CheckCircle, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

export default function ManageAffiliate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const [formData, setFormData] = useState({
    has_affiliate_program: false,
    program_name: "",
    program_description: "",
    commission_structure: "",
    signup_url: "",
    benefits: "",
    requirements: "",
    resources_provided: "",
    contact_email: "",
    terms_url: ""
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
        const affiliateData = found.business_details?.affiliate_program || {};
        setFormData({
          has_affiliate_program: affiliateData.has_affiliate_program || false,
          program_name: affiliateData.program_name || "",
          program_description: affiliateData.program_description || "",
          commission_structure: affiliateData.commission_structure || "",
          signup_url: affiliateData.signup_url || "",
          benefits: affiliateData.benefits || "",
          requirements: affiliateData.requirements || "",
          resources_provided: affiliateData.resources_provided || "",
          contact_email: affiliateData.contact_email || "",
          terms_url: affiliateData.terms_url || ""
        });
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Listing.update(listingId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
        navigate(createPageUrl(`ManageListing?id=${listingId}`));
      }, 2000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const updatedBusinessDetails = {
      ...(listing.business_details || {}),
      affiliate_program: {
        has_affiliate_program: formData.has_affiliate_program,
        program_name: formData.program_name,
        program_description: formData.program_description,
        commission_structure: formData.commission_structure,
        signup_url: formData.signup_url,
        benefits: formData.benefits,
        requirements: formData.requirements,
        resources_provided: formData.resources_provided,
        contact_email: formData.contact_email,
        terms_url: formData.terms_url
      }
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

        {showSuccessMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-medium text-green-900">Affiliate Program Saved Successfully!</h3>
              <p className="text-sm text-green-700">
                Your affiliate program is now visible on your public profile.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <DollarSign className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Affiliate Program
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
            <p className="text-sm text-blue-800">
              <strong>What is an Affiliate Program?</strong> An affiliate program allows others to promote your business and earn commissions. Create a detailed page about your program so members can learn about partnership opportunities.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="flex items-center gap-3 mb-6">
                <input
                  type="checkbox"
                  checked={formData.has_affiliate_program}
                  onChange={(e) => setFormData({ ...formData, has_affiliate_program: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="font-medium">We offer an affiliate/partner program</span>
              </label>
            </div>

            {formData.has_affiliate_program && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Program Name *</label>
                  <Input
                    value={formData.program_name}
                    onChange={(e) => setFormData({ ...formData, program_name: e.target.value })}
                    placeholder="e.g., Partner Program, Affiliate Network"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Program Description *</label>
                  <Textarea
                    value={formData.program_description}
                    onChange={(e) => setFormData({ ...formData, program_description: e.target.value })}
                    placeholder="Describe your affiliate program, who it's for, and what makes it unique..."
                    className="h-32"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Commission Structure *</label>
                  <Textarea
                    value={formData.commission_structure}
                    onChange={(e) => setFormData({ ...formData, commission_structure: e.target.value })}
                    placeholder="e.g., 10% on all sales, $50 per qualified lead, Tiered: 5%-15% based on volume"
                    className="h-24"
                    required
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                    Explain how affiliates earn commissions
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Sign-Up URL *</label>
                  <Input
                    type="url"
                    value={formData.signup_url}
                    onChange={(e) => setFormData({ ...formData, signup_url: e.target.value })}
                    placeholder="https://yourwebsite.com/affiliate-signup"
                    required
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                    Where can people sign up for your affiliate program?
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Affiliate Benefits</label>
                  <Textarea
                    value={formData.benefits}
                    onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                    placeholder="What do affiliates get? (e.g., High conversion rates, 30-day cookie window, dedicated support, exclusive promotions)"
                    className="h-24"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Requirements</label>
                  <Textarea
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    placeholder="Who can join? Any requirements or qualifications?"
                    className="h-20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Resources Provided</label>
                  <Textarea
                    value={formData.resources_provided}
                    onChange={(e) => setFormData({ ...formData, resources_provided: e.target.value })}
                    placeholder="What marketing materials, training, or tools do you provide? (e.g., Banners, email templates, product feeds, analytics dashboard)"
                    className="h-24"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Contact Email</label>
                    <Input
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      placeholder="affiliates@yourcompany.com"
                    />
                    <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                      For affiliate inquiries
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Terms & Conditions URL</label>
                    <Input
                      type="url"
                      value={formData.terms_url}
                      onChange={(e) => setFormData({ ...formData, terms_url: e.target.value })}
                      placeholder="https://yourwebsite.com/affiliate-terms"
                    />
                    <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                      Link to program terms
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Preview
                  </h3>
                  <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                    When you save this, a "Join Affiliate Program" button will appear on your public business profile, linking to your sign-up URL.
                  </p>
                </div>
              </>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || (formData.has_affiliate_program && (!formData.program_name || !formData.program_description || !formData.commission_structure || !formData.signup_url))}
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
                    Save Affiliate Program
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