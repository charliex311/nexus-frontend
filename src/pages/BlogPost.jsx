import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Calendar, User, Tag, Loader2, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function BlogPost() {
  const navigate = useNavigate();
  const [postId, setPostId] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setPostId(id);
  }, []);

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', postId],
    queryFn: async () => {
      const posts = await base44.entities.BlogPost.list();
      return posts.find(p => p.id === postId);
    },
    enabled: !!postId,
  });

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing-by-company', post?.author_company],
    queryFn: async () => {
      if (!post?.author_company) return null;
      const listings = await base44.entities.Listing.filter({ company_name: post.author_company });
      return listings[0] || null;
    },
    enabled: !!post?.author_company,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Post not found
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
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("Directory"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to The Local
        </Button>

        <article className="bg-white rounded-lg md-elevation-4 overflow-hidden">
          {/* Featured Image */}
          {post.featured_image && (
            <div className="w-full h-96 overflow-hidden">
              <img 
                src={post.featured_image} 
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div className="p-8 md:p-12">
            {/* Category Badge */}
            {post.category && (
              <span 
                className="inline-block px-4 py-2 rounded-full text-sm font-medium mb-4"
                style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
              >
                {post.category}
              </span>
            )}

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              {post.title}
            </h1>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b">
              <div className="flex items-center gap-2" style={{ color: 'var(--md-text-secondary)' }}>
                <Building className="w-5 h-5" />
                <span className="font-medium">{post.author_company}</span>
              </div>

              {post.author_name && (
                <div className="flex items-center gap-2" style={{ color: 'var(--md-text-secondary)' }}>
                  <User className="w-5 h-5" />
                  <span>By {post.author_name}</span>
                </div>
              )}

              {post.published_date && (
                <div className="flex items-center gap-2" style={{ color: 'var(--md-text-secondary)' }}>
                  <Calendar className="w-5 h-5" />
                  <span>{format(new Date(post.published_date), 'MMMM d, yyyy')}</span>
                </div>
              )}
            </div>

            {/* Excerpt */}
            {post.excerpt && (
              <div className="mb-8">
                <p className="text-xl leading-relaxed" style={{ color: 'var(--md-text-secondary)' }}>
                  {post.excerpt}
                </p>
              </div>
            )}

            {/* Content */}
            <div className="prose max-w-none mb-8">
              <div 
                className="text-lg leading-relaxed whitespace-pre-wrap"
                style={{ color: 'var(--md-text-primary)' }}
              >
                {post.content}
              </div>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mb-8 pb-8 border-b">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                  <span className="font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                    Tags
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full text-sm"
                      style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Author Company Card */}
            {listing && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                  About {post.author_company}
                </h3>
                
                <div className="flex items-start gap-4 mb-4">
                  {listing.logo_url ? (
                    <img 
                      src={listing.logo_url} 
                      alt={listing.company_name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div 
                      className="w-16 h-16 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: '#FF980020' }}
                    >
                      <Building className="w-8 h-8" style={{ color: '#FF9800' }} />
                    </div>
                  )}
                  
                  <div className="flex-1">
                    <h4 className="text-lg font-medium mb-1" style={{ color: 'var(--md-text-primary)' }}>
                      {listing.company_name}
                    </h4>
                    <span 
                      className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
                    >
                      {listing.category}
                    </span>
                  </div>
                </div>

                {listing.description && (
                  <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--md-text-secondary)' }}>
                    {listing.description}
                  </p>
                )}

                <Button
                  onClick={() => navigate(createPageUrl(`ListingDetail?id=${listing.id}`))}
                  className="md-ripple"
                  style={{ backgroundColor: '#FF9800', color: 'white' }}
                >
                  View Business Profile
                </Button>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}