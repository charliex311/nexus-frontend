import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Heart, Loader2, Trash2, Building, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Favorites() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const response = await authService.me();
      if (response.success && response.data) {
        setUser(response.data);
      }
    };
    loadUser();
  }, []);

  const { data: favorites, isLoading } = useQuery({
    queryKey: ['favorites', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Favorite.filter({ created_by: user.email }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (favoriteId) => base44.entities.Favorite.delete(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const handleRemove = (favoriteId) => {
    removeFavoriteMutation.mutate(favoriteId);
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
      <div className="max-w-7xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("Directory"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Heart className="w-12 h-12" style={{ color: '#E91E63' }} fill="#E91E63" />
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              My Favorites
            </h1>
          </div>
          <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
            Your saved businesses and services
          </p>
        </div>

        {favorites.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => (
              <div
                key={favorite.id}
                className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-4 md-transition"
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    {favorite.logo_url ? (
                      <img 
                        src={favorite.logo_url} 
                        alt={favorite.company_name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div 
                        className="w-16 h-16 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#E91E6320' }}
                      >
                        <Building className="w-8 h-8" style={{ color: '#E91E63' }} />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium text-lg mb-1" style={{ color: 'var(--md-text-primary)' }}>
                        {favorite.company_name}
                      </h3>
                      {favorite.category && (
                        <span 
                          className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: '#E91E6320', color: '#E91E63' }}
                        >
                          {favorite.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(createPageUrl(`ListingDetail?id=${favorite.listing_id}`))}
                      className="flex-1 md-ripple"
                    >
                      View Profile
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRemove(favorite.id)}
                      disabled={removeFavoriteMutation.isPending}
                      className="md-ripple text-red-600 hover:text-red-700 hover:border-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#E91E6320' }}
            >
              <Heart className="w-12 h-12" style={{ color: '#E91E63' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No favorites yet
            </h3>
            <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              Start exploring and save your favorite businesses
            </p>
            <Button
              onClick={() => navigate(createPageUrl("Directory"))}
              className="md-ripple md-elevation-2"
              style={{ 
                backgroundColor: '#E91E63',
                color: 'white'
              }}
            >
              Browse Directory
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}