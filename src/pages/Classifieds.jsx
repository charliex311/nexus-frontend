import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Loader2, 
  Tag, 
  Search, 
  MapPin,
  Calendar,
  User,
  DollarSign,
  Eye,
  ArrowRight,
  Plus,
  Edit,
  ChevronDown
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

const CLASSIFIEDS_CATEGORIES = [
  { id: "all", name: "All Categories", icon: "🏷️", color: "#9C27B0" },
  { id: "for-sale", name: "For Sale", icon: "💰", color: "#4CAF50" },
  { id: "vehicles", name: "Vehicles", icon: "🚗", color: "#2196F3" },
  { id: "real-estate", name: "Real Estate", icon: "🏠", color: "#FF5722" },
  { id: "jobs", name: "Jobs", icon: "💼", color: "#3F51B5" },
  { id: "services", name: "Services", icon: "🛠️", color: "#FF9800" },
  { id: "community", name: "Community", icon: "👥", color: "#00BCD4" },
  { id: "pets", name: "Pets", icon: "🐾", color: "#795548" },
  { id: "free-stuff", name: "Free Stuff", icon: "🎁", color: "#4CAF50" },
  { id: "housing", name: "Housing", icon: "🏘️", color: "#9C27B0" }
];

export default function Classifieds() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    loadUser();
  }, []);

  // For now, we'll show empty state
  // In future implementation, we'll fetch from Classified entity
  const classifieds = [];
  const isLoading = false;

  // Fetch user's classifieds
  const { data: myClassifieds } = useQuery({
    queryKey: ['my-classifieds', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return []; // Will be populated when Classified entity is created
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const filteredClassifieds = classifieds.filter(classified => {
    const matchesCategory = selectedCategory === "all" || classified.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      classified.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      classified.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const selectedCategoryData = CLASSIFIEDS_CATEGORIES.find(cat => cat.id === selectedCategory) || CLASSIFIEDS_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Tag className="w-12 h-12" style={{ color: '#9C27B0' }} />
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              Classifieds
            </h1>
          </div>
          <p className="text-xl mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            Buy, sell, and trade with your local community
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg md-elevation-4 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search classifieds..."
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (!user) {
                    window.location.href = '/Login';
                    return;
                  }
                  navigate(createPageUrl("CreateYardSale"));
                }}
                className="md-ripple"
                style={{ backgroundColor: '#FF6F00', color: 'white' }}
              >
                <Tag className="w-4 h-4 mr-2" />
                Create a Yard Sale
              </Button>

              <Button
                onClick={() => {
                  if (!user) {
                    window.location.href = '/Login';
                    return;
                  }
                  navigate(createPageUrl("CreateClassified"));
                }}
                className="md-ripple"
                style={{ backgroundColor: '#9C27B0', color: 'white' }}
              >
                <Tag className="w-4 h-4 mr-2" />
                Post Classified
              </Button>

              {user && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="md-ripple"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      My Classifieds
                      <ChevronDown className="w-4 h-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 md-elevation-8 max-h-96 overflow-y-auto">
                    <div className="px-3 py-2 text-sm font-medium border-b">My Classifieds</div>
                    
                    <DropdownMenuItem
                      onClick={() => navigate(createPageUrl("CreateClassified"))}
                      className="cursor-pointer py-3"
                    >
                      <Plus className="w-4 h-4 mr-3" />
                      <span className="font-medium">Create New Classified</span>
                    </DropdownMenuItem>

                    {myClassifieds.length > 0 ? (
                      <>
                        <DropdownMenuSeparator />
                        <div className="px-3 py-2 text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                          Your Listings
                        </div>
                        {myClassifieds.map((classified) => (
                          <DropdownMenuItem
                            key={classified.id}
                            onClick={() => navigate(createPageUrl(`ManageClassified?id=${classified.id}`))}
                            className="cursor-pointer py-3 flex-col items-start"
                          >
                            <div className="flex items-center gap-2 w-full mb-1">
                              <span className="font-medium flex-1 truncate">{classified.title}</span>
                              {classified.price && (
                                <span className="text-sm font-bold" style={{ color: '#4CAF50' }}>
                                  ${classified.price}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                classified.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {classified.status === 'active' ? 'Active' : 'Inactive'}
                              </span>
                              <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                {format(new Date(classified.created_date), 'MMM d')}
                              </span>
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </>
                    ) : (
                      <div className="text-center py-8 px-4">
                        <Tag className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--md-text-secondary)' }} />
                        <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          No classifieds yet
                        </p>
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Column - Categories */}
          <div className="w-full lg:w-80">
            <div className="bg-white rounded-lg md-elevation-4 p-6">
              <h3 className="font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Categories
              </h3>
              <div className="space-y-2">
                {CLASSIFIEDS_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg md-ripple md-transition flex items-center gap-3 ${
                      selectedCategory === category.id 
                        ? 'md-elevation-2' 
                        : 'hover:bg-gray-50'
                    }`}
                    style={{
                      backgroundColor: selectedCategory === category.id ? `${category.color}15` : 'transparent',
                      color: selectedCategory === category.id ? category.color : 'var(--md-text-primary)'
                    }}
                  >
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Listings */}
          <div className="flex-1">
            <div className="mb-6">
              <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                {selectedCategoryData.name}
              </h2>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {filteredClassifieds.length} {filteredClassifieds.length === 1 ? 'listing' : 'listings'}
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#9C27B0' }} />
              </div>
            ) : filteredClassifieds.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredClassifieds.map((classified) => (
                  <div
                    key={classified.id}
                    onClick={() => navigate(createPageUrl(`ClassifiedDetail?id=${classified.id}`))}
                    className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
                  >
                    {classified.images && classified.images[0] && (
                      <div className="h-48 overflow-hidden">
                        <img 
                          src={classified.images[0]} 
                          alt={classified.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span 
                          className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                          style={{ 
                            backgroundColor: `${selectedCategoryData.color}20`, 
                            color: selectedCategoryData.color 
                          }}
                        >
                          {CLASSIFIEDS_CATEGORIES.find(c => c.id === classified.category)?.name}
                        </span>
                        {classified.price && (
                          <span className="text-lg font-bold" style={{ color: '#4CAF50' }}>
                            ${classified.price}
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-medium mb-2 line-clamp-2" style={{ color: 'var(--md-text-primary)' }}>
                        {classified.title}
                      </h3>
                      
                      {classified.description && (
                        <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--md-text-secondary)' }}>
                          {classified.description}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {classified.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{classified.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{format(new Date(classified.created_date), 'MMM d')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
                <div 
                  className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
                  style={{ backgroundColor: '#9C27B020' }}
                >
                  <span className="text-5xl">{selectedCategoryData.icon}</span>
                </div>
                <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                  No Classifieds Yet
                </h3>
                <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                  {searchQuery 
                    ? "No listings match your search. Try different keywords."
                    : `Be the first to post a classified in ${selectedCategoryData.name}`}
                </p>
                <Button
                  onClick={() => {
                    if (!user) {
                      window.location.href = '/Login';
                      return;
                    }
                    navigate(createPageUrl("CreateClassified"));
                  }}
                  className="md-ripple"
                  style={{ backgroundColor: '#9C27B0', color: 'white' }}
                >
                  <Tag className="w-4 h-4 mr-2" />
                  Post Your First Classified
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
            How Classifieds Work
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#9C27B020' }}
              >
                <Tag className="w-8 h-8" style={{ color: '#9C27B0' }} />
              </div>
              <h3 className="font-medium mb-2">1. Post Your Listing</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Create a free classified listing with photos and details
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#9C27B020' }}
              >
                <Eye className="w-8 h-8" style={{ color: '#9C27B0' }} />
              </div>
              <h3 className="font-medium mb-2">2. Get Responses</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Local members will see and respond to your listing
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#9C27B020' }}
              >
                <DollarSign className="w-8 h-8" style={{ color: '#9C27B0' }} />
              </div>
              <h3 className="font-medium mb-2">3. Connect & Complete</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Connect with buyers/sellers and complete the transaction
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}