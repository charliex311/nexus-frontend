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
  Clock,
  DollarSign,
  ArrowRight,
  Plus,
  Package
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { format, differenceInHours } from "date-fns";

export default function YardSales() {
  const navigate = useNavigate();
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

  // Fetch all yard sales (will be implemented when YardSale entity is created)
  const { data: yardSales, isLoading } = useQuery({
    queryKey: ['yard-sales'],
    queryFn: async () => {
      // Will fetch from YardSale entity
      // For now, return empty array
      return [];
    },
    initialData: [],
  });

  const filteredYardSales = yardSales.filter(sale => {
    const matchesSearch = !searchQuery || 
      sale.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.city?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Only show active sales (within 12 hours from start time)
    const now = new Date();
    const startTime = new Date(sale.start_time);
    const hoursSinceStart = differenceInHours(now, startTime);
    const isActive = hoursSinceStart >= 0 && hoursSinceStart < 12 && sale.status === 'active';
    
    return matchesSearch && isActive;
  });

  const getTimeRemaining = (startTime) => {
    const now = new Date();
    const start = new Date(startTime);
    const hoursSinceStart = differenceInHours(now, start);
    const hoursRemaining = 12 - hoursSinceStart;
    
    if (hoursRemaining <= 0) return "Ended";
    if (hoursRemaining < 1) return `${Math.floor(hoursRemaining * 60)} minutes left`;
    return `${Math.floor(hoursRemaining)} hours left`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Tag className="w-12 h-12" style={{ color: '#FF6F00' }} />
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              Active Yard Sales
            </h1>
          </div>
          <p className="text-xl mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            Shop live yard sales happening now in your community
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
                placeholder="Search yard sales by name or location..."
                className="pl-10"
              />
            </div>
            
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
              <Plus className="w-4 h-4 mr-2" />
              Create Your Yard Sale
            </Button>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg p-6 mb-8 border border-orange-200">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-orange-700 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-orange-900 mb-2">Temporary Online Storefronts</h3>
              <p className="text-sm text-orange-800">
                Each yard sale is live for exactly 12 hours. Shop quickly before items sell out! 
                Purchase online and pick up locally, or request to hold items for 2 hours.
              </p>
            </div>
          </div>
        </div>

        {/* Yard Sales List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#FF6F00' }} />
          </div>
        ) : filteredYardSales.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredYardSales.map((sale) => {
              const timeRemaining = getTimeRemaining(sale.start_time);
              const totalItems = sale.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
              const availableItems = sale.items?.filter(item => item.status !== 'sold').length || 0;
              
              return (
                <div
                  key={sale.id}
                  onClick={() => navigate(createPageUrl(`YardSaleDetail?id=${sale.id}`))}
                  className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
                >
                  {/* Sale Header with Timer */}
                  <div className="relative">
                    {sale.items?.[0]?.images?.[0] ? (
                      <div className="h-48 overflow-hidden">
                        <img 
                          src={sale.items[0].images[0]} 
                          alt={sale.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div 
                        className="h-48 flex items-center justify-center"
                        style={{ backgroundColor: '#FF6F0020' }}
                      >
                        <Tag className="w-16 h-16" style={{ color: '#FF6F00' }} />
                      </div>
                    )}
                    
                    <div 
                      className="absolute top-3 right-3 px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-2"
                      style={{ backgroundColor: 'rgba(255, 111, 0, 0.95)', color: 'white' }}
                    >
                      <Clock className="w-4 h-4" />
                      {timeRemaining}
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-medium mb-2 line-clamp-1" style={{ color: 'var(--md-text-primary)' }}>
                      {sale.name}
                    </h3>
                    
                    {sale.description && (
                      <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                        {sale.description}
                      </p>
                    )}
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="line-clamp-1">
                          {sale.city}, {sale.state}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span>Started {format(new Date(sale.start_time), 'MMM d, h:mm a')}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <Package className="w-4 h-4 flex-shrink-0" />
                        <span>{availableItems} of {totalItems} items available</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div>
                        {sale.allow_online_payment && (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800 mr-2">
                            Online Pay
                          </span>
                        )}
                        {sale.allow_hold_requests && (
                          <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                            Hold Available
                          </span>
                        )}
                      </div>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-orange-600 hover:text-orange-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(createPageUrl(`YardSaleDetail?id=${sale.id}`));
                        }}
                      >
                        Shop Now
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#FF6F0020' }}
            >
              <Tag className="w-12 h-12" style={{ color: '#FF6F00' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No Active Yard Sales Right Now
            </h3>
            <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery 
                ? "No yard sales match your search. Try different keywords."
                : "Check back later or be the first to create one!"}
            </p>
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
              <Plus className="w-4 h-4 mr-2" />
              Create Your Yard Sale
            </Button>
          </div>
        )}

        {/* How It Works Section */}
        <div className="mt-12 bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
            How Yard Sales Work
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#FF6F0020' }}
              >
                <Clock className="w-8 h-8" style={{ color: '#FF6F00' }} />
              </div>
              <h3 className="font-medium mb-2">1. Browse Active Sales</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Each yard sale is live for 12 hours. Shop before time runs out!
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#FF6F0020' }}
              >
                <DollarSign className="w-8 h-8" style={{ color: '#FF6F00' }} />
              </div>
              <h3 className="font-medium mb-2">2. Purchase or Hold</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Buy online (payment held in escrow) or request a 2-hour hold
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#FF6F0020' }}
              >
                <MapPin className="w-8 h-8" style={{ color: '#FF6F00' }} />
              </div>
              <h3 className="font-medium mb-2">3. Pick Up Locally</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Go to the sale location and pick up your items
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}