import React, { useState, useEffect } from "react";
import { authService } from "@/services/auth";
import { fileUploadService } from "@/services/integrations";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Tag, 
  Loader2, 
  Plus,
  Upload,
  X,
  MapPin,
  Clock,
  Info,
  DollarSign,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CreateYardSale() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [yardSaleData, setYardSaleData] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    start_time: "",
    items: [],
    allow_online_payment: true,
    allow_hold_requests: true,
    hold_duration: 2 // hours
  });

  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
    quantity: 1,
    images: []
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await authService.me();
        setUser(userData);
      } catch (error) {
        navigate(createPageUrl("Login"));
      }
    };
    loadUser();
  }, []);

  const createYardSaleMutation = useMutation({
    mutationFn: (data) => {
      // Will create YardSale entity record
      // For now, just navigate
      return Promise.resolve({ id: 'temp-id' });
    },
    onSuccess: (result) => {
      navigate(createPageUrl(`ManageYardSale?id=${result.id}`));
    },
  });

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const remainingSlots = 3 - newItem.images.length;
    const filesToUpload = files.slice(0, remainingSlots);

    setUploading(true);
    try {
      const uploadPromises = filesToUpload.map(async (file) => {
        const result = await fileUploadService.uploadPublic(file);
        return result.file_url;
      });

      const newImageUrls = await Promise.all(uploadPromises);
      setNewItem({ ...newItem, images: [...newItem.images, ...newImageUrls] });
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploading(false);
  };

  const handleRemoveImage = (index) => {
    setNewItem({ 
      ...newItem, 
      images: newItem.images.filter((_, i) => i !== index) 
    });
  };

  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.price) {
      alert('Please enter item name and price');
      return;
    }

    setYardSaleData({
      ...yardSaleData,
      items: [...yardSaleData.items, { ...newItem, id: `item-${Date.now()}` }]
    });

    setNewItem({
      name: "",
      description: "",
      price: "",
      quantity: 1,
      images: []
    });
  };

  const handleRemoveItem = (itemId) => {
    setYardSaleData({
      ...yardSaleData,
      items: yardSaleData.items.filter(item => item.id !== itemId)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!yardSaleData.name.trim() || !yardSaleData.address.trim() || yardSaleData.items.length === 0) {
      alert('Please fill in yard sale name, address, and add at least one item.');
      return;
    }

    if (!yardSaleData.start_time) {
      alert('Please select a start time for your yard sale.');
      return;
    }

    createYardSaleMutation.mutate({
      ...yardSaleData,
      seller_email: user.email,
      seller_name: user.full_name,
      duration_hours: 12,
      status: 'scheduled'
    });
  };

  const totalItems = yardSaleData.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("Classifieds"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Classifieds
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#FF6F0020' }}
            >
              <Tag className="w-8 h-8" style={{ color: '#FF6F00' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Create a Yard Sale
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Set up your temporary online storefront (12 hours)
              </p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 mb-8 border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-2">How Yard Sales Work</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Your yard sale page stays live for 12 hours from start time</li>
                  <li>• Customers can browse and purchase items online</li>
                  <li>• <strong>Payment Protection:</strong> Online payments are held until both parties confirm item pickup</li>
                  <li>• Enable hold requests (2 hours default) for in-person pickup</li>
                  <li>• Perfect for actual yard sales or warehouse clearance events</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Information */}
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Yard Sale Information
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Yard Sale Name *</label>
                <Input
                  value={yardSaleData.name}
                  onChange={(e) => setYardSaleData({ ...yardSaleData, name: e.target.value })}
                  placeholder="e.g., Spring Cleaning Yard Sale, Warehouse Clearance Event"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={yardSaleData.description}
                  onChange={(e) => setYardSaleData({ ...yardSaleData, description: e.target.value })}
                  placeholder="Describe your yard sale, what types of items you're selling, special deals, etc."
                  className="h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Start Date & Time *</label>
                <Input
                  type="datetime-local"
                  value={yardSaleData.start_time}
                  onChange={(e) => setYardSaleData({ ...yardSaleData, start_time: e.target.value })}
                  required
                />
                <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                  Your yard sale will automatically close 12 hours after this time
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Location *</label>
                <div className="space-y-3">
                  <Input
                    value={yardSaleData.address}
                    onChange={(e) => setYardSaleData({ ...yardSaleData, address: e.target.value })}
                    placeholder="Street Address"
                    required
                  />
                  <div className="grid md:grid-cols-3 gap-3">
                    <Input
                      value={yardSaleData.city}
                      onChange={(e) => setYardSaleData({ ...yardSaleData, city: e.target.value })}
                      placeholder="City"
                      required
                    />
                    <Input
                      value={yardSaleData.state}
                      onChange={(e) => setYardSaleData({ ...yardSaleData, state: e.target.value })}
                      placeholder="State"
                      required
                    />
                    <Input
                      value={yardSaleData.zip}
                      onChange={(e) => setYardSaleData({ ...yardSaleData, zip: e.target.value })}
                      placeholder="ZIP"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={yardSaleData.allow_online_payment}
                    onChange={(e) => setYardSaleData({ ...yardSaleData, allow_online_payment: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Allow Online Payment</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={yardSaleData.allow_hold_requests}
                    onChange={(e) => setYardSaleData({ ...yardSaleData, allow_hold_requests: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Allow Hold Requests (2 hrs)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Add Items Section */}
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Add Items for Sale
            </h2>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-medium mb-4">New Item</h3>
              
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Item Name *</label>
                    <Input
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      placeholder="e.g., Coffee Table, Bike, Kitchen Set"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Price *</label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={newItem.price}
                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Quantity</label>
                      <Input
                        type="number"
                        min="1"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea
                    value={newItem.description}
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                    placeholder="Condition, dimensions, brand, etc."
                    className="h-20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Photos (up to 3)</label>
                  
                  {newItem.images.length > 0 && (
                    <div className="flex gap-3 mb-3">
                      {newItem.images.map((imageUrl, index) => (
                        <div key={index} className="relative">
                          <img
                            src={imageUrl}
                            alt={`Item ${index + 1}`}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {newItem.images.length < 3 && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                        id="item-image-upload"
                      />
                      <label htmlFor="item-image-upload">
                        <Button
                          type="button"
                          as="span"
                          variant="outline"
                          disabled={uploading}
                          className="cursor-pointer"
                        >
                          {uploading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Photos ({newItem.images.length}/3)
                            </>
                          )}
                        </Button>
                      </label>
                    </div>
                  )}
                </div>

                <Button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!newItem.name.trim() || !newItem.price}
                  style={{ backgroundColor: '#FF6F00', color: 'white' }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item to Yard Sale
                </Button>
              </div>
            </div>

            {/* Items List */}
            {yardSaleData.items.length > 0 ? (
              <div>
                <h3 className="text-lg font-medium mb-4">
                  Items Added ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                </h3>
                <div className="space-y-3">
                  {yardSaleData.items.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 flex items-start gap-4">
                      {item.images[0] ? (
                        <img 
                          src={item.images[0]} 
                          alt={item.name}
                          className="w-20 h-20 rounded-lg object-cover"
                        />
                      ) : (
                        <div 
                          className="w-20 h-20 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: '#FF6F0020' }}
                        >
                          <Tag className="w-8 h-8" style={{ color: '#FF6F00' }} />
                        </div>
                      )}

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-medium text-lg">{item.name}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xl font-bold" style={{ color: '#4CAF50' }}>
                                ${item.price}
                              </span>
                              <span className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                                Qty: {item.quantity}
                              </span>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        {item.description && (
                          <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 border rounded-lg bg-gray-50">
                <Tag className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  No items added yet. Add items using the form above.
                </p>
              </div>
            )}
          </div>

          {/* Submit Section */}
          <div className="bg-white rounded-lg md-elevation-4 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Ready to Launch?
                </h2>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Your yard sale will be visible to all members for 12 hours
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Total Items</p>
                <p className="text-3xl font-bold" style={{ color: '#FF6F00' }}>{totalItems}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createYardSaleMutation.isPending || yardSaleData.items.length === 0}
                className="md-ripple"
                style={{ backgroundColor: '#FF6F00', color: 'white' }}
              >
                {createYardSaleMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Tag className="w-4 h-4 mr-2" />
                    Create Yard Sale
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl("Classifieds"))}
              >
                Cancel
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}