import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Store, Loader2, Save, Upload, CheckCircle, Plus, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const SHOP_CATEGORIES = {
  "Daily Essentials & Shopping": [
    "Grocery Stores & Supermarkets",
    "Convenience Stores",
    "Farmers Markets",
    "Butcher Shops",
    "Fish Markets",
    "Bakeries",
    "Herb & Natural Health Shops",
    "Liquor Stores",
    "Clothing Boutiques",
    "Shoe Stores"
  ],
  "Food & Dining": [
    "Restaurants (Casual, Fine Dining)",
    "Cafés & Coffee Shops",
    "Juice Bars & Smoothie Shops",
    "Fast Food Restaurants",
    "Food Trucks",
    "Ice Cream & Dessert Shops",
    "Delis & Sandwich Shops",
    "Ethnic Food Markets (Asian, Latin, Mediterranean, etc.)"
  ],
  "Health, Beauty & Wellness": [
    "Clinics & Urgent Care Centers",
    "Dental Offices",
    "Pharmacies",
    "Spas & Massage Therapy Centers",
    "Barbershops",
    "Hair Salons",
    "Nail Salons",
    "Fitness Centers & Gyms",
    "Yoga & Pilates Studios",
    "Optical Shops (Eyewear & Exams)"
  ],
  "Home & Lifestyle": [
    "Hardware Stores",
    "Furniture Stores",
    "Appliance Shops",
    "Home Decor & Lighting Stores",
    "Dry Cleaners & Laundry Services",
    "Flower Shops",
    "Pet Stores & Grooming",
    "Auto Repair Shops",
    "Gas Stations",
    "Locksmiths"
  ],
  "Professional & Local Services": [
    "Banks & Credit Unions",
    "Printing & Copy Centers",
    "Phone & Electronics Repair Shops",
    "Shipping & Mailing Centers (UPS, FedEx, etc.)",
    "Tailors & Alteration Shops",
    "Real Estate Offices",
    "Insurance Agencies",
    "Accounting & Tax Services"
  ],
  "Transportation & Auto": [
    "Car Washes",
    "Tire Shops",
    "Auto Parts Stores",
    "Car Rental Agencies",
    "Parking Garages / Lots",
    "Bike Shops & Repair"
  ],
  "Community & Family Services": [
    "Daycare Centers",
    "Tutoring Centers",
    "Libraries",
    "Community Centers",
    "Laundromats (self-service)",
    "Post Offices"
  ],
  "Animal Care": [
    "Veterinary Clinics",
    "Pet Daycare & Boarding",
    "Animal Shelters / Adoption Centers"
  ],
  "Finance & Support": [
    "ATMs",
    "Check-Cashing Stores",
    "Money Transfer Services (e.g., Western Union)"
  ],
  "Personal Care & Grooming": [
    "Beauty Supply Stores",
    "Tattoo Parlors",
    "Skin Care Clinics (Dermatologists, Med Spas)"
  ],
  "Utilities & Tech Support": [
    "Internet & Phone Service Centers",
    "Electronics Retail Stores (e.g., Best Buy, local tech shops)",
    "Battery & Lighting Stores"
  ]
};

export default function ManageShop() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const [formData, setFormData] = useState({
    has_shop: false,
    shop_main_category: "",
    shop_sub_category: "",
    shop_description: "",
    shop_hours: "",
    shop_images: [],
    shop_featured_products: "",
    shop_products: []
  });

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    purchase_link: "",
    display_only: false
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.list();
      const listings = response.data || response;
      const found = listings.find(l => l.id === listingId);
      if (found) {
        const shopData = found.business_details?.shop || {};
        setFormData({
          has_shop: shopData.has_shop || false,
          shop_main_category: shopData.main_category || "",
          shop_sub_category: shopData.sub_category || "",
          shop_description: shopData.description || "",
          shop_hours: shopData.hours || "",
          shop_images: shopData.images || [],
          shop_featured_products: shopData.featured_products || "",
          shop_products: shopData.products || []
        });
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: async (data) => {
      return await listingAPI.update(listingId, data);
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

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const remainingSlots = 5 - formData.shop_images.length;
    const filesToUpload = files.slice(0, remainingSlots);

    setUploadingImage(true);
    try {
      const uploadPromises = filesToUpload.map(async (file) => {
        const result = await fileUploadService.uploadPublic(file);
        return result.file_url;
      });

      const newImageUrls = await Promise.all(uploadPromises);
      setFormData({
        ...formData,
        shop_images: [...formData.shop_images, ...newImageUrls]
      });
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploadingImage(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    setFormData({
      ...formData,
      shop_images: formData.shop_images.filter((_, index) => index !== indexToRemove)
    });
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setNewProduct({ ...newProduct, image: result.file_url });
    } catch (error) {
      alert('Failed to upload image. Please try again.');
    }
    setUploadingImage(false);
  };

  const handleAddProduct = () => {
    if (!newProduct.name.trim()) {
      alert('Please enter a product name');
      return;
    }

    if (!newProduct.display_only && !newProduct.purchase_link.trim()) {
      alert('Please provide a purchase link or mark this as display only');
      return;
    }

    setFormData({
      ...formData,
      shop_products: [...formData.shop_products, { ...newProduct, id: `product-${Date.now()}` }]
    });

    setNewProduct({
      name: "",
      description: "",
      price: "",
      image: "",
      purchase_link: "",
      display_only: false
    });
  };

  const handleRemoveProduct = (productId) => {
    setFormData({
      ...formData,
      shop_products: formData.shop_products.filter(p => p.id !== productId)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const updatedBusinessDetails = {
      ...(listing.business_details || {}),
      shop: {
        has_shop: formData.has_shop,
        main_category: formData.shop_main_category,
        sub_category: formData.shop_sub_category,
        description: formData.shop_description,
        hours: formData.shop_hours,
        images: formData.shop_images,
        featured_products: formData.shop_featured_products,
        products: formData.shop_products
      }
    };

    updateListingMutation.mutate({
      business_details: updatedBusinessDetails
    });
  };

  const availableSubCategories = formData.shop_main_category 
    ? SHOP_CATEGORIES[formData.shop_main_category] || []
    : [];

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
              <h3 className="font-medium text-green-900">Local Shop Saved Successfully!</h3>
              <p className="text-sm text-green-700">
                Your shop page is now live and visible in the Local Shops directory.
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
              <Store className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Local Shop Page
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
            <p className="text-sm text-blue-800">
              <strong>What is a Local Shop?</strong> A Local Shop page is for businesses with physical locations that customers visit to purchase products or receive services. Create your shop page to appear in the Local Shops directory.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="flex items-center gap-3 mb-6">
                <input
                  type="checkbox"
                  checked={formData.has_shop}
                  onChange={(e) => setFormData({ ...formData, has_shop: e.target.checked })}
                  className="w-5 h-5"
                />
                <span className="font-medium">We have a physical location for customers</span>
              </label>
            </div>

            {formData.has_shop && (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Main Category *</label>
                    <select
                      value={formData.shop_main_category}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        shop_main_category: e.target.value,
                        shop_sub_category: "" 
                      })}
                      className="w-full px-4 py-2 rounded-lg border bg-white"
                      required
                    >
                      <option value="">Select a category</option>
                      {Object.keys(SHOP_CATEGORIES).map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Sub-Category *</label>
                    <select
                      value={formData.shop_sub_category}
                      onChange={(e) => setFormData({ ...formData, shop_sub_category: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border bg-white"
                      required
                      disabled={!formData.shop_main_category}
                    >
                      <option value="">Select a sub-category</option>
                      {availableSubCategories.map(subCategory => (
                        <option key={subCategory} value={subCategory}>{subCategory}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Shop Description *</label>
                  <Textarea
                    value={formData.shop_description}
                    onChange={(e) => setFormData({ ...formData, shop_description: e.target.value })}
                    placeholder="Describe your shop, products, and what makes you special..."
                    className="h-32"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Shop Hours</label>
                  <Input
                    value={formData.shop_hours}
                    onChange={(e) => setFormData({ ...formData, shop_hours: e.target.value })}
                    placeholder="e.g., Mon-Fri 9AM-6PM, Sat 10AM-4PM"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Shop Images (up to 5)</label>
                  
                  {formData.shop_images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      {formData.shop_images.map((imageUrl, index) => (
                        <div key={index} className="relative">
                          <img
                            src={imageUrl}
                            alt={`Shop ${index + 1}`}
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {formData.shop_images.length < 5 && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                        className="hidden"
                        id="shop-image-upload"
                      />
                      <label
                        htmlFor="shop-image-upload"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                      >
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Images ({formData.shop_images.length}/5)
                          </>
                        )}
                      </label>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Featured Products/Services</label>
                  <Textarea
                    value={formData.shop_featured_products}
                    onChange={(e) => setFormData({ ...formData, shop_featured_products: e.target.value })}
                    placeholder="List your featured products or services that customers come for..."
                    className="h-24"
                  />
                </div>

                {/* Products Section */}
                <div className="border-t pt-6">
                  <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                    Products
                  </h3>
                  <p className="text-sm mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                    Add products to showcase on your public profile. You can add purchase links or mark items as display only.
                  </p>

                  {/* Add Product Form */}
                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <h4 className="font-medium mb-4">Add New Product</h4>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Product Name *</label>
                          <Input
                            value={newProduct.name}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            placeholder="e.g., Premium Coffee Beans"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Price (Optional)</label>
                          <Input
                            value={newProduct.price}
                            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                            placeholder="e.g., $24.99 or Call for pricing"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Description</label>
                        <Textarea
                          value={newProduct.description}
                          onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                          placeholder="Describe the product..."
                          className="h-20"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Product Image</label>
                        {newProduct.image ? (
                          <div className="relative inline-block">
                            <img
                              src={newProduct.image}
                              alt="Product"
                              className="w-32 h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => setNewProduct({ ...newProduct, image: "" })}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <div>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageUpload}
                              disabled={uploadingImage}
                              className="hidden"
                              id="product-image-upload"
                            />
                            <label
                              htmlFor="product-image-upload"
                              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                            >
                              {uploadingImage ? (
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
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="flex items-center gap-3 mb-3">
                          <input
                            type="checkbox"
                            checked={newProduct.display_only}
                            onChange={(e) => setNewProduct({ ...newProduct, display_only: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm font-medium">Display Only (No purchase link)</span>
                        </label>

                        {!newProduct.display_only && (
                          <div>
                            <label className="block text-sm font-medium mb-2">Purchase Link *</label>
                            <Input
                              value={newProduct.purchase_link}
                              onChange={(e) => setNewProduct({ ...newProduct, purchase_link: e.target.value })}
                              placeholder="https://yourwebsite.com/product"
                            />
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        onClick={handleAddProduct}
                        variant="outline"
                        disabled={!newProduct.name.trim()}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                      </Button>
                    </div>
                  </div>

                  {/* Products List */}
                  {formData.shop_products.length > 0 ? (
                    <div className="space-y-3">
                      <h4 className="font-medium mb-3">Added Products ({formData.shop_products.length})</h4>
                      {formData.shop_products.map((product) => (
                        <div key={product.id} className="border rounded-lg p-4 flex items-start gap-4">
                          {product.image && (
                            <img 
                              src={product.image} 
                              alt={product.name}
                              className="w-20 h-20 rounded-lg object-cover"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h5 className="font-medium text-lg">{product.name}</h5>
                                {product.price && (
                                  <p className="text-sm font-bold" style={{ color: '#4CAF50' }}>
                                    {product.price}
                                  </p>
                                )}
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveProduct(product.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            {product.description && (
                              <p className="text-sm mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                                {product.description}
                              </p>
                            )}
                            {product.display_only ? (
                              <span className="inline-block px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                Display Only
                              </span>
                            ) : (
                              <a
                                href={product.purchase_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium flex items-center gap-1"
                                style={{ color: '#2196F3' }}
                              >
                                View Purchase Link
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 border rounded-lg bg-gray-50">
                      <Store className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        No products added yet. Add products using the form above.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || (formData.has_shop && (!formData.shop_main_category || !formData.shop_sub_category || !formData.shop_description))}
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
                    Save Shop Page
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