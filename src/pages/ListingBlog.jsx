import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Calendar, User, Tag, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function ListingBlog() {
  const navigate = useNavigate();
  const [listingId, setListingId] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const { data: blogPosts, isLoading: postsLoading } = useQuery({
    queryKey: ['listing-blog-posts', listing?.company_name],
    queryFn: async () => {
      if (!listing?.company_name) return [];
      return await base44.entities.BlogPost.filter({
        author_company: listing.company_name,
        published: true
      }, '-published_date');
    },
    enabled: !!listing?.company_name,
    initialData: [],
  });

  const handlePostClick = (postId) => {
    navigate(createPageUrl(`BlogPost?id=${postId}`));
  };

  if (listingLoading || postsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Business not found
        </h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Profile
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            {listing.logo_url ? (
              <img
                src={listing.logo_url}
                alt={listing.company_name}
                className="w-16 h-16 rounded-lg object-cover md-elevation-2"
              />
            ) : (
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#FF980020' }}
              >
                <Newspaper className="w-8 h-8" style={{ color: '#FF9800' }} />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                {listing.company_name} Blog
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {blogPosts.length} {blogPosts.length === 1 ? 'post' : 'posts'} published
              </p>
            </div>
          </div>
        </div>

        {blogPosts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => handlePostClick(post.id)}
                className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
              >
                {post.featured_image && (
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={post.featured_image} 
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className="p-6">
                  {post.category && (
                    <span 
                      className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3"
                      style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
                    >
                      {post.category}
                    </span>
                  )}
                  
                  <h3 className="text-xl font-medium mb-2 line-clamp-2" style={{ color: 'var(--md-text-primary)' }}>
                    {post.title}
                  </h3>
                  
                  {post.excerpt && (
                    <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--md-text-secondary)' }}>
                      {post.excerpt}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {post.author_name && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{post.author_name}</span>
                      </div>
                    )}
                    {post.published_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{format(new Date(post.published_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </div>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {post.tags.slice(0, 3).map((tag, index) => (
                        <span 
                          key={index}
                          className="flex items-center gap-1 px-2 py-1 rounded text-xs"
                          style={{ backgroundColor: '#3F51B515', color: '#3F51B5' }}
                        >
                          <Tag className="w-3 h-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#FF980020' }}
            >
              <Newspaper className="w-12 h-12" style={{ color: '#FF9800' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No Blog Posts Yet
            </h3>
            <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
              This business hasn't published any blog posts yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}