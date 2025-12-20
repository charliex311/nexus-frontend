import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Loader2, Store, MapPin, Clock, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const SHOP_CATEGORIES = {
  "Daily Essentials & Shopping": [
    "Grocery Stores & Supermarkets",
    "Convenience Stores",
    "Farmers Markets",
    "Butcher Shops",
    "Fish Markets",
    "Bakeries",
    "Herb & Natural Health Shops",
    "Liquor Stores",
    "Clothing Boutiques",
    "Shoe Stores"
  ],
  "Food & Dining": [
    "Restaurants (Casual, Fine Dining)",
    "Cafés & Coffee Shops",
    "Juice Bars & Smoothie Shops",
    "Fast Food Restaurants",
    "Food Trucks",
    "Ice Cream & Dessert Shops",
    "Delis & Sandwich Shops",
    "Ethnic Food Markets (Asian, Latin, Mediterranean, etc.)"
  ],
  "Health, Beauty & Wellness": [
    "Clinics & Urgent Care Centers",
    "Dental Offices",
    "Pharmacies",
    "Spas & Massage Therapy Centers",
    "Barbershops",
    "Hair Salons",
    "Nail Salons",
    "Fitness Centers & Gyms",
    "Yoga & Pilates Studios",
    "Optical Shops (Eyewear & Exams)"
  ],
  "Home & Lifestyle": [
    "Hardware Stores",
    "Furniture Stores",
    "Appliance Shops",
    "Home Decor & Lighting Stores",
    "Dry Cleaners & Laundry Services",
    "Flower Shops",
    "Pet Stores & Grooming",
    "Auto Repair Shops",
    "Gas Stations",
    "Locksmiths"
  ],
  "Professional & Local Services": [
    "Banks & Credit Unions",
    "Printing & Copy Centers",
    "Phone & Electronics Repair Shops",
    "Shipping & Mailing Centers (UPS, FedEx, etc.)",
    "Tailors & Alteration Shops",
    "Real Estate Offices",
    "Insurance Agencies",
    "Accounting & Tax Services"
  ],
  "Transportation & Auto": [
    "Car Washes",
    "Tire Shops",
    "Auto Parts Stores",
    "Car Rental Agencies",
    "Parking Garages / Lots",
    "Bike Shops & Repair"
  ],
  "Community & Family Services": [
    "Daycare Centers",
    "Tutoring Centers",
    "Libraries",
    "Community Centers",
    "Laundromats (self-service)",
    "Post Offices"
  ],
  "Animal Care": [
    "Veterinary Clinics",
    "Pet Daycare & Boarding",
    "Animal Shelters / Adoption Centers"
  ],
  "Finance & Support": [
    "ATMs",
    "Check-Cashing Stores",
    "Money Transfer Services (e.g., Western Union)"
  ],
  "Personal Care & Grooming": [
    "Beauty Supply Stores",
    "Tattoo Parlors",
    "Skin Care Clinics (Dermatologists, Med Spas)"
  ],
  "Utilities & Tech Support": [
    "Internet & Phone Service Centers",
    "Electronics Retail Stores (e.g., Best Buy, local tech shops)",
    "Battery & Lighting Stores"
  ]
};

const CATEGORY_ICONS = {
  "Daily Essentials & Shopping": "🛒",
  "Food & Dining": "🍴",
  "Health, Beauty & Wellness": "💆",
  "Home & Lifestyle": "🏠",
  "Professional & Local Services": "💼",
  "Transportation & Auto": "🚗",
  "Community & Family Services": "👨‍👩‍👧",
  "Animal Care": "🐾",
  "Finance & Support": "🏦",
  "Personal Care & Grooming": "✂️",
  "Utilities & Tech Support": "🔋"
};

export default function LocalShops() {
  const navigate = useNavigate();
  const [selectedMainCategory, setSelectedMainCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  const { data: listings, isLoading } = useQuery({
    queryKey: ['shop-listings'],
    queryFn: async () => {
      const allListings = await base44.entities.Listing.list();
      return allListings.filter(listing => 
        listing.business_details?.shop?.has_shop === true
      );
    },
    initialData: [],
  });

  const filteredShops = selectedSubCategory
    ? listings.filter(listing => 
        listing.business_details?.shop?.sub_category === selectedSubCategory
      )
    : [];

  if (selectedSubCategory) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedSubCategory(null);
              setSelectedMainCategory(null);
            }}
            className="mb-6 md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Categories
          </Button>

          <h1 className="text-3xl font-bold mb-6" style={{ color: 'var(--md-text-primary)' }}>
            {selectedSubCategory}
          </h1>

          {filteredShops.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredShops.map((listing) => {
                const shop = listing.business_details.shop;
                return (
                  <div
                    key={listing.id}
                    onClick={() => navigate(createPageUrl(`ListingDetail?id=${listing.id}`))}
                    className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
                  >
                    {shop.images && shop.images[0] ? (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={shop.images[0]}
                          alt={listing.company_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : listing.logo_url ? (
                      <div className="h-48 bg-gray-100 flex items-center justify-center">
                        <img
                          src={listing.logo_url}
                          alt={listing.company_name}
                          className="max-h-32 max-w-32 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="h-48 bg-gray-100 flex items-center justify-center">
                        <Store className="w-16 h-16 text-gray-400" />
                      </div>
                    )}

                    <div className="p-6">
                      <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                        {listing.company_name}
                      </h3>

                      {shop.description && (
                        <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                          {shop.description}
                        </p>
                      )}

                      <div className="space-y-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {listing.address && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 flex-shrink-0" />
                            <span>{listing.address}, {listing.city}</span>
                          </div>
                        )}
                        {shop.hours && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 flex-shrink-0" />
                            <span>{shop.hours}</span>
                          </div>
                        )}
                      </div>

                      {shop.featured_products && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-xs font-medium mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                            Featured Products/Services:
                          </p>
                          <p className="text-sm line-clamp-2" style={{ color: 'var(--md-text-primary)' }}>
                            {shop.featured_products}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
              <Store className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-medium mb-2">No shops found</h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                No businesses in this category yet. Check back soon!
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (selectedMainCategory) {
    const subCategories = SHOP_CATEGORIES[selectedMainCategory];
    const shopsPerSubCategory = {};
    
    subCategories.forEach(subCat => {
      shopsPerSubCategory[subCat] = listings.filter(listing => 
        listing.business_details?.shop?.sub_category === subCat
      ).length;
    });

    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <Button
            variant="outline"
            onClick={() => setSelectedMainCategory(null)}
            className="mb-6 md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Main Categories
          </Button>

          <div className="flex items-center gap-3 mb-8">
            <span className="text-5xl">{CATEGORY_ICONS[selectedMainCategory]}</span>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              {selectedMainCategory}
            </h1>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subCategories.map((subCategory) => (
              <button
                key={subCategory}
                onClick={() => setSelectedSubCategory(subCategory)}
                className="bg-white rounded-lg md-elevation-2 p-6 hover:md-elevation-4 md-transition text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium mb-1" style={{ color: 'var(--md-text-primary)' }}>
                      {subCategory}
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      {shopsPerSubCategory[subCategory]} {shopsPerSubCategory[subCategory] === 1 ? 'shop' : 'shops'}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Store className="w-12 h-12" style={{ color: '#4CAF50' }} />
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              Local Shops
            </h1>
          </div>
          <p className="text-xl" style={{ color: 'var(--md-text-secondary)' }}>
            Discover local businesses with physical locations in your community
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#4CAF50' }} />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(SHOP_CATEGORIES).map(([mainCategory, subCategories]) => {
              const shopCount = listings.filter(listing => 
                listing.business_details?.shop?.main_category === mainCategory
              ).length;

              return (
                <button
                  key={mainCategory}
                  onClick={() => setSelectedMainCategory(mainCategory)}
                  className="bg-white rounded-lg md-elevation-2 p-8 hover:md-elevation-8 md-transition text-left"
                >
                  <div className="flex items-start gap-4">
                    <span className="text-5xl">{CATEGORY_ICONS[mainCategory]}</span>
                    <div className="flex-1">
                      <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                        {mainCategory}
                      </h3>
                      <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {shopCount} {shopCount === 1 ? 'shop' : 'shops'} • {subCategories.length} categories
                      </p>
                      <div className="flex items-center gap-2 text-sm font-medium" style={{ color: '#4CAF50' }}>
                        Browse
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}