import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Calendar, User, ArrowRight, Loader2, Newspaper } from "lucide-react";
import { format } from "date-fns";

export default function TheLocal() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: posts, isLoading } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: () => base44.entities.BlogPost.filter({ published: true }, '-published_date'),
    initialData: [],
  });

  const categories = ["All", "Business Tips", "Community News", "Success Stories", "Industry Insights"];

  const filteredPosts = selectedCategory === "all" 
    ? posts 
    : posts.filter(post => post.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Newspaper className="w-12 h-12" style={{ color: '#FF9800' }} />
            <h1 className="text-4xl md:text-5xl font-light" style={{ color: 'var(--md-text-primary)' }}>
              The Local
            </h1>
          </div>
          <p className="text-lg md:text-xl font-light" style={{ color: 'var(--md-text-secondary)' }}>
            Stories, insights, and news from our community businesses
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category.toLowerCase())}
              className={`px-6 py-2 rounded-full md-ripple md-transition ${
                selectedCategory === category.toLowerCase() 
                  ? "md-elevation-2" 
                  : "hover:bg-white"
              }`}
              style={{
                backgroundColor: selectedCategory === category.toLowerCase() ? '#FF9800' : 'white',
                color: selectedCategory === category.toLowerCase() ? 'white' : 'var(--md-text-primary)'
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Blog Posts Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#FF9800' }} />
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
                onClick={() => navigate(createPageUrl(`BlogPost?id=${post.id}`))}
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
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{post.author_company || post.author_name}</span>
                    </div>
                    {post.published_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{format(new Date(post.published_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2 text-sm font-medium" style={{ color: '#FF9800' }}>
                    Read More
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: '#FF980020' }}
            >
              <Newspaper className="w-10 h-10" style={{ color: '#FF9800' }} />
            </div>
            <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              No posts yet
            </h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Check back soon for stories from our community businesses
            </p>
          </div>
        )}
      </div>
    </div>
  );
}