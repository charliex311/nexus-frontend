import React, { useState, useEffect } from "react";
import { authService } from "@/services/auth";
import listingService from "@/services/listingService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  Mail,
  Globe,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
  Loader2,
  Calendar,
  Tag,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";

export default function MyListings() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await authService.me();
        // authService.me() returns user data directly on success, or {success: false} on failure
        if (userData && userData.id) {
          setUser(userData);
        } else {
          window.location.href = '/Login';
        }
      } catch (error) {
        console.log("User not logged in");
        window.location.href = '/Login';
      }
    };
    loadUser();
  }, []);

  const { data: listingsResponse, isLoading } = useQuery({
    queryKey: ['my-listings', user?.email],
    queryFn: async () => {
      if (!user?.email) return { data: { data: [] } };
      return await listingService.filter({});
    },
    enabled: !!user?.email,
  });

  const listings = listingsResponse?.data?.data || [];

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return await listingService.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['my-listings']);
      toast({
        title: "Success!",
        description: "Listing deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete listing.",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      deleteMutation.mutate(id);
    }
  };

  // Filter listings
  const filteredListings = listings.filter(listing => {
    const matchesSearch = !searchQuery || 
      listing.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.city?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedType === "all" || listing.directory_type === selectedType;
    
    return matchesSearch && matchesType;
  });

  const directoryTypes = [
    { value: "all", label: "All Types" },
    { value: "business", label: "Business Directory" },
    { value: "ai", label: "AI Directory" },
    { value: "help", label: "Local Help Directory" }
  ];

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-light mb-2" style={{ color: 'var(--md-text-primary)' }}>
                My Listings
              </h1>
              <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
                Manage all your business listings in one place
              </p>
            </div>
            <Button
              onClick={() => navigate(createPageUrl("CreateListing"))}
              className="md-ripple md-elevation-2"
              style={{ 
                backgroundColor: 'var(--md-primary)',
                color: 'white'
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Listing
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 md-elevation-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Total Listings</p>
                  <p className="text-3xl font-light mt-1" style={{ color: 'var(--md-text-primary)' }}>
                    {listings.length}
                  </p>
                </div>
                <Building2 className="w-10 h-10" style={{ color: '#3F51B5', opacity: 0.3 }} />
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 md-elevation-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Verified</p>
                  <p className="text-3xl font-light mt-1" style={{ color: 'var(--md-text-primary)' }}>
                    {listings.filter(l => l.verified).length}
                  </p>
                </div>
                <CheckCircle className="w-10 h-10" style={{ color: '#4CAF50', opacity: 0.3 }} />
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-4 md-elevation-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Service Providers</p>
                  <p className="text-3xl font-light mt-1" style={{ color: 'var(--md-text-primary)' }}>
                    {listings.filter(l => l.is_service_provider).length}
                  </p>
                </div>
                <Tag className="w-10 h-10" style={{ color: '#E91E63', opacity: 0.3 }} />
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg p-4 md-elevation-2 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, category, or city..."
                  className="pl-10"
                />
              </div>
              
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-4 py-2 rounded-lg border bg-white text-sm min-w-[200px]"
                style={{ color: 'var(--md-text-primary)' }}
              >
                {directoryTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center md-elevation-2">
            <Building2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)', opacity: 0.5 }} />
            <h3 className="text-2xl font-light mb-2" style={{ color: 'var(--md-text-primary)' }}>
              {searchQuery || selectedType !== "all" ? "No listings found" : "No listings yet"}
            </h3>
            <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery || selectedType !== "all" 
                ? "Try adjusting your search or filters"
                : "Create your first business listing to get started"
              }
            </p>
            {!searchQuery && selectedType === "all" && (
              <Button
                onClick={() => navigate(createPageUrl("CreateListing"))}
                className="md-ripple md-elevation-2"
                style={{ 
                  backgroundColor: 'var(--md-primary)',
                  color: 'white'
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Listing
              </Button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => {
              const directoryColors = {
                business: "#3F51B5",
                ai: "#E91E63",
                help: "#00BCD4"
              };
              const color = directoryColors[listing.directory_type] || "#3F51B5";

              return (
                <div 
                  key={listing.id}
                  className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition"
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      {listing.logo_url ? (
                        <img 
                          src={listing.logo_url} 
                          alt={listing.company_name}
                          className="w-16 h-16 rounded-lg object-cover md-elevation-1"
                        />
                      ) : (
                        <div 
                          className="w-16 h-16 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${color}20` }}
                        >
                          <Building2 className="w-8 h-8" style={{ color }} />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="text-lg font-medium truncate" style={{ color: 'var(--md-text-primary)' }}>
                            {listing.company_name}
                          </h3>
                          {listing.verified && (
                            <CheckCircle className="w-5 h-5 flex-shrink-0" style={{ color: '#4CAF50' }} />
                          )}
                        </div>
                        
                        <div 
                          className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: `${color}15`, color }}
                        >
                          {listing.category}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      {listing.city && listing.state && (
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{listing.city}, {listing.state}</span>
                        </div>
                      )}
                      
                      {listing.phone && (
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          <Phone className="w-4 h-4 flex-shrink-0" />
                          <span>{listing.phone}</span>
                        </div>
                      )}
                      
                      {listing.created_at && (
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          <Calendar className="w-4 h-4 flex-shrink-0" />
                          <span>Created {format(new Date(listing.created_at), 'MMM d, yyyy')}</span>
                        </div>
                      )}
                    </div>
                    
                    {listing.is_service_provider && (
                      <div className="mb-4 px-3 py-2 rounded-lg" style={{ backgroundColor: '#E91E631A' }}>
                        <p className="text-xs font-medium" style={{ color: '#E91E63' }}>
                          Service Provider Network Member
                        </p>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={() => navigate(createPageUrl(`ListingDetail?id=${listing.id}`))}
                        variant="outline"
                        className="flex-1 md-ripple"
                        size="sm"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                      
                      <Button
                        onClick={() => navigate(createPageUrl(`ManageListing?id=${listing.id}`))}
                        className="flex-1 md-ripple"
                        size="sm"
                        style={{ backgroundColor: color, color: 'white' }}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Manage
                      </Button>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="md-ripple"
                          >
                            •••
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="md-elevation-8">
                          <DropdownMenuItem 
                            className="cursor-pointer"
                            onClick={() => window.open(createPageUrl(`ListingDetail?id=${listing.id}`), '_blank')}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Open in New Tab
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="cursor-pointer text-red-600"
                            onClick={() => handleDelete(listing.id, listing.company_name)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Listing
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
