import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI, couponAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Tag, Loader2, Save, Plus, Trash2, Edit, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageCoupons() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    discount_type: "percentage",
    discount_value: "",
    code: "",
    website_url: "",
    image_url: "",
    expiry_date: "",
    terms_conditions: "",
    scope: "local",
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

  const { data: coupons, isLoading: couponsLoading } = useQuery({
    queryKey: ['coupons', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      const response = await couponAPI.filter({ listing_id: listingId }, '-created_date');
      return response.data || response;
    },
    enabled: !!listingId,
    initialData: [],
  });

  const createCouponMutation = useMutation({
    mutationFn: (data) => couponAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons', listingId] });
      resetForm();
    },
  });

  const updateCouponMutation = useMutation({
    mutationFn: ({ id, data }) => couponAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons', listingId] });
      resetForm();
    },
  });

  const deleteCouponMutation = useMutation({
    mutationFn: (id) => couponAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons', listingId] });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      discount_type: "percentage",
      discount_value: "",
      code: "",
      website_url: "",
      image_url: "",
      expiry_date: "",
      terms_conditions: "",
      scope: "local",
      active: true
    });
    setShowForm(false);
    setEditingCoupon(null);
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      title: coupon.title || "",
      description: coupon.description || "",
      discount_type: coupon.discount_type || "percentage",
      discount_value: coupon.discount_value || "",
      code: coupon.code || "",
      website_url: coupon.website_url || "",
      image_url: coupon.image_url || "",
      expiry_date: coupon.expiry_date || "",
      terms_conditions: coupon.terms_conditions || "",
      scope: coupon.scope || "local",
      active: coupon.active !== undefined ? coupon.active : true
    });
    setShowForm(true);
  };

  const handleWebsiteBlur = (e) => {
    let value = e.target.value.trim();
    if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
      value = 'https://' + value;
      setFormData({ ...formData, website_url: value });
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setFormData({ ...formData, image_url: result.file_url });
    } catch (error) {
      alert('Failed to upload image. Please try again.');
    }
    setUploading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const couponData = {
      ...formData,
      listing_id: listingId,
      company_name: listing.company_name
    };

    if (editingCoupon) {
      updateCouponMutation.mutate({ id: editingCoupon.id, data: couponData });
    } else {
      createCouponMutation.mutate(couponData);
    }
  };

  if (listingLoading) {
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

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#E91E6320' }}
              >
                <Tag className="w-8 h-8" style={{ color: '#E91E63' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Coupons & Deals
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="md-ripple"
              style={{ backgroundColor: '#E91E63', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Coupon
            </Button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="border-t pt-6 space-y-4">
              <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                {editingCoupon ? 'Edit Coupon' : 'New Coupon'}
              </h3>

              <div>
                <label className="block text-sm font-medium mb-2">Coupon Title *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="e.g., 20% Off First Service"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="h-24"
                  placeholder="Details about the offer..."
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Discount Type *</label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                    required
                  >
                    <option value="percentage">Percentage Off</option>
                    <option value="fixed_amount">Fixed Amount Off</option>
                    <option value="buy_one_get_one">Buy One Get One</option>
                    <option value="free_service">Free Service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Discount Value *</label>
                  <Input
                    value={formData.discount_value}
                    onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                    required
                    placeholder="e.g., 20% or $50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Coupon Code</label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g., SAVE20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Website Where Coupon Can Be Used</label>
                <Input
                  type="text"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  onBlur={handleWebsiteBlur}
                  placeholder="www.yourwebsite.com (https:// will be added automatically)"
                />
                <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                  Enter your website URL. We'll automatically add https:// if needed.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Coupon Image</label>
                {formData.image_url ? (
                  <div className="relative inline-block">
                    <img
                      src={formData.image_url}
                      alt="Coupon"
                      className="w-full max-w-md h-48 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, image_url: '' })}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 md-transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                      id="coupon-image-upload"
                    />
                    <label 
                      htmlFor="coupon-image-upload" 
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Image
                        </>
                      )}
                    </label>
                    <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                      Upload a promotional image for your coupon
                    </p>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Scope *</label>
                  <select
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                    required
                  >
                    <option value="local">Local</option>
                    <option value="national">National</option>
                  </select>
                  <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                    Local: Your area only • National: All locations
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Expiry Date</label>
                  <Input
                    type="date"
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Terms & Conditions</label>
                <Textarea
                  value={formData.terms_conditions}
                  onChange={(e) => setFormData({ ...formData, terms_conditions: e.target.value })}
                  className="h-24"
                  placeholder="Any restrictions or requirements..."
                />
              </div>

              <div>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  />
                  <span>Active (visible to customers)</span>
                </label>
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createCouponMutation.isPending || updateCouponMutation.isPending || uploading}
                  className="md-ripple"
                  style={{ backgroundColor: '#E91E63', color: 'white' }}
                >
                  {(createCouponMutation.isPending || updateCouponMutation.isPending) ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>

        {couponsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#E91E63' }} />
          </div>
        ) : coupons.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="bg-white rounded-lg md-elevation-2 overflow-hidden">
                {coupon.image_url && (
                  <img
                    src={coupon.image_url}
                    alt={coupon.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-bold" style={{ color: '#E91E63' }}>
                          {coupon.discount_value}
                        </span>
                        {!coupon.active && (
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
                            Inactive
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#E91E6320', color: '#E91E63' }}>
                          {coupon.scope === 'local' ? 'Local' : 'National'}
                        </span>
                      </div>
                      <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                        {coupon.title}
                      </h3>
                      {coupon.code && (
                        <div className="bg-gray-50 rounded px-3 py-2 inline-block mb-2">
                          <span className="text-sm font-mono font-bold">Code: {coupon.code}</span>
                        </div>
                      )}
                      {coupon.website_url && (
                        <div className="mb-2">
                          <a 
                            href={coupon.website_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            View on website →
                          </a>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(coupon)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm('Delete this coupon?')) {
                            deleteCouponMutation.mutate(coupon.id);
                          }
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {coupon.description && (
                    <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                      {coupon.description}
                    </p>
                  )}

                  <div className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                    Created {format(new Date(coupon.created_date), 'MMM d, yyyy')}
                    {coupon.expiry_date && ` • Expires ${format(new Date(coupon.expiry_date), 'MMM d, yyyy')}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#E91E6320' }}
            >
              <Tag className="w-12 h-12" style={{ color: '#E91E63' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No coupons yet
            </h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              Create discount coupons to attract more customers
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="md-ripple"
              style={{ backgroundColor: '#E91E63', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Coupon
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}