import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Home, Upload, Loader2, Plus, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageRealEstate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [propertyData, setPropertyData] = useState({
    address: "",
    city: "",
    state: "",
    zip_code: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    square_feet: "",
    lot_size: "",
    year_built: "",
    property_type: "",
    listing_type: "For Sale",
    description: "",
    features: "",
    images: []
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
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => listingAPI.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowAddProperty(false);
      resetPropertyForm();
    },
  });

  const resetPropertyForm = () => {
    setPropertyData({
      address: "",
      city: "",
      state: "",
      zip_code: "",
      price: "",
      bedrooms: "",
      bathrooms: "",
      square_feet: "",
      lot_size: "",
      year_built: "",
      property_type: "",
      listing_type: "For Sale",
      description: "",
      features: "",
      images: []
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const uploadPromises = files.map(async (file) => {
        const result = await fileUploadService.uploadPublic(file);
        return result.file_url;
      });

      const newImageUrls = await Promise.all(uploadPromises);
      setPropertyData({ ...propertyData, images: [...propertyData.images, ...newImageUrls] });
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploadingImages(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    setPropertyData({
      ...propertyData,
      images: propertyData.images.filter((_, index) => index !== indexToRemove)
    });
  };

  const handleAddProperty = () => {
    const currentProperties = listing.business_details?.real_estate_listings || [];
    const updatedProperties = [...currentProperties, {
      ...propertyData,
      id: Date.now().toString(),
      created_date: new Date().toISOString()
    }];

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        real_estate_listings: updatedProperties
      }
    });
  };

  const handleRemoveProperty = (propertyId) => {
    const currentProperties = listing.business_details?.real_estate_listings || [];
    const updatedProperties = currentProperties.filter(p => p.id !== propertyId);

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        real_estate_listings: updatedProperties
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4">Business not found</h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  const properties = listing.business_details?.real_estate_listings || [];
  const isLicensedRealtor = listing.business_type === "Real Estate & Property Management" || listing.certified_provider;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Management
        </Button>

        {/* Licensed Realtor Notice */}
        {!isLicensedRealtor && (
          <div className="bg-amber-50 rounded-lg p-6 mb-6 border-2 border-amber-300">
            <div className="flex items-start gap-3">
              <Info className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Licensed Realtor Required</h3>
                <p className="text-sm text-amber-800">
                  This feature is only available for licensed real estate agents and brokers. 
                  Please verify your realtor license to access this feature.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#00BCD420' }}>
                <Home className="w-8 h-8" style={{ color: '#00BCD4' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Real Estate Listings
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {properties.length} propert{properties.length !== 1 ? 'ies' : 'y'} listed
                </p>
              </div>
            </div>

            {isLicensedRealtor && (
              <Button
                onClick={() => setShowAddProperty(true)}
                className="md-ripple"
                style={{ backgroundColor: '#00BCD4', color: 'white' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Property
              </Button>
            )}
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-1">How It Works</h3>
                <p className="text-sm text-blue-800">
                  List your properties for sale with photos, details, and pricing. Potential buyers can browse 
                  your listings and contact you directly about properties they're interested in.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Add Property Form */}
        {showAddProperty && isLicensedRealtor && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Add New Property
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Address *</label>
                <Input
                  value={propertyData.address}
                  onChange={(e) => setPropertyData({ ...propertyData, address: e.target.value })}
                  placeholder="123 Main St"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">City *</label>
                  <Input
                    value={propertyData.city}
                    onChange={(e) => setPropertyData({ ...propertyData, city: e.target.value })}
                    placeholder="Springfield"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">State *</label>
                  <Input
                    value={propertyData.state}
                    onChange={(e) => setPropertyData({ ...propertyData, state: e.target.value })}
                    placeholder="CA"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">ZIP Code</label>
                  <Input
                    value={propertyData.zip_code}
                    onChange={(e) => setPropertyData({ ...propertyData, zip_code: e.target.value })}
                    placeholder="90210"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Price *</label>
                  <Input
                    value={propertyData.price}
                    onChange={(e) => setPropertyData({ ...propertyData, price: e.target.value })}
                    placeholder="$450,000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Property Type</label>
                  <Input
                    value={propertyData.property_type}
                    onChange={(e) => setPropertyData({ ...propertyData, property_type: e.target.value })}
                    placeholder="Single Family Home"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bedrooms</label>
                  <Input
                    value={propertyData.bedrooms}
                    onChange={(e) => setPropertyData({ ...propertyData, bedrooms: e.target.value })}
                    placeholder="3"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Bathrooms</label>
                  <Input
                    value={propertyData.bathrooms}
                    onChange={(e) => setPropertyData({ ...propertyData, bathrooms: e.target.value })}
                    placeholder="2.5"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Square Feet</label>
                  <Input
                    value={propertyData.square_feet}
                    onChange={(e) => setPropertyData({ ...propertyData, square_feet: e.target.value })}
                    placeholder="2,500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Year Built</label>
                  <Input
                    value={propertyData.year_built}
                    onChange={(e) => setPropertyData({ ...propertyData, year_built: e.target.value })}
                    placeholder="2020"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Lot Size</label>
                <Input
                  value={propertyData.lot_size}
                  onChange={(e) => setPropertyData({ ...propertyData, lot_size: e.target.value })}
                  placeholder="0.25 acres"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Features & Amenities</label>
                <Textarea
                  value={propertyData.features}
                  onChange={(e) => setPropertyData({ ...propertyData, features: e.target.value })}
                  placeholder="Granite countertops, hardwood floors, two-car garage, pool, updated kitchen..."
                  className="h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={propertyData.description}
                  onChange={(e) => setPropertyData({ ...propertyData, description: e.target.value })}
                  placeholder="Beautiful home in a great neighborhood. Recently updated with modern finishes..."
                  className="h-32"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Property Images</label>
                {propertyData.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-3">
                    {propertyData.images.map((imageUrl, index) => (
                      <div key={index} className="relative">
                        <img
                          src={imageUrl}
                          alt={`Property ${index + 1}`}
                          className="w-32 h-32 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploadingImages}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  {uploadingImages ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Images
                    </>
                  )}
                </label>
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <Button
                  onClick={handleAddProperty}
                  disabled={!propertyData.address || !propertyData.city || !propertyData.state || !propertyData.price || updateListingMutation.isPending}
                  className="md-ripple"
                  style={{ backgroundColor: '#00BCD4', color: 'white' }}
                >
                  {updateListingMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Property
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={() => {
                  setShowAddProperty(false);
                  resetPropertyForm();
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Property Listings */}
        {properties.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {properties.map((property) => (
              <div key={property.id} className="bg-white rounded-lg md-elevation-2 overflow-hidden">
                {property.images && property.images.length > 0 && (
                  <img
                    src={property.images[0]}
                    alt={property.address}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-semibold mb-1">
                        {property.address}
                      </h3>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {property.city}, {property.state} {property.zip_code}
                      </p>
                    </div>
                    <span className="text-xl font-bold" style={{ color: '#00BCD4' }}>
                      {property.price}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {property.bedrooms && <p>{property.bedrooms} Beds</p>}
                    {property.bathrooms && <p>{property.bathrooms} Baths</p>}
                    {property.square_feet && <p>{property.square_feet} sqft</p>}
                  </div>

                  {property.property_type && (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3" style={{ backgroundColor: '#00BCD420', color: '#00BCD4' }}>
                      {property.property_type}
                    </span>
                  )}

                  {property.description && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {property.description}
                    </p>
                  )}

                  {isLicensedRealtor && (
                    <Button
                      variant="outline"
                      onClick={() => handleRemoveProperty(property.id)}
                      className="w-full text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Remove Listing
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Home className="w-16 h-16 mx-auto mb-4" style={{ color: '#00BCD4' }} />
            <h3 className="text-xl font-medium mb-2">No Properties Listed</h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {isLicensedRealtor 
                ? "Add your first property to start showcasing your listings online."
                : "Verify your realtor license to add properties."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}