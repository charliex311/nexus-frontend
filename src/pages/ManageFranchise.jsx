import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI, franchiseAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Building2, Loader2, Save, Upload, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageFranchise() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  const [formData, setFormData] = useState({
    franchise_fee: "",
    total_investment: "",
    royalty_fee: "",
    training_provided: true,
    support_provided: "",
    territory_available: "",
    minimum_net_worth: "",
    franchise_description: "",
    units_operating: "",
    year_founded: "",
    franchising_since: "",
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    brochure_url: "",
    active: true
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.list();
      const listings = response.data || response;
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const { data: franchise, isLoading: franchiseLoading } = useQuery({
    queryKey: ['franchise', listingId],
    queryFn: async () => {
      if (!listingId) return null;
      const response = await franchiseAPI.filter({ listing_id: listingId });
      const franchises = response.data || response;
      const found = franchises[0];
      if (found) {
        console.log('Loaded franchise data:', found);
        setFormData({
          franchise_fee: found.franchise_fee || "",
          total_investment: found.total_investment || "",
          royalty_fee: found.royalty_fee || "",
          training_provided: found.training_provided !== undefined ? found.training_provided : true,
          support_provided: found.support_provided || "",
          territory_available: found.territory_available || "",
          minimum_net_worth: found.minimum_net_worth || "",
          franchise_description: found.franchise_description || "",
          units_operating: found.units_operating ? String(found.units_operating) : "",
          year_founded: found.year_founded ? String(found.year_founded) : "",
          franchising_since: found.franchising_since ? String(found.franchising_since) : "",
          contact_name: found.contact_name || "",
          contact_email: found.contact_email || "",
          contact_phone: found.contact_phone || "",
          brochure_url: found.brochure_url || "",
          active: found.active !== undefined ? found.active : true
        });
      }
      return found;
    },
    enabled: !!listingId,
  });

  const saveFranchiseMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Saving franchise data:', data);
      if (franchise) {
        const result = await franchiseAPI.update(franchise.id, data);
        console.log('Update result:', result);
        return result;
      } else {
        const result = await franchiseAPI.create(data);
        console.log('Create result:', result);
        return result;
      }
    },
    onSuccess: () => {
      console.log('Successfully saved franchise!');
      queryClient.invalidateQueries({ queryKey: ['franchise', listingId] });
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
        navigate(createPageUrl(`ManageListing?id=${listingId}`));
      }, 2000);
    },
    onError: (error) => {
      console.error('Error saving franchise:', error);
      alert(`Failed to save franchise: ${error.message || 'Unknown error'}`);
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setFormData({ ...formData, brochure_url: result.file_url });
    } catch (error) {
      alert('Failed to upload file. Please try again.');
    }
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const franchiseData = {
      ...formData,
      listing_id: listingId,
      company_name: listing.company_name,
      units_operating: formData.units_operating ? Number(formData.units_operating) : null,
      year_founded: formData.year_founded ? Number(formData.year_founded) : null,
      franchising_since: formData.franchising_since ? Number(formData.franchising_since) : null
    };

    saveFranchiseMutation.mutate(franchiseData);
  };

  if (listingLoading || franchiseLoading) {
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
              <h3 className="font-medium text-green-900">Franchise Opportunity Saved!</h3>
              <p className="text-sm text-green-700">
                Your franchise information is now visible on your public profile.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#9C27B020' }}
            >
              <Building2 className="w-8 h-8" style={{ color: '#9C27B0' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Franchise Opportunities
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Franchise Description *</label>
              <Textarea
                value={formData.franchise_description}
                onChange={(e) => setFormData({ ...formData, franchise_description: e.target.value })}
                required
                className="h-32"
                placeholder="Describe your franchise opportunity..."
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Initial Franchise Fee</label>
                <Input
                  value={formData.franchise_fee}
                  onChange={(e) => setFormData({ ...formData, franchise_fee: e.target.value })}
                  placeholder="e.g., $50,000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Total Investment</label>
                <Input
                  value={formData.total_investment}
                  onChange={(e) => setFormData({ ...formData, total_investment: e.target.value })}
                  placeholder="e.g., $200,000 - $500,000"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Royalty Fee</label>
                <Input
                  value={formData.royalty_fee}
                  onChange={(e) => setFormData({ ...formData, royalty_fee: e.target.value })}
                  placeholder="e.g., 6% of gross sales"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Minimum Net Worth</label>
                <Input
                  value={formData.minimum_net_worth}
                  onChange={(e) => setFormData({ ...formData, minimum_net_worth: e.target.value })}
                  placeholder="e.g., $500,000"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Support Provided</label>
              <Textarea
                value={formData.support_provided}
                onChange={(e) => setFormData({ ...formData, support_provided: e.target.value })}
                className="h-24"
                placeholder="Marketing, operations, training, ongoing support..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Territory Available</label>
              <Textarea
                value={formData.territory_available}
                onChange={(e) => setFormData({ ...formData, territory_available: e.target.value })}
                className="h-24"
                placeholder="Available territories for franchising..."
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Units Operating</label>
                <Input
                  type="number"
                  value={formData.units_operating}
                  onChange={(e) => setFormData({ ...formData, units_operating: e.target.value })}
                  placeholder="e.g., 50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Year Founded</label>
                <Input
                  type="number"
                  value={formData.year_founded}
                  onChange={(e) => setFormData({ ...formData, year_founded: e.target.value })}
                  placeholder="e.g., 2010"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Franchising Since</label>
                <Input
                  type="number"
                  value={formData.franchising_since}
                  onChange={(e) => setFormData({ ...formData, franchising_since: e.target.value })}
                  placeholder="e.g., 2015"
                />
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Contact Information
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Contact Name</label>
                  <Input
                    value={formData.contact_name}
                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                    placeholder="Franchise development contact"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Contact Email</label>
                    <Input
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                      placeholder="franchise@company.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Contact Phone</label>
                    <Input
                      type="tel"
                      value={formData.contact_phone}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Franchise Brochure/Info Pack</label>
              {formData.brochure_url ? (
                <div className="flex items-center gap-2">
                  <a href={formData.brochure_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    View Brochure
                  </a>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData({ ...formData, brochure_url: '' })}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                    id="brochure-upload"
                  />
                  <label htmlFor="brochure-upload" className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50">
                    {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                    Upload Brochure (PDF)
                  </label>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.training_provided}
                  onChange={(e) => setFormData({ ...formData, training_provided: e.target.checked })}
                />
                <span>Training Provided</span>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                />
                <span>Active (visible to potential franchisees)</span>
              </label>
            </div>

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={saveFranchiseMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: '#9C27B0', color: 'white' }}
              >
                {saveFranchiseMutation.isPending ? (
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