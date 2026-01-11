import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { blogPostAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

export default function EditBlogPost() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [postId, setPostId] = useState(null);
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
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setPostId(id);
  }, []);

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', postId],
    queryFn: async () => {
      const response = await blogPostAPI.list();
      const posts = response.data || response;
      const found = posts.find(p => p.id === postId);
      if (found) {
        setFormData({
          title: found.title || "",
          content: found.content || "",
          excerpt: found.excerpt || "",
          featured_image: found.featured_image || "",
          author_company: found.author_company || "",
          author_name: found.author_name || "",
          category: found.category || "",
          tags: found.tags || [],
          published: found.published || false
        });
      }
      return found;
    },
    enabled: !!postId,
  });

  const updatePostMutation = useMutation({
    mutationFn: (data) => blogPostAPI.update(postId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-post', postId] });
      navigate(-1);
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

  const handleSubmit = (e, publish = null) => {
    e.preventDefault();
    const updateData = { ...formData };
    
    if (publish !== null) {
      updateData.published = publish;
      if (publish && !post.published) {
        updateData.published_date = new Date().toISOString();
      }
    }
    
    updatePostMutation.mutate(updateData);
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
                Edit Blog Post
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {post?.author_company}
              </p>
            </div>
          </div>

          <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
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
                disabled={updatePostMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: '#607D8B', color: 'white' }}
              >
                {updatePostMutation.isPending ? (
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
              {!formData.published && (
                <Button
                  type="button"
                  onClick={(e) => handleSubmit(e, true)}
                  disabled={updatePostMutation.isPending || uploading}
                  className="md-ripple"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  Publish Now
                </Button>
              )}
              {formData.published && (
                <Button
                  type="button"
                  onClick={(e) => handleSubmit(e, false)}
                  disabled={updatePostMutation.isPending || uploading}
                  variant="outline"
                >
                  Unpublish
                </Button>
              )}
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