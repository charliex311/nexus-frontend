import React, { useState, useEffect } from "react";
import { authService } from "@/services/auth";
import { fileUploadService } from "@/services/integrations";
import { listingAPI, blogPostAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, FileText, Loader2, Edit, Eye, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

export default function ManageBlog() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [listing, setListing] = useState(null);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("my-blogs");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);

  // Create Post Form State
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    featured_image: "",
    category: "",
    tags: [],
    published: false
  });
  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
    
    const loadUser = async () => {
      const userData = await authService.me();
      setUser(userData);
    };
    loadUser();
  }, []);

  const { data: listingData, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.list();
      const listings = response.data || response;
      const found = listings.find(l => l.id === listingId);
      setListing(found);
      return found;
    },
    enabled: !!listingId,
  });

  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['blog-posts', listing?.company_name],
    queryFn: async () => {
      if (!listing?.company_name) return [];
      const response = await blogPostAPI.filter({ author_company: listing.company_name }, '-created_date');
      return response.data || response;
    },
    enabled: !!listing?.company_name,
    initialData: [],
  });

  const createPostMutation = useMutation({
    mutationFn: (data) => blogPostAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-posts'] });
      setFormData({
        title: "",
        content: "",
        excerpt: "",
        featured_image: "",
        category: "",
        tags: [],
        published: false
      });
      setActiveTab("my-blogs");
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId) => blogPostAPI.delete(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-posts'] });
      setDeleteDialogOpen(false);
      setPostToDelete(null);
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
      author_company: listing.company_name,
      author_name: user?.full_name || "",
      published: publish,
      published_date: publish ? new Date().toISOString() : null
    });
  };

  const handleDeleteClick = (post) => {
    setPostToDelete(post);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (postToDelete) {
      deletePostMutation.mutate(postToDelete.id);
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
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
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
                Blog & Content
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 border-b">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab("my-blogs")}
                className={`pb-4 px-2 font-medium border-b-2 transition-colors ${
                  activeTab === "my-blogs"
                    ? "border-[#607D8B] text-[#607D8B]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                My Blogs
              </button>
              <button
                onClick={() => setActiveTab("create-post")}
                className={`pb-4 px-2 font-medium border-b-2 transition-colors ${
                  activeTab === "create-post"
                    ? "border-[#607D8B] text-[#607D8B]"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Create Post
              </button>
            </div>
          </div>

          {/* My Blogs Tab */}
          {activeTab === "my-blogs" && (
            <>
              <div className="mb-6 bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  About Blog Posts
                </h3>
                <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                  Share your expertise, company news, and insights. Your posts will appear in "The Local" section and on your business profile.
                </p>
              </div>

              {postsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#607D8B' }} />
                </div>
              ) : posts.length > 0 ? (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="border rounded-lg p-6 hover:md-elevation-2 md-transition"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                              {post.title}
                            </h3>
                            {post.published && (
                              <span 
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{ backgroundColor: '#4CAF5020', color: '#4CAF50' }}
                              >
                                Published
                              </span>
                            )}
                            {!post.published && (
                              <span 
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
                              >
                                Draft
                              </span>
                            )}
                          </div>

                          {post.excerpt && (
                            <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                              {post.excerpt}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            {post.category && (
                              <span className="inline-flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {post.category}
                              </span>
                            )}
                            <span>
                              {format(new Date(post.created_date), 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(createPageUrl(`EditBlogPost?id=${post.id}`))}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {post.published && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(createPageUrl(`BlogPost?id=${post.id}`))}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(post)}
                            className="text-red-600 hover:text-red-700 hover:border-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div 
                    className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ backgroundColor: '#607D8B20' }}
                  >
                    <FileText className="w-10 h-10" style={{ color: '#607D8B' }} />
                  </div>
                  <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    No blog posts yet
                  </h3>
                  <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                    Start sharing your story and expertise with the community
                  </p>
                  <Button
                    onClick={() => setActiveTab("create-post")}
                    className="md-ripple"
                    style={{ backgroundColor: '#607D8B', color: 'white' }}
                  >
                    Create Your First Post
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Create Post Tab */}
          {activeTab === "create-post" && (
            <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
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
                    "Save as Draft"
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
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Blog Post?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{postToDelete?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deletePostMutation.isPending}
            >
              {deletePostMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}