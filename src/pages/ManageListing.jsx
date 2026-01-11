import React, { useState, useEffect } from "react";
import listingService from "@/services/listingService";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  Building2,
  Settings,
  Image,
  Calendar,
  DollarSign,
  Users,
  FileText,
  Loader2,
  Info,
  CheckCircle,
  MapPin,
  Mail,
  Tag,
  Briefcase,
  Share2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";

const MANAGEMENT_SECTIONS = [
  {
    id: "basic-info",
    title: "Basic Information",
    description: "Business name, contact, location, hours, payment methods",
    icon: Info,
    color: "#3F51B5",
    page: "ManageBasicInfo"
  },
  {
    id: "business-details",
    title: "Business Details",
    description: "Type-specific information and settings",
    icon: Settings,
    color: "#E91E63",
    page: "ManageBusinessDetails"
  },
  {
    id: "media",
    title: "Media & Gallery",
    description: "Logo, images, videos (up to 3, 30 sec each)",
    icon: Image,
    color: "#00BCD4",
    page: "ManageMedia"
  },
  {
    id: "locations",
    title: "Locations",
    description: "Add and manage multiple business locations",
    icon: MapPin,
    color: "#9C27B0",
    page: "ManageLocations"
  },
  {
    id: "service-area",
    title: "Service Area",
    description: "Counties and cities you service",
    icon: MapPin,
    color: "#FF5722",
    page: "ManageServiceArea"
  },
  {
    id: "hours",
    title: "Hours & Availability",
    description: "Business hours and service availability",
    icon: Calendar,
    color: "#4CAF50",
    page: "ManageHours"
  },
  {
    id: "pricing",
    title: "Services & Pricing",
    description: "Services offered, pricing, coupons",
    icon: DollarSign,
    color: "#FF9800",
    page: "ManagePricing"
  },
  {
    id: "coupons",
    title: "Coupons & Deals",
    description: "Discount coupons for customers",
    icon: Tag,
    color: "#E91E63",
    page: "ManageCoupons"
  },
  {
    id: "subscriptions",
    title: "Subscriptions",
    description: "Subscription plans for recurring customers",
    icon: DollarSign,
    color: "#00897B",
    page: "ManageSubscriptions"
  },
  {
    id: "jobs",
    title: "Job Listings",
    description: "Post job openings for your business",
    icon: Briefcase,
    color: "#3F51B5",
    page: "ManageJobs"
  },
  {
    id: "shop",
    title: "Local Shop Page",
    description: "Create your shop page for physical locations",
    icon: Building2,
    color: "#4CAF50",
    page: "ManageShop"
  },
  {
    id: "franchise",
    title: "Franchise Opportunities",
    description: "Information about franchise opportunities",
    icon: Building2,
    color: "#9C27B0",
    page: "ManageFranchise"
  },
  {
    id: "affiliate",
    title: "Affiliate Program",
    description: "Partner program for affiliates and referrals",
    icon: DollarSign,
    color: "#4CAF50",
    page: "ManageAffiliate"
  },
  {
    id: "auto-dealers",
    title: "Auto Dealers",
    description: "Manage your car lot inventory (licensed dealers only)",
    icon: Briefcase,
    color: "#FF5722",
    page: "ManageAutoDealers"
  },
  {
    id: "real-estate",
    title: "Real Estate",
    description: "List properties for sale (licensed realtors only)",
    icon: Building2,
    color: "#00BCD4",
    page: "ManageRealEstate"
  },
  {
    id: "socials",
    title: "Social Media",
    description: "Your social network profiles",
    icon: Share2,
    color: "#00BCD4",
    page: "ManageSocials"
  },
  {
    id: "team",
    title: "Team & Staff",
    description: "Team members and their roles",
    icon: Users,
    color: "#795548",
    page: "ManageTeam"
  },
  {
    id: "blog",
    title: "Blog & Content",
    description: "Write posts for your profile and local area",
    icon: FileText,
    color: "#607D8B",
    page: "ManageBlog"
  },
  {
    id: "surveys",
    title: "Surveys",
    description: "Create surveys for members to take",
    icon: Briefcase,
    color: "#00897B",
    page: "ManageSurveys"
  },
  {
    id: "gift-cards",
    title: "Gift Cards",
    description: "Sell digital and physical gift cards",
    icon: Tag,
    color: "#D32F2F",
    page: "ManageGiftCards"
  }
];

export default function ManageListing() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get('id');

  const { data: listingResponse, isLoading, error: listingError } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      return await listingService.get(listingId);
    },
    enabled: !!listingId,
    retry: 2,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  const listing = listingResponse?.data;

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Message.filter({ listing_id: listingId }, '-created_date', 5);
    },
    enabled: !!listingId,
    initialData: [],
  });

  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['leads', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Lead.filter({ listing_id: listingId }, '-created_date', 5);
    },
    enabled: !!listingId,
    initialData: [],
  });

  const handleSectionClick = (section) => {
    navigate(createPageUrl(`${section.page}?id=${listingId}`));
  };

  const unreadCount = messages.filter(m => !m.read).length;
  const pendingLeadsCount = leads.filter(l => l.status === 'pending').length;

  // Business types that have leads feature
  const leadsEnabledBusinessTypes = [
    "Home Services",
    "Construction & Home Improvement",
    "Real Estate & Property Management",
    "Marketing & Advertising",
    "Consulting & Coaching",
    "Media & Photography",
    "Web Development & Design"
  ];

  const hasLeadsFeature = listing && leadsEnabledBusinessTypes.includes(listing.business_type);

  if (isLoading) {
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
        <Button onClick={() => navigate(createPageUrl("CreateListing"))}>
          <Building2 className="w-4 h-4 mr-2" />
          Create a Business Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("ProfileManagement"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Account Management
        </Button>

        <div className="mb-6">
          <div className="bg-white rounded-lg md-elevation-4 p-6">
            <div className="flex items-start gap-6">
              {listing.logo_url ? (
                <img
                  src={listing.logo_url}
                  alt={listing.company_name}
                  className="w-20 h-20 rounded-lg object-cover md-elevation-2"
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-lg flex items-center justify-center md-elevation-2"
                  style={{ backgroundColor: 'var(--md-primary-light)' }}
                >
                  <Building2 className="w-10 h-10" style={{ color: 'var(--md-primary)' }} />
                </div>
              )}

              <div className="flex-1">
                <h1 className="text-3xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  {listing.company_name}
                </h1>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="inline-block px-4 py-1 rounded-full text-sm font-medium"
                    style={{ backgroundColor: 'var(--md-primary-light)', color: 'var(--md-primary)' }}
                  >
                    {listing.category}
                  </span>
                  {listing.business_type && (
                    <span
                      className="inline-block px-4 py-1 rounded-full text-sm font-medium"
                      style={{ backgroundColor: '#FF980020', color: '#FF9800' }}
                    >
                      {listing.business_type}
                    </span>
                  )}
                  {listing.verified && (
                    <div
                      className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium"
                      style={{ backgroundColor: '#4CAF5020', color: '#4CAF50' }}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => navigate(createPageUrl(`MyCustomers?id=${listingId}`))}
                  className="md-ripple"
                  style={{ backgroundColor: '#3F51B5', color: 'white' }}
                >
                  <Users className="w-4 h-4 mr-2" />
                  My Customers
                </Button>

                {hasLeadsFeature && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="md-ripple relative"
                      >
                        <Briefcase className="w-4 h-4 mr-2" />
                        Leads
                        {pendingLeadsCount > 0 && (
                          <span
                            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: '#4CAF50' }}
                          >
                            {pendingLeadsCount}
                          </span>
                        )}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 md-elevation-8 max-h-96 overflow-y-auto">
                      {leadsLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--md-primary)' }} />
                        </div>
                      ) : leads.length > 0 ? (
                        <>
                          {leads.map((lead) => (
                            <DropdownMenuItem
                              key={lead.id}
                              className="cursor-pointer py-3 flex-col items-start"
                              onClick={() => navigate(createPageUrl(`ManageLeads?id=${listingId}`))}
                            >
                              <div className="flex items-center gap-2 mb-1 w-full">
                                {lead.status === 'pending' && (
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: '#4CAF50' }}
                                  />
                                )}
                                <span className="font-medium flex-1">{lead.customer_name}</span>
                                <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                  {format(new Date(lead.created_date), 'MMM d')}
                                </span>
                              </div>
                              <p className="text-sm line-clamp-1" style={{ color: 'var(--md-text-secondary)' }}>
                                {lead.service_type}
                              </p>
                              <span className={`text-xs px-2 py-0.5 rounded-full mt-1 ${
                                lead.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                lead.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                              </span>
                            </DropdownMenuItem>
                          ))}
                          <div className="border-t">
                            <DropdownMenuItem
                              className="cursor-pointer py-3 justify-center font-medium"
                              onClick={() => navigate(createPageUrl(`ManageLeads?id=${listingId}`))}
                              style={{ color: 'var(--md-primary)' }}
                            >
                              View All Leads
                            </DropdownMenuItem>
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-8 px-4">
                          <Briefcase className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--md-text-secondary)' }} />
                          <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            No leads yet
                          </p>
                        </div>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="md-ripple relative"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Messages
                      {unreadCount > 0 && (
                        <span
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: '#E91E63' }}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 md-elevation-8 max-h-96 overflow-y-auto">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--md-primary)' }} />
                      </div>
                    ) : messages.length > 0 ? (
                      <>
                        {messages.map((message) => (
                          <DropdownMenuItem
                            key={message.id}
                            className="cursor-pointer py-3 flex-col items-start"
                            onClick={() => navigate(createPageUrl(`Messages?id=${listingId}`))}
                          >
                            <div className="flex items-center gap-2 mb-1 w-full">
                              {!message.read && (
                                <div
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: '#E91E63' }}
                                />
                              )}
                              <span className="font-medium flex-1">{message.sender_name}</span>
                              <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                {format(new Date(message.created_date), 'MMM d')}
                              </span>
                            </div>
                            <p className="text-sm line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                              {message.message}
                            </p>
                          </DropdownMenuItem>
                        ))}
                        <div className="border-t">
                          <DropdownMenuItem
                            className="cursor-pointer py-3 justify-center font-medium"
                            onClick={() => navigate(createPageUrl(`Messages?id=${listingId}`))}
                            style={{ color: 'var(--md-primary)' }}
                          >
                            View All Messages
                          </DropdownMenuItem>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 px-4">
                        <Mail className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--md-text-secondary)' }} />
                        <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          No messages yet
                        </p>
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  variant="outline"
                  onClick={() => navigate(createPageUrl(`ManageNotesFiles?id=${listingId}`))}
                  className="md-ripple"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Notes & Files
                </Button>

                <Button
                  variant="outline"
                  onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
                  className="md-ripple"
                >
                  View Public Profile
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
            Business Profile Management
          </h2>
          <p style={{ color: 'var(--md-text-secondary)' }}>
            Manage all aspects of your business profile. Changes made here will update your public listing.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {MANAGEMENT_SECTIONS.filter(section => {
            // Filter out sections that are restricted to specific business types
            if (section.restrictedTo && !section.restrictedTo.includes(listing.business_type)) {
              return false;
            }
            return true;
          }).map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                onClick={() => handleSectionClick(section)}
                className="bg-white rounded-lg md-elevation-2 p-6 hover:md-elevation-8 md-transition cursor-pointer"
              >
                <div
                  className="w-14 h-14 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${section.color}20` }}
                >
                  <Icon className="w-7 h-7" style={{ color: section.color }} />
                </div>
                <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  {section.title}
                </h3>
                <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                  {section.description}
                </p>
                <button
                  className="text-sm font-medium flex items-center gap-2"
                  style={{ color: section.color }}
                >
                  Manage
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                Profile Completion
              </h3>
              <span className="text-2xl font-bold" style={{ color: 'var(--md-primary)' }}>
                45%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full"
                style={{ width: '45%', backgroundColor: 'var(--md-primary)' }}
              />
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--md-text-secondary)' }}>
              Complete your profile to attract more customers
            </p>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
              Profile Views
            </h3>
            <p className="text-3xl font-bold mb-1" style={{ color: 'var(--md-text-primary)' }}>
              0
            </p>
            <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
              Views in the last 30 days
            </p>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
              Customer Reviews
            </h3>
            <p className="text-3xl font-bold mb-1" style={{ color: 'var(--md-text-primary)' }}>
              0
            </p>
            <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
              Total reviews received
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}