import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Heart, Building2, Briefcase, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MyPersonalFavorites({ embedded = false }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'contractors', 'shops', 'businesses'

  useEffect(() => {
    const loadUser = async () => {
      const response = await authService.me();
      if (response.success && response.data) {
        setUser(response.data);
      }
    };
    loadUser();
  }, []);

  const { data: myFavorites, isLoading } = useQuery({
    queryKey: ['my-account-favorites', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Favorite.filter({ created_by: user.email });
    },
    enabled: !!user?.email,
    initialData: [],
  });

  // Categorize favorites based on category or business type
  const contractors = myFavorites.filter(fav => 
    fav.category?.toLowerCase().includes('contractor') ||
    fav.category?.toLowerCase().includes('construction') ||
    fav.category?.toLowerCase().includes('home services') ||
    fav.category?.toLowerCase().includes('repair')
  );

  const shops = myFavorites.filter(fav =>
    fav.category?.toLowerCase().includes('shop') ||
    fav.category?.toLowerCase().includes('retail') ||
    fav.category?.toLowerCase().includes('store')
  );

  const businesses = myFavorites.filter(fav =>
    !contractors.includes(fav) && !shops.includes(fav)
  );

  const filteredFavorites = 
    activeTab === 'all' ? myFavorites :
    activeTab === 'contractors' ? contractors :
    activeTab === 'shops' ? shops :
    businesses;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className={embedded ? "" : "min-h-screen bg-gray-50 p-4 md:p-8"}>
      <div className={embedded ? "" : "max-w-6xl mx-auto"}>
        {!embedded && (
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl("ProfileManagement"))}
            className="mb-6 md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Account
          </Button>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="w-12 h-12" style={{ color: '#E91E63' }} />
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                My Favorites
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Contractors, shops, and businesses you've saved
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b mb-6">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-3 font-medium border-b-2 md-transition ${
                activeTab === 'all'
                  ? 'border-[#E91E63] text-[#E91E63]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              All ({myFavorites.length})
            </button>
            <button
              onClick={() => setActiveTab('contractors')}
              className={`px-6 py-3 font-medium border-b-2 md-transition flex items-center gap-2 ${
                activeTab === 'contractors'
                  ? 'border-[#E91E63] text-[#E91E63]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Contractors ({contractors.length})
            </button>
            <button
              onClick={() => setActiveTab('shops')}
              className={`px-6 py-3 font-medium border-b-2 md-transition flex items-center gap-2 ${
                activeTab === 'shops'
                  ? 'border-[#E91E63] text-[#E91E63]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Store className="w-4 h-4" />
              Shops ({shops.length})
            </button>
            <button
              onClick={() => setActiveTab('businesses')}
              className={`px-6 py-3 font-medium border-b-2 md-transition flex items-center gap-2 ${
                activeTab === 'businesses'
                  ? 'border-[#E91E63] text-[#E91E63]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Businesses ({businesses.length})
            </button>
          </div>

          {/* Content */}
          {filteredFavorites.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFavorites.map((favorite) => (
                <div
                  key={favorite.id}
                  onClick={() => navigate(createPageUrl(`ListingDetail?id=${favorite.listing_id}`))}
                  className="bg-gray-50 rounded-lg p-6 hover:md-elevation-2 md-transition cursor-pointer"
                >
                  {favorite.logo_url ? (
                    <img
                      src={favorite.logo_url}
                      alt={favorite.company_name}
                      className="w-16 h-16 rounded-lg object-cover mb-4"
                    />
                  ) : (
                    <div 
                      className="w-16 h-16 rounded-lg flex items-center justify-center mb-4"
                      style={{ backgroundColor: '#E91E6320' }}
                    >
                      <Building2 className="w-8 h-8" style={{ color: '#E91E63' }} />
                    </div>
                  )}
                  <h3 className="text-lg font-medium mb-2">{favorite.company_name}</h3>
                  {favorite.category && (
                    <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      {favorite.category}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
              <h3 className="text-xl font-medium mb-2">
                No {activeTab === 'all' ? 'favorites' : activeTab} yet
              </h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Start saving your favorite {activeTab === 'all' ? 'businesses' : activeTab}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}