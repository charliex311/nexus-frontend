import React, { useState, useEffect } from "react";
import { authService } from "@/services/auth";
import { fileUploadService } from "@/services/integrations";
import { listingAPI, blogPostAPI } from "@/utils/api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, FileText, Loader2, Save, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const BLOG_CATEGORIES = [
  "Business Tips",
  "Community News",
  "Success Stories",
  "Industry Insights",
  "Product Updates",
  "Customer Stories",
  "How-To Guides",
  "Company News",
  "Events"
];

export default function CreateBlogPost() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [myListings, setMyListings] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    featured_image: "",
    author_company: "",
    author_name: "",
    category: "",
    tags: [],
    published: false
  });
  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    const loadUserAndListings = async () => {
      const userData = await authService.me();
      setUser(userData);
      setFormData(prev => ({ ...prev, author_name: userData.full_name || userData.name || "" }));
      
      const response = await listingAPI.filter({});
      const listings = response.data || response || [];
      setMyListings(listings);
      
      if (listings.length === 1) {
        setFormData(prev => ({ ...prev, author_company: listings[0].company_name }));
      }
    };
    loadUserAndListings();
  }, []);

  const createPostMutation = useMutation({
    mutationFn: (data) => blogPostAPI.create(data),
    onSuccess: (post) => {
      const urlParams = new URLSearchParams(window.location.search);
      const listingId = urlParams.get('listingId');
      if (listingId) {
        navigate(createPageUrl(`ManageBlog?id=${listingId}`));
      } else {
        navigate(createPageUrl("Directory"));
      }
    },
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setFormData({ ...formData, featured_image: result.file_url });
    } catch (error) {
      alert('Failed to upload image. Please try again.');
    }
    setUploading(false);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim()]
      });
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleSubmit = (e, publish = false) => {
    e.preventDefault();
    createPostMutation.mutate({
      ...formData,
      published: publish,
      published_date: publish ? new Date().toISOString() : null
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(-1)}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#607D8B20' }}
            >
              <FileText className="w-8 h-8" style={{ color: '#607D8B' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Create Blog Post
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Share your story and expertise
              </p>
            </div>
          </div>

          <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
            {myListings.length > 1 && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Business *
                </label>
                <select
                  value={formData.author_company}
                  onChange={(e) => setFormData({ ...formData, author_company: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                  style={{ color: 'var(--md-text-primary)' }}
                >
                  <option value="">Select a business</option>
                  {myListings.map(listing => (
                    <option key={listing.id} value={listing.company_name}>
                      {listing.company_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Post Title *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter a compelling title..."
                required
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Excerpt (Short Summary)
              </label>
              <Textarea
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                placeholder="A brief summary that appears in the post preview..."
                className="w-full h-24"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Content *
              </label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your blog post content here..."
                required
                className="w-full h-64"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Featured Image
              </label>
              {formData.featured_image ? (
                <div className="relative inline-block">
                  <img 
                    src={formData.featured_image} 
                    alt="Featured" 
                    className="w-full max-w-md h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, featured_image: "" })}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600"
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
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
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
                        Upload Image
                      </>
                    )}
                  </label>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                style={{ color: 'var(--md-text-primary)' }}
              >
                <option value="">Select a category</option>
                {BLOG_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Tags
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag..."
                  className="flex-1 px-4 py-2 rounded-lg border text-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={handleAddTag}
                  variant="outline"
                >
                  Add
                </Button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <div
                      key={index}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100"
                    >
                      <span className="text-sm">{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-red-600 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createPostMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: '#607D8B', color: 'white' }}
              >
                {createPostMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save as Draft
                  </>
                )}
              </Button>
              <Button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                disabled={createPostMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                Publish Now
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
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