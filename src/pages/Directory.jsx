import React, { useState, useEffect } from "react";
import listingService from "@/services/listingService";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Newspaper, Calendar, User, ArrowRight, Heart, Tag, Briefcase, Search, Building2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

import DirectoryTabs from "../components/directory/DirectoryTabs";
import CategorySidebar from "../components/directory/CategorySidebar";
import SearchBar from "../components/directory/SearchBar";
import ListingCard from "../components/directory/ListingCard";
import LocationFilters from "../components/directory/LocationFilters";

const DIRECTORY_COLORS = {
  business: "#3F51B5",
  ai: "#E91E63",
  help: "#00BCD4",
  local: "#FF9800"
};

export default function Directory() {
  const navigate = useNavigate();
  const [selectedDirectory, setSelectedDirectory] = useState("business");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [country, setCountry] = useState("USA");
  const [state, setState] = useState("all");
  const [city, setCity] = useState("all");
  const [userLocation, setUserLocation] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.log("Location access denied or unavailable");
        }
      );
    }
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await authService.me();
        if (userData.success && userData.data) {
          setUser(userData.data);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    loadUser();
  }, []);

  // Fetch listings using real API
  const { data: listingsResponse, isLoading, error: listingsError } = useQuery({
    queryKey: ['listings', selectedDirectory, selectedCategory, state, city, searchQuery],
    queryFn: async () => {
      const query = { directory_type: selectedDirectory };
      
      if (selectedCategory !== 'all') query.category = selectedCategory;
      if (state !== 'all') query.state = state;
      if (city !== 'all') query.city = city;
      if (searchQuery) query.search = searchQuery;
      
      return await listingService.filter(query, { sort: '-created_at', limit: 50, page: 1 });
    },
    enabled: selectedDirectory !== 'local',
    retry: 2,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const listings = listingsResponse?.data || [];

  // Fetch blog posts for The Local directory
  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['blog-posts', selectedCategory, searchQuery],
    queryFn: async () => {
      // TODO: Replace with real blogPostAPI when available
      return { data: [] }; // Return empty for now
    },
    enabled: selectedDirectory === 'local',
  });

  const posts = postsData?.data || [];

  // Listings are already filtered by the API, no need for client-side filtering
  const filteredListings = listings;

  const handleDirectoryChange = (directory) => {
    setSelectedDirectory(directory);
    setSelectedCategory("all"); // Reset category when changing directory
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const directoryColor = DIRECTORY_COLORS[selectedDirectory];

  // Render The Local content
  if (selectedDirectory === 'local') {
    const categories = ["All", "Business Tips", "Community News", "Success Stories", "Industry Insights"];
    
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="text-center mb-6">
          <p className="text-lg md:text-xl font-light" style={{ color: 'var(--md-text-secondary)' }}>
            Connecting your community to trusted services, innovative solutions, and vital resources
          </p>
        </div>

        <DirectoryTabs 
          selectedDirectory={selectedDirectory}
          onDirectoryChange={handleDirectoryChange}
        />

        <div className="text-center mb-8 mt-8">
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

        {postsLoading ? (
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
    );
  }

  // Render regular directory content
  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="text-center mb-6">
        <p className="text-lg md:text-xl font-light" style={{ color: 'var(--md-text-secondary)' }}>
          Connecting your community to trusted services, innovative solutions, and vital resources
        </p>
      </div>

      <DirectoryTabs 
        selectedDirectory={selectedDirectory}
        onDirectoryChange={handleDirectoryChange}
      />

      {/* Location Filters and Search Bar with Divider */}
      <div className="mb-6">
        {selectedDirectory === 'business' ? (
          <>
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-4">
              <LocationFilters
                country={country}
                state={state}
                city={city}
                onCountryChange={setCountry}
                onStateChange={setState}
                onCityChange={setCity}
              />
              
              <div className="w-full lg:w-96">
                <SearchBar 
                  value={searchQuery}
                  onChange={setSearchQuery}
                  directoryColor={directoryColor}
                />
              </div>
            </div>
            <div className="w-full h-0.5 bg-gray-400"></div>
          </>
        ) : (
          <div className="w-full">
            <SearchBar 
              value={searchQuery}
              onChange={setSearchQuery}
              directoryColor={directoryColor}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column - Quick Access + Category Sidebar */}
        <div className="w-full lg:w-80 space-y-4">
          {/* Quick Access Icons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate(createPageUrl("MyContractors"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Briefcase className="w-8 h-8" style={{ color: '#3F51B5' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                My Contractors
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Favorites"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Heart className="w-8 h-8" style={{ color: '#E91E63' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                My Favorites
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Coupons"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Tag className="w-8 h-8" style={{ color: '#FF9800' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Coupons & Deals
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Projects"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Briefcase className="w-8 h-8" style={{ color: '#4CAF50' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Projects
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Jobs"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Briefcase className="w-8 h-8" style={{ color: '#2196F3' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Jobs
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("LocalShops"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Search className="w-8 h-8" style={{ color: '#4CAF50' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Local Shops
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Classifieds"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Tag className="w-8 h-8" style={{ color: '#9C27B0' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Classifieds
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("YardSales"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Tag className="w-8 h-8" style={{ color: '#FF6F00' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Yard Sales
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("Autos"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Briefcase className="w-8 h-8" style={{ color: '#FF5722' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Autos
              </span>
            </button>

            <button
              onClick={() => navigate(createPageUrl("RealEstate"))}
              className="bg-white rounded-lg md-elevation-2 hover:md-elevation-4 md-ripple md-transition p-4 flex flex-col items-center gap-2"
            >
              <Building2 className="w-8 h-8" style={{ color: '#00BCD4' }} />
              <span className="text-sm font-medium text-center" style={{ color: 'var(--md-text-primary)' }}>
                Real Estate
              </span>
            </button>
          </div>

          {/* Category Sidebar */}
          <CategorySidebar
            selectedDirectory={selectedDirectory}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </div>

        <div className="flex-1">
          {/* Advertisement Section - Shows when category is selected */}
          {selectedCategory !== "all" && (
            <div className="bg-white rounded-lg md-elevation-2 p-6 mb-6">
              <p className="text-xs font-medium mb-3 text-center" style={{ color: 'var(--md-text-secondary)' }}>
                Advertisement
              </p>
              <div 
                className="w-full h-32 rounded-lg flex items-center justify-center text-sm font-medium"
                style={{ 
                  backgroundColor: `${directoryColor}10`,
                  color: 'var(--md-text-secondary)' 
                }}
              >
                Ad Space Available - {selectedCategory}
              </div>
            </div>
          )}

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              {selectedCategory === "all" ? "All Listings" : selectedCategory}
            </h2>
            <span 
              className="px-4 py-2 rounded-full font-medium"
              style={{ 
                backgroundColor: `${directoryColor}15`,
                color: directoryColor
              }}
            >
              {filteredListings.length} {filteredListings.length === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: directoryColor }} />
            </div>
          ) : listingsError ? (
            <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
              <div 
                className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#f4433620' }}
              >
                <AlertCircle className="w-10 h-10" style={{ color: '#f44336' }} />
              </div>
              <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Unable to load listings
              </h3>
              <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                {listingsError.message || 'Please check your connection and try again'}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 rounded-full md-ripple md-elevation-2"
                style={{ backgroundColor: directoryColor, color: 'white' }}
              >
                Try Again
              </button>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {filteredListings.map((listing) => (
                <ListingCard 
                  key={listing.id}
                  listing={listing}
                  directoryColor={directoryColor}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
              <div 
                className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: `${directoryColor}20` }}
              >
                <span className="text-4xl">🔍</span>
              </div>
              <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                No listings found
              </h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {searchQuery 
                  ? "Try adjusting your search or browse other categories"
                  : "No listings available in this category yet"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}