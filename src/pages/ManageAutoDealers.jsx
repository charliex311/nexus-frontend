import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Car, Upload, Loader2, Plus, X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageAutoDealers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [vehicleData, setVehicleData] = useState({
    year: "",
    make: "",
    model: "",
    trim: "",
    price: "",
    mileage: "",
    vin: "",
    exterior_color: "",
    interior_color: "",
    transmission: "",
    engine: "",
    fuel_type: "",
    features: "",
    description: "",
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
      setShowAddVehicle(false);
      resetVehicleForm();
    },
  });

  const resetVehicleForm = () => {
    setVehicleData({
      year: "",
      make: "",
      model: "",
      trim: "",
      price: "",
      mileage: "",
      vin: "",
      exterior_color: "",
      interior_color: "",
      transmission: "",
      engine: "",
      fuel_type: "",
      features: "",
      description: "",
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
      setVehicleData({ ...vehicleData, images: [...vehicleData.images, ...newImageUrls] });
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploadingImages(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    setVehicleData({
      ...vehicleData,
      images: vehicleData.images.filter((_, index) => index !== indexToRemove)
    });
  };

  const handleAddVehicle = () => {
    const currentInventory = listing.business_details?.auto_inventory || [];
    const updatedInventory = [...currentInventory, {
      ...vehicleData,
      id: Date.now().toString(),
      created_date: new Date().toISOString()
    }];

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        auto_inventory: updatedInventory
      }
    });
  };

  const handleRemoveVehicle = (vehicleId) => {
    const currentInventory = listing.business_details?.auto_inventory || [];
    const updatedInventory = currentInventory.filter(v => v.id !== vehicleId);

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        auto_inventory: updatedInventory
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

  const inventory = listing.business_details?.auto_inventory || [];
  const isLicensedDealer = listing.business_type === "Automotive" || listing.certified_provider;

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

        {/* Licensed Dealer Notice */}
        {!isLicensedDealer && (
          <div className="bg-amber-50 rounded-lg p-6 mb-6 border-2 border-amber-300">
            <div className="flex items-start gap-3">
              <Info className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Licensed Dealer Required</h3>
                <p className="text-sm text-amber-800">
                  This feature is only available for licensed auto dealers with car lots. 
                  Please verify your dealer license to access this feature.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#FF572220' }}>
                <Car className="w-8 h-8" style={{ color: '#FF5722' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Auto Inventory
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {inventory.length} vehicle{inventory.length !== 1 ? 's' : ''} in inventory
                </p>
              </div>
            </div>

            {isLicensedDealer && (
              <Button
                onClick={() => setShowAddVehicle(true)}
                className="md-ripple"
                style={{ backgroundColor: '#FF5722', color: 'white' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Vehicle
              </Button>
            )}
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-1">How It Works</h3>
                <p className="text-sm text-blue-800">
                  Add your vehicle inventory with photos, specs, and pricing. Customers can browse your lot online
                  and contact you about specific vehicles they're interested in.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Add Vehicle Form */}
        {showAddVehicle && isLicensedDealer && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Add New Vehicle
            </h2>

            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Year *</label>
                  <Input
                    value={vehicleData.year}
                    onChange={(e) => setVehicleData({ ...vehicleData, year: e.target.value })}
                    placeholder="2024"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Make *</label>
                  <Input
                    value={vehicleData.make}
                    onChange={(e) => setVehicleData({ ...vehicleData, make: e.target.value })}
                    placeholder="Toyota"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Model *</label>
                  <Input
                    value={vehicleData.model}
                    onChange={(e) => setVehicleData({ ...vehicleData, model: e.target.value })}
                    placeholder="Camry"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Trim</label>
                  <Input
                    value={vehicleData.trim}
                    onChange={(e) => setVehicleData({ ...vehicleData, trim: e.target.value })}
                    placeholder="XLE"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Price *</label>
                  <Input
                    value={vehicleData.price}
                    onChange={(e) => setVehicleData({ ...vehicleData, price: e.target.value })}
                    placeholder="$25,000"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Mileage</label>
                  <Input
                    value={vehicleData.mileage}
                    onChange={(e) => setVehicleData({ ...vehicleData, mileage: e.target.value })}
                    placeholder="15,000 miles"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">VIN</label>
                  <Input
                    value={vehicleData.vin}
                    onChange={(e) => setVehicleData({ ...vehicleData, vin: e.target.value })}
                    placeholder="1HGBH41JXMN109186"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Exterior Color</label>
                  <Input
                    value={vehicleData.exterior_color}
                    onChange={(e) => setVehicleData({ ...vehicleData, exterior_color: e.target.value })}
                    placeholder="Blue"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Interior Color</label>
                  <Input
                    value={vehicleData.interior_color}
                    onChange={(e) => setVehicleData({ ...vehicleData, interior_color: e.target.value })}
                    placeholder="Black"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Transmission</label>
                  <Input
                    value={vehicleData.transmission}
                    onChange={(e) => setVehicleData({ ...vehicleData, transmission: e.target.value })}
                    placeholder="Automatic"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Engine</label>
                  <Input
                    value={vehicleData.engine}
                    onChange={(e) => setVehicleData({ ...vehicleData, engine: e.target.value })}
                    placeholder="2.5L 4-Cylinder"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Fuel Type</label>
                  <Input
                    value={vehicleData.fuel_type}
                    onChange={(e) => setVehicleData({ ...vehicleData, fuel_type: e.target.value })}
                    placeholder="Gasoline"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Features</label>
                <Textarea
                  value={vehicleData.features}
                  onChange={(e) => setVehicleData({ ...vehicleData, features: e.target.value })}
                  placeholder="Backup camera, heated seats, sunroof, leather interior..."
                  className="h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={vehicleData.description}
                  onChange={(e) => setVehicleData({ ...vehicleData, description: e.target.value })}
                  placeholder="Additional details about this vehicle..."
                  className="h-32"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Images</label>
                {vehicleData.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-3">
                    {vehicleData.images.map((imageUrl, index) => (
                      <div key={index} className="relative">
                        <img
                          src={imageUrl}
                          alt={`Vehicle ${index + 1}`}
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
                  onClick={handleAddVehicle}
                  disabled={!vehicleData.year || !vehicleData.make || !vehicleData.model || !vehicleData.price || updateListingMutation.isPending}
                  className="md-ripple"
                  style={{ backgroundColor: '#FF5722', color: 'white' }}
                >
                  {updateListingMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Vehicle
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={() => {
                  setShowAddVehicle(false);
                  resetVehicleForm();
                }}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Vehicle Inventory List */}
        {inventory.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {inventory.map((vehicle) => (
              <div key={vehicle.id} className="bg-white rounded-lg md-elevation-2 overflow-hidden">
                {vehicle.images && vehicle.images.length > 0 && (
                  <img
                    src={vehicle.images[0]}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-semibold mb-1">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </h3>
                      {vehicle.trim && (
                        <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          {vehicle.trim}
                        </p>
                      )}
                    </div>
                    <span className="text-xl font-bold" style={{ color: '#FF5722' }}>
                      {vehicle.price}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {vehicle.mileage && <p>Mileage: {vehicle.mileage}</p>}
                    {vehicle.exterior_color && <p>Color: {vehicle.exterior_color}</p>}
                    {vehicle.transmission && <p>Trans: {vehicle.transmission}</p>}
                    {vehicle.fuel_type && <p>Fuel: {vehicle.fuel_type}</p>}
                  </div>

                  {vehicle.features && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {vehicle.features}
                    </p>
                  )}

                  {isLicensedDealer && (
                    <Button
                      variant="outline"
                      onClick={() => handleRemoveVehicle(vehicle.id)}
                      className="w-full text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Remove Vehicle
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Car className="w-16 h-16 mx-auto mb-4" style={{ color: '#FF5722' }} />
            <h3 className="text-xl font-medium mb-2">No Vehicles in Inventory</h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {isLicensedDealer 
                ? "Add your first vehicle to start building your online inventory."
                : "Verify your dealer license to add vehicles."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}