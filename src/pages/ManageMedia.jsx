import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Image as ImageIcon, Loader2, Save, Upload, X, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ManageMedia() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [formData, setFormData] = useState({
    logo_url: "",
    images: [],
    videos: [],
    before_after_images: []
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.get(listingId);
      const found = response.data || response;
      if (found) {
        setFormData({
          logo_url: found.logo_url || "",
          images: found.images || [],
          videos: found.videos || [],
          before_after_images: found.before_after_images || []
        });
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => listingAPI.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
        navigate(createPageUrl(`ManageListing?id=${listingId}`));
      }, 2000);
    },
  });

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setFormData({ ...formData, logo_url: result.file_url });
    } catch (error) {
      alert('Failed to upload logo. Please try again.');
    }
    setUploading(false);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const remainingSlots = 3 - formData.images.length;
    const filesToUpload = files.slice(0, remainingSlots);

    setUploading(true);
    try {
      const uploadPromises = filesToUpload.map(file => 
        fileUploadService.uploadPublic(file)
      );
      const results = await Promise.all(uploadPromises);
      const newImageUrls = results.map(r => r.file_url);
      
      setFormData({
        ...formData,
        images: [...formData.images, ...newImageUrls]
      });
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploading(false);
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    });
  };

  const handleBeforeAfterUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      
      const newBeforeAfter = [...formData.before_after_images];
      if (newBeforeAfter.length === 0) {
        newBeforeAfter.push({ before: "", after: "", description: "" });
      }
      
      // Find the first incomplete pair or create a new one
      let targetIndex = newBeforeAfter.findIndex(pair => 
        (type === 'before' && !pair.before) || (type === 'after' && !pair.after)
      );
      
      if (targetIndex === -1) {
        targetIndex = newBeforeAfter.length;
        newBeforeAfter.push({ before: "", after: "", description: "" });
      }
      
      newBeforeAfter[targetIndex][type] = result.file_url;
      
      setFormData({
        ...formData,
        before_after_images: newBeforeAfter
      });
    } catch (error) {
      alert('Failed to upload before/after image. Please try again.');
    }
    setUploading(false);
  };

  const handleBeforeAfterDescriptionChange = (index, value) => {
    const newBeforeAfter = [...formData.before_after_images];
    newBeforeAfter[index].description = value;
    setFormData({
      ...formData,
      before_after_images: newBeforeAfter
    });
  };

  const handleRemoveBeforeAfter = (index) => {
    setFormData({
      ...formData,
      before_after_images: formData.before_after_images.filter((_, i) => i !== index)
    });
  };

  const handleAddVideo = () => {
    if (formData.videos.length < 3) {
      setFormData({
        ...formData,
        videos: [...formData.videos, ""]
      });
    }
  };

  const handleVideoChange = (index, value) => {
    const newVideos = [...formData.videos];
    newVideos[index] = value;
    setFormData({ ...formData, videos: newVideos });
  };

  const handleRemoveVideo = (index) => {
    setFormData({
      ...formData,
      videos: formData.videos.filter((_, i) => i !== index)
    });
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

        {showSuccessMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-medium text-green-900">Media Saved Successfully!</h3>
              <p className="text-sm text-green-700">
                Your media is now visible on your public profile.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#00BCD420' }}
            >
              <ImageIcon className="w-8 h-8" style={{ color: '#00BCD4' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Media & Gallery
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Logo */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business Logo
              </label>
              {formData.logo_url ? (
                <div className="relative inline-block">
                  <img 
                    src={formData.logo_url} 
                    alt="Logo" 
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, logo_url: "" })}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Logo
                      </>
                    )}
                  </label>
                </div>
              )}
            </div>

            {/* Gallery Images */}
            <div className="border-t pt-6">
              <label className="block text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Gallery Images (Up to 3)
              </label>
              <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                Showcase your work, products, or business premises
              </p>
              {formData.images.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-3">
                  {formData.images.map((imageUrl, index) => (
                    <div key={index} className="relative">
                      <img
                        src={imageUrl}
                        alt={`Gallery ${index + 1}`}
                        className="w-32 h-32 object-cover rounded-lg"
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
              {formData.images.length < 3 && (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="images-upload"
                  />
                  <label
                    htmlFor="images-upload"
                    className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Images ({formData.images.length}/3)
                      </>
                    )}
                  </label>
                </div>
              )}
            </div>

            {/* Before & After Images */}
            <div className="border-t pt-6">
              <label className="block text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Before & After Images
              </label>
              <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                Show your transformative work with before and after comparisons
              </p>
              
              {formData.before_after_images.length > 0 && (
                <div className="space-y-6 mb-6">
                  {formData.before_after_images.map((pair, index) => (
                    <div key={index} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-start justify-between mb-4">
                        <h4 className="font-medium">Before & After Set {index + 1}</h4>
                        <button
                          type="button"
                          onClick={() => handleRemoveBeforeAfter(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Before Image</label>
                          {pair.before ? (
                            <div className="relative">
                              <img
                                src={pair.before}
                                alt="Before"
                                className="w-full h-48 object-cover rounded-lg"
                              />
                              <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
                                BEFORE
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-48 border-2 border-dashed rounded-lg flex items-center justify-center bg-white">
                              <span className="text-sm text-gray-400">No before image</span>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">After Image</label>
                          {pair.after ? (
                            <div className="relative">
                              <img
                                src={pair.after}
                                alt="After"
                                className="w-full h-48 object-cover rounded-lg"
                              />
                              <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                                AFTER
                              </div>
                            </div>
                          ) : (
                            <div className="w-full h-48 border-2 border-dashed rounded-lg flex items-center justify-center bg-white">
                              <span className="text-sm text-gray-400">No after image</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Description (Optional)</label>
                        <Input
                          value={pair.description || ""}
                          onChange={(e) => handleBeforeAfterDescriptionChange(index, e.target.value)}
                          placeholder="Describe the transformation..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="flex gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleBeforeAfterUpload(e, 'before')}
                  disabled={uploading}
                  className="hidden"
                  id="before-upload"
                />
                <label
                  htmlFor="before-upload"
                  className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Before Image
                    </>
                  )}
                </label>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleBeforeAfterUpload(e, 'after')}
                  disabled={uploading}
                  className="hidden"
                  id="after-upload"
                />
                <label
                  htmlFor="after-upload"
                  className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload After Image
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Videos */}
            <div className="border-t pt-6">
              <label className="block text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Video URLs (Up to 3, max 30 seconds each)
              </label>
              <div className="space-y-3">
                {formData.videos.map((video, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={video}
                      onChange={(e) => handleVideoChange(index, e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleRemoveVideo(index)}
                      className="text-red-600"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {formData.videos.length < 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddVideo}
                  >
                    Add Video URL
                  </Button>
                )}
              </div>
              <p className="text-xs mt-2" style={{ color: 'var(--md-text-secondary)' }}>
                Supported platforms: YouTube, Vimeo. Videos should be 30 seconds or less.
              </p>
            </div>

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: '#00BCD4', color: 'white' }}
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