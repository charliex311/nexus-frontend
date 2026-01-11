import React, { useEffect, useState } from "react";
import { authService } from "@/services/auth";
import { fileUploadService } from "@/services/integrations";
import listingService from "@/services/listingService";
import { reviewAPI, favoriteAPI, couponAPI, blogPostAPI, jobAPI, franchiseAPI, userProjectAPI, messageAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  CheckCircle,
  Building,
  Share2,
  Heart,
  ExternalLink,
  Star,
  User,
  Loader2,
  Upload,
  Briefcase,
  Plus,
  FolderPlus,
  ChevronDown,
  PhoneCall,
  Info,
  Wrench,
  Tag,
  TrendingUp,
  Newspaper,
  Users,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  CreditCard,
  Store,
  ShoppingBag,
  DollarSign // Added DollarSign icon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const DIRECTORY_COLORS = {
  business: "#3F51B5",
  ai: "#E91E63",
  help: "#00BCD4"
};

export default function ListingDetail() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showMessageForm, setShowMessageForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedTeamLocation, setSelectedTeamLocation] = useState("all");

  const [messageData, setMessageData] = useState({
    sender_name: "",
    sender_email: "",
    sender_phone: "",
    subject: "",
    message: ""
  });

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

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await authService.me();
        setUser(userData);
        setMessageData(prevData => ({
          ...prevData,
          sender_name: userData.full_name || userData.name || "",
          sender_email: userData.email || ""
        }));
      } catch (error) {
        console.log("User not logged in");
      }
    };
    loadUser();
  }, []);

  const { data: listingResponse, isLoading, error: listingError } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      return await listingService.get(listingId);
    },
    enabled: !!listingId,
    retry: 2,
  });

  const listing = listingResponse?.data;

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      const response = await reviewAPI.filter({ listing_id: listingId }, '-created_date');
      return response.data || response;
    },
    enabled: !!listingId,
    initialData: [],
  });

  const { data: favorites } = useQuery({
    queryKey: ['favorites', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const response = await favoriteAPI.filter({ created_by: user.email });
      return response.data || response;
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: myProjects } = useQuery({
    queryKey: ['my-projects-for-save', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const response = await userProjectAPI.filter({
        customer_email: user.email,
        status: { $in: ['planning', 'active'] }
      }, '-created_date');
      return response.data || response;
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: coupons } = useQuery({
    queryKey: ['listing-coupons', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      const response = await couponAPI.filter({ listing_id: listingId, active: true });
      return response.data || response;
    },
    enabled: !!listingId,
    initialData: [],
  });

  const { data: blogPosts } = useQuery({
    queryKey: ['listing-blog-posts', listing?.company_name],
    queryFn: async () => {
      if (!listing?.company_name) return [];
      const response = await blogPostAPI.filter({
        author_company: listing.company_name,
        published: true
      }, '-published_date');
      return response.data || response;
    },
    enabled: !!listing?.company_name,
    initialData: [],
  });

  const { data: jobsData } = useQuery({
    queryKey: ['listing-jobs-count', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      const response = await jobAPI.filter({
        listing_id: listingId,
        active: true
      });
      return response.data || response;
    },
    enabled: !!listingId,
    initialData: [],
  });
  const hasJobs = jobsData && jobsData.length > 0;

  // Check for franchise - query the Franchise entity
  const { data: franchiseData } = useQuery({
    queryKey: ['listing-franchise-check', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      const response = await franchiseAPI.filter({
        listing_id: listingId,
        active: true
      });
      return response.data || response;
    },
    enabled: !!listingId,
    initialData: [],
  });
  const hasFranchise = franchiseData && franchiseData.length > 0;

  // Fetch gift cards for this listing
  const { data: giftCards } = useQuery({
    queryKey: ['listing-gift-cards', listingId],
    queryFn: async () => {
      if (!listingId || !listing?.business_details?.gift_cards) return [];
      return listing.business_details.gift_cards.filter(gc => gc.active) || [];
    },
    enabled: !!listingId && !!listing,
    initialData: [],
  });

  const isFavorited = favorites.some(fav => fav.listing_id === listingId);

  const { data: relatedListings, isLoading: relatedLoading } = useQuery({
    queryKey: ['related-listings', listing?.directory_type, listing?.city, listing?.state, listingId],
    queryFn: async () => {
      if (!listing) return [];

      let response = await listingAPI.filter({
        directory_type: listing.directory_type,
        category: listing.category
      });
      let allListings = response.data || response;

      allListings = allListings.filter(l => l.id !== listingId);

      if (allListings.length >= 3) {
        return allListings.slice(0, 3);
      }

      const locationResponse = await listingAPI.filter({
        directory_type: listing.directory_type
      });
      const locationListings = locationResponse.data || locationResponse;

      const filtered = locationListings
        .filter(l => l.id !== listingId)
        .filter(l => {
          if (listing.city && l.city === listing.city) return true;
          if (listing.state && l.state === listing.state) return true;
          return true;
        });

      const combined = [...allListings, ...filtered];
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());

      return unique.slice(0, 3);
    },
    enabled: !!listing,
  });

  const createReviewMutation = useMutation({
    mutationFn: (reviewData) => reviewAPI.create(reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', listingId] });
      setShowReviewForm(false);
      setRating(0);
      setReviewText("");
      setReviewerName("");
      setUploadedImages([]);
    },
  });

  const addFavoriteMutation = useMutation({
    mutationFn: (data) => favoriteAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (favoriteId) => favoriteAPI.delete(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: (data) => messageAPI.create(data),
    onSuccess: () => {
      setShowMessageForm(false);
      setMessageData({
        sender_name: user?.full_name || "",
        sender_email: user?.email || "",
        sender_phone: "",
        subject: "",
        message: ""
      });
      alert("Message sent successfully!");
    },
    onError: (error) => {
      console.error("Failed to send message:", error);
      alert("Failed to send message. Please try again.");
    },
  });

  const saveToProjectMutation = useMutation({
    mutationFn: async ({ projectId, provider }) => {
      const project = myProjects.find(p => p.id === projectId);
      const savedProviders = project.saved_providers || [];

      const alreadySaved = savedProviders.some(p => p.listing_id === provider.listing_id);
      if (alreadySaved) {
        throw new Error('This business is already saved to this project');
      }

      return await base44.entities.UserProject.update(projectId, {
        saved_providers: [...savedProviders, provider]
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-projects-for-save'] });
      alert('Business saved to project successfully!');
    },
    onError: (error) => {
      alert(error.message || 'Failed to save business to project');
    },
  });

  const handleFavoriteClick = () => {
    if (!user) {
      navigate(createPageUrl("Login"));
      return;
    }

    if (isFavorited) {
      const favorite = favorites.find(fav => fav.listing_id === listingId);
      if (favorite) {
        removeFavoriteMutation.mutate(favorite.id);
      }
    } else {
      addFavoriteMutation.mutate({
        listing_id: listingId,
        company_name: listing.company_name,
        category: listing.category,
        logo_url: listing.logo_url
      });
    }
  };

  const handleRelatedClick = (relatedId) => {
    window.scrollTo(0, 0);
    setListingId(relatedId);
    window.history.pushState({}, '', createPageUrl(`ListingDetail?id=${relatedId}`));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const remainingSlots = 3 - uploadedImages.length;
    const filesToUpload = files.slice(0, remainingSlots);

    setUploadingImages(true);
    try {
      const uploadPromises = filesToUpload.map(async (file) => {
        const result = await fileUploadService.uploadPublic(file);
        return result.file_url;
      });

      const newImageUrls = await Promise.all(uploadPromises);
      setUploadedImages([...uploadedImages, ...newImageUrls]);
    } catch (error) {
      alert('Failed to upload images. Please try again.');
    }
    setUploadingImages(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    setUploadedImages(uploadedImages.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmitReview = () => {
    if (rating === 0 || !reviewText.trim()) return;

    createReviewMutation.mutate({
      listing_id: listingId,
      rating: rating,
      review_text: reviewText,
      reviewer_name: reviewerName || "Anonymous",
      company_name: listing.company_name,
      images: uploadedImages
    });
  };

  const handleSendMessage = () => {
    if (!messageData.sender_name || !messageData.sender_email || !messageData.message) {
      alert("Please fill in all required fields (Name, Email, Message).");
      return;
    }

    sendMessageMutation.mutate({
      listing_id: listingId,
      company_name: listing.company_name,
      sender_name: messageData.sender_name,
      sender_email: messageData.sender_email,
      sender_phone: messageData.sender_phone,
      subject: messageData.subject,
      message: messageData.message,
      read: false
    });
  };

  const handleSaveToProject = (projectId) => {
    if (!listing) return;

    saveToProjectMutation.mutate({
      projectId,
      provider: {
        listing_id: listing.id,
        company_name: listing.company_name,
        category: listing.category,
        logo_url: listing.logo_url
      }
    });
  };

  const handleAddToProjectClick = () => {
    if (!user) {
      navigate(createPageUrl("Login"));
      return;
    }

    if (myProjects.length === 0) {
      const confirm = window.confirm("You don't have any active projects. Would you like to browse projects to start one?");
      if (confirm) {
        navigate(createPageUrl('Projects'));
      }
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (listingError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
          style={{ backgroundColor: '#f4433620' }}>
          <Info className="w-10 h-10" style={{ color: '#f44336' }} />
        </div>
        <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
          Unable to load listing
        </h2>
        <p className="text-center mb-6" style={{ color: 'var(--md-text-secondary)' }}>
          {listingError.message || 'This listing may not exist or there was an error loading it'}
        </p>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Listing not found
        </h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  const directoryColor = DIRECTORY_COLORS[listing.directory_type];
  const hasLeadsFeature = leadsEnabledBusinessTypes.includes(listing.business_type);
  // Fix: Check for services in business_details first, then fall back to root level
  const servicesOffered = listing.business_details?.services_offered || listing.services_offered || [];
  const hasServices = servicesOffered && servicesOffered.length > 0;
  const hasServiceAreas = (listing.service_counties && listing.service_counties.length > 0) ||
                          (listing.service_cities && listing.service_cities.length > 0) ||
                          listing.service_radius ||
                          listing.service_notes;

  // Check if social media links exist
  const hasSocialMedia = listing.social_media && (
    listing.social_media.facebook ||
    listing.social_media.instagram ||
    listing.social_media.twitter ||
    listing.social_media.linkedin ||
    listing.social_media.youtube ||
    listing.social_media.tiktok ||
    listing.social_media.pinterest ||
    listing.social_media.yelp
  );

  // Check for gift cards
  const hasGiftCards = listing.business_details?.gift_cards && listing.business_details.gift_cards.some(gc => gc.active);

  // Check for local shop products
  const shopProducts = listing.business_details?.shop?.products || [];
  const hasShopProducts = shopProducts.length > 0;

  // Check for affiliate program
  const affiliateProgram = listing.business_details?.affiliate_program;
  const hasAffiliateProgram = affiliateProgram?.has_affiliate_program && affiliateProgram?.signup_url;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.company_name,
        text: listing.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  const handleRequestService = () => {
    navigate(createPageUrl(`RequestService?id=${listingId}`));
  };

  // Get all locations for team filter
  const allTeamLocations = listing ? [
    {
      id: 'all',
      name: 'All Locations'
    },
    {
      id: 'main',
      name: 'Main Location'
    },
    ...(listing.additional_locations || []).map((loc, index) => ({
      id: `location-${index}`,
      name: loc.city && loc.state ? `${loc.city}, ${loc.state}` : `Location ${index + 2}`
    }))
  ] : [];

  // Filter team members by selected location
  const filteredTeamMembers = listing?.team_members?.filter(member => {
    if (selectedTeamLocation === 'all') return true;
    if (!member.location_id || member.location_id === 'main') return selectedTeamLocation === 'main';
    return member.location_id === selectedTeamLocation;
  }) || [];

  // Helper function to get location name from location_id
  const getTeamMemberLocationName = (locationId) => {
    if (!locationId || locationId === 'main') return 'Main Location';
    
    // Extract index from location-X format
    const match = locationId.match(/^location-(\d+)$/);
    if (match && listing.additional_locations) {
      const index = parseInt(match[1]);
      const location = listing.additional_locations[index];
      if (location) {
        return location.city && location.state 
          ? `${location.city}, ${location.state}` 
          : `Location ${index + 2}`;
      }
    }
    
    return 'Unknown Location';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("Directory"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>

        {/* Header Section */}
        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden mb-8">
          <div
            className="p-8"
            style={{ backgroundColor: `${directoryColor}10` }}
          >
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {listing.logo_url ? (
                <img
                  src={listing.logo_url}
                  alt={listing.company_name}
                  className="w-24 h-24 rounded-lg object-cover md-elevation-2"
                />
              ) : (
                <div
                  className="w-24 h-24 rounded-lg flex items-center justify-center md-elevation-2"
                  style={{ backgroundColor: `${directoryColor}30` }}
                >
                  <Building className="w-12 h-12" style={{ color: directoryColor }} />
                </div>
              )}

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                    {listing.company_name}
                  </h1>
                  {listing.verified && (
                    <div
                      className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium"
                      style={{ backgroundColor: `${directoryColor}30`, color: directoryColor }}
                    >
                      <CheckCircle className="w-4 h-4" />
                      Verified
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <div
                    className="inline-block px-4 py-2 rounded-full text-sm font-medium"
                    style={{ backgroundColor: `${directoryColor}20`, color: directoryColor }}
                  >
                    {listing.category}
                  </div>

                  {reviews.length > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4"
                            fill={i < Math.round(averageRating) ? "#FFA500" : "none"}
                            stroke={i < Math.round(averageRating) ? "#FFA500" : "#D1D5DB"}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-medium" style={{ color: 'var(--md-text-primary)' }}>
                        {averageRating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                      </span>
                    </div>
                  )}
                </div>

                {listing.service_area && (
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block px-3 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: 'white', color: directoryColor }}
                    >
                      {listing.service_area.charAt(0).toUpperCase() + listing.service_area.slice(1)} Service
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleShare}
                  className="md-ripple md-elevation-1"
                  title="Share Listing"
                >
                  <Share2 className="w-5 h-5" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleFavoriteClick}
                  className="md-ripple md-elevation-1"
                  title="Add to Favorites"
                >
                  <Heart
                    className="w-5 h-5"
                    style={{ color: '#E91E63' }}
                    fill={isFavorited ? '#E91E63' : 'none'}
                  />
                </Button>

                {user && myProjects?.length > 0 ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="md-ripple md-elevation-1"
                        title="Add to Project"
                      >
                        <FolderPlus className="w-5 h-5" style={{ color: '#4CAF50' }} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-64 md-elevation-8 max-h-96 overflow-y-auto">
                      <div className="px-3 py-2 text-sm font-medium border-b" style={{ color: 'var(--md-text-primary)' }}>
                        Add to Project
                      </div>
                      {myProjects.map((project) => (
                        <DropdownMenuItem
                          key={project.id}
                          onClick={() => handleSaveToProject(project.id)}
                          className="cursor-pointer py-3"
                          disabled={saveToProjectMutation.isPending}
                        >
                          <div className="flex items-center gap-3 w-full">
                            <span className="text-2xl">{project.project_icon || '📋'}</span>
                            <div className="flex-1">
                              <div className="font-medium" style={{ color: 'var(--md-text-primary)' }}>{project.project_title}</div>
                              <div className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                {project.saved_providers?.length || 0} saved providers
                              </div>
                            </div>
                          </div>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => navigate(createPageUrl('Projects'))}
                        className="cursor-pointer py-3"
                      >
                        <Plus className="w-4 h-4 mr-3" />
                        <span style={{ color: 'var(--md-text-primary)' }}>Start New Project</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleAddToProjectClick}
                    className="md-ripple md-elevation-1"
                    title="Add to Project"
                  >
                    <FolderPlus className="w-5 h-5" style={{ color: '#4CAF50' }} />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                {/* Social Media Icons - Above About Section */}
                {hasSocialMedia && (
                  <div className="flex flex-wrap items-center gap-3 pb-4 border-b">
                    <span className="text-sm font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                      Follow Us:
                    </span>
                    <div className="flex items-center gap-2">
                      {listing.social_media.facebook && (
                        <a
                          href={listing.social_media.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#1877F2' }}
                          title="Facebook"
                        >
                          <Facebook className="w-5 h-5 text-white" fill="white" />
                        </a>
                      )}
                      {listing.social_media.instagram && (
                        <a
                          href={listing.social_media.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#E4405F' }}
                          title="Instagram"
                        >
                          <Instagram className="w-5 h-5 text-white" />
                        </a>
                      )}
                      {listing.social_media.twitter && (
                        <a
                          href={listing.social_media.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#1DA1F2' }}
                          title="Twitter"
                        >
                          <Twitter className="w-5 h-5 text-white" fill="white" />
                        </a>
                      )}
                      {listing.social_media.linkedin && (
                        <a
                          href={listing.social_media.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#0A66C2' }}
                          title="LinkedIn"
                        >
                          <Linkedin className="w-5 h-5 text-white" fill="white" />
                        </a>
                      )}
                      {listing.social_media.youtube && (
                        <a
                          href={listing.social_media.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#FF0000' }}
                          title="YouTube"
                        >
                          <Youtube className="w-5 h-5 text-white" fill="white" />
                        </a>
                      )}
                      {listing.social_media.tiktok && (
                        <a
                          href={listing.social_media.tiktok}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition bg-black"
                          title="TikTok"
                        >
                          <span className="text-white font-bold text-sm">TT</span>
                        </a>
                      )}
                      {listing.social_media.pinterest && (
                        <a
                          href={listing.social_media.pinterest}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#E60023' }}
                          title="Pinterest"
                        >
                          <span className="text-white font-bold text-sm">P</span>
                        </a>
                      )}
                      {listing.social_media.yelp && (
                        <a
                          href={listing.social_media.yelp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 md-transition"
                          style={{ backgroundColor: '#D32323' }}
                          title="Yelp"
                        >
                          <span className="text-white font-bold text-sm">Y!</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {listing.description && (
                  <div>
                    <h2 className="text-xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                      About
                    </h2>
                    <p className="text-base leading-relaxed" style={{ color: 'var(--md-text-secondary)' }}>
                      {listing.description}
                    </p>
                  </div>
                )}

                {listing.hours && (
                  <div>
                    <h2 className="text-xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                      Hours
                    </h2>
                    <div className="flex items-center gap-3" style={{ color: 'var(--md-text-secondary)' }}>
                      <Clock className="w-5 h-5" />
                      <span>{listing.hours}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {/* Action Buttons Column - Right Side - NOW WITH CONSISTENT COLORS */}

                {/* Call Button - Green (Primary Action) */}
                {listing.phone && (
                  <Button
                    onClick={() => window.location.href = `tel:${listing.phone}`}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: '#4CAF50', color: 'white' }}
                  >
                    <PhoneCall className="w-4 h-4 mr-2" />
                    Call Now
                  </Button>
                )}

                {/* Service Location Dropdown - Purple/Violet */}
                {(listing.address || (listing.additional_locations && listing.additional_locations.length > 0)) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                        style={{ backgroundColor: '#673AB7', color: 'white' }}
                      >
                        <Building className="w-4 h-4 mr-2" />
                        Service Location{listing.additional_locations && listing.additional_locations.length > 0 ? 's' : ''}
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-96 md-elevation-8 max-h-96 overflow-y-auto">
                      <div className="px-3 py-2 text-sm font-medium border-b">Our Location{listing.additional_locations && listing.additional_locations.length > 0 ? 's' : ''}</div>
                      <div className="p-4 space-y-4">
                        {/* Main Location */}
                        {listing.address && (
                          <div className="pb-4 border-b">
                            <div className="flex items-start gap-3 mb-2">
                              <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#673AB7' }} />
                              <div>
                                <p className="text-sm font-semibold mb-1" style={{ color: 'var(--md-text-primary)' }}>
                                  Main Location
                                </p>
                                <p className="text-sm mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                                  {listing.address}
                                </p>
                                {(listing.city || listing.state) && (
                                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                                    {listing.city}{listing.city && listing.state ? ', ' : ''}{listing.state}
                                  </p>
                                )}
                                {listing.phone && (
                                  <a
                                    href={`tel:${listing.phone}`}
                                    className="text-sm font-medium mt-2 inline-flex items-center gap-1 hover:underline"
                                    style={{ color: '#673AB7' }}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <Phone className="w-3 h-3" />
                                    {listing.phone}
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Additional Locations */}
                        {listing.additional_locations && listing.additional_locations.length > 0 && (
                          <>
                            {listing.additional_locations.map((location, index) => (
                              <div key={index} className="pb-4 border-b last:border-b-0 last:pb-0">
                                <div className="flex items-start gap-3">
                                  <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#673AB7' }} />
                                  <div>
                                    <p className="text-sm font-semibold mb-1" style={{ color: 'var(--md-text-primary)' }}>
                                      Location {index + 2}
                                    </p>
                                    {location.address && (
                                      <p className="text-sm mb-1" style={{ color: 'var(--md-text-secondary)' }}>
                                        {location.address}
                                      </p>
                                    )}
                                    {(location.city || location.state) && (
                                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                                        {location.city}{location.city && location.state ? ', ' : ''}{location.state}
                                      </p>
                                    )}
                                    {location.phone && (
                                      <a
                                        href={`tel:${location.phone}`}
                                        className="text-sm font-medium mt-2 inline-flex items-center gap-1 hover:underline"
                                        style={{ color: '#673AB7' }}
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <Phone className="w-3 h-3" />
                                        {location.phone}
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </>
                        )}
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}


                {/* Contact Information Dropdown - Blue */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                      style={{ backgroundColor: '#2196F3', color: 'white' }}
                    >
                      <Info className="w-4 h-4 mr-2" />
                      Contact Info
                      <ChevronDown className="w-4 h-4 ml-auto" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 md-elevation-8">
                    <div className="p-4 space-y-4">
                      {listing.address && (
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: directoryColor }} />
                          <div>
                            <p className="text-sm font-medium mb-1">Address</p>
                            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                              {listing.address}
                              {listing.city && `, ${listing.city}`}
                              {listing.state && `, ${listing.state}`}
                            </p>
                          </div>
                        </div>
                      )}
                      {listing.phone && (
                        <div className="flex items-start gap-3">
                          <Phone className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: directoryColor }} />
                          <div>
                            <p className="text-sm font-medium mb-1">Phone</p>
                            <a href={`tel:${listing.phone}`} className="text-sm hover:underline" style={{ color: directoryColor }}>
                              {listing.phone}
                            </a>
                          </div>
                        </div>
                      )}
                      {listing.email && (
                        <div className="flex items-start gap-3">
                          <Mail className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: directoryColor }} />
                          <div>
                            <p className="text-sm font-medium mb-1">Email</p>
                            <a href={`mailto:${listing.email}`} className="text-sm hover:underline break-all" style={{ color: directoryColor }}>
                              {listing.email}
                            </a>
                          </div>
                        </div>
                      )}
                      {listing.website && (
                        <div className="flex items-start gap-3">
                          <Globe className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: directoryColor }} />
                          <div>
                            <p className="text-sm font-medium mb-1">Website</p>
                            <a href={listing.website} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline flex items-center gap-1" style={{ color: directoryColor }}>
                              Visit Website
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Request Service Button - Primary Directory Color */}
                {hasLeadsFeature && (
                  <Button
                    onClick={handleRequestService}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: directoryColor, color: 'white' }}
                  >
                    <Briefcase className="w-4 h-4 mr-2" />
                    Request Service
                  </Button>
                )}

                {/* Services Dropdown - Orange */}
                {hasLeadsFeature && hasServices && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                        style={{ backgroundColor: '#FF9800', color: 'white' }}
                      >
                        <Wrench className="w-4 h-4 mr-2" />
                        Services
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-96 md-elevation-8 max-h-96 overflow-y-auto">
                      <div className="px-3 py-2 text-sm font-medium border-b">Services Offered</div>
                      <div className="p-4">
                        <div className="space-y-4">
                          {servicesOffered.map((service, index) => (
                            <div key={index} className="pb-4 border-b last:border-b-0 last:pb-0">
                              <div className="flex items-start gap-2 mb-1">
                                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#4CAF50' }} />
                                <div className="flex-1">
                                  <h4 className="font-medium text-sm">
                                    {typeof service === 'string' ? service : service.name}
                                  </h4>
                                  {typeof service === 'object' && service.price && (
                                    <p className="text-sm font-medium mb-2" style={{ color: '#FF9800' }}>
                                      {service.price}
                                    </p>
                                  )}
                                  {typeof service === 'object' && service.description && (
                                    <p className="text-xs leading-relaxed" style={{ color: 'var(--md-text-secondary)' }}>
                                      {service.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                {/* Service Areas Dropdown - Teal */}
                {hasLeadsFeature && hasServiceAreas && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                        style={{ backgroundColor: '#009688', color: 'white' }}
                      >
                        <MapPin className="w-4 h-4 mr-2" />
                        Service Areas
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 md-elevation-8 max-h-96 overflow-y-auto">
                      <div className="px-3 py-2 text-sm font-medium border-b">Areas We Cover</div>
                      <div className="p-4 space-y-3">
                        {listing.service_counties && listing.service_counties.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Counties:</p>
                            <div className="flex flex-wrap gap-2">
                              {listing.service_counties.map((county, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 rounded text-xs">{county}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {listing.service_cities && listing.service_cities.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Cities:</p>
                            <div className="flex flex-wrap gap-2">
                              {listing.service_cities.map((city, index) => (
                                <span key={index} className="px-2 py-1 bg-gray-100 rounded text-xs">{city}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {listing.service_radius && (
                          <div>
                            <p className="text-sm font-medium mb-1">Service Radius:</p>
                            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>{listing.service_radius}</p>
                          </div>
                        )}
                        {listing.service_notes && (
                          <div>
                            <p className="text-sm font-medium mb-1">Additional Info:</p>
                            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>{listing.service_notes}</p>
                          </div>
                        )}
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                {/* Coupons Dropdown - Red/Pink */}
                {coupons.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                        style={{ backgroundColor: '#E91E63', color: 'white' }}
                      >
                        <Tag className="w-4 h-4 mr-2" />
                        Coupons ({coupons.length})
                        <ChevronDown className="w-4 h-4 ml-auto" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-96 md-elevation-8 max-h-96 overflow-y-auto">
                      <div className="px-3 py-2 text-sm font-medium border-b">Available Deals & Coupons</div>
                      <div className="p-2">
                        {coupons.map((coupon) => (
                          <div key={coupon.id} className="p-3 mb-2 bg-gray-50 rounded-lg">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-sm">{coupon.title}</h4>
                              <span className="px-2 py-1 rounded text-xs font-bold" style={{ backgroundColor: '#FF980020', color: '#FF9800' }}>
                                {coupon.discount_value}
                              </span>
                            </div>
                            {coupon.description && (
                              <p className="text-xs mb-2" style={{ color: 'var(--md-text-secondary)' }}>{coupon.description}</p>
                            )}
                            {coupon.code && (
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-medium">Code:</span>
                                <code className="px-2 py-1 bg-white rounded text-xs font-mono border">{coupon.code}</code>
                              </div>
                            )}
                            {coupon.expiry_date && (
                              <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                Expires: {format(new Date(coupon.expiry_date), 'MMM d, yyyy')}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                {/* Franchise Button - Purple */}
                {hasFranchise && (
                  <Button
                    onClick={() => navigate(createPageUrl(`ListingFranchise?id=${listingId}`))}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: '#9C27B0', color: 'white' }}
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Franchise Opportunity
                  </Button>
                )}

                {/* Blog Button - Deep Orange */}
                {blogPosts.length > 0 && (
                  <Button
                    onClick={() => navigate(createPageUrl(`ListingBlog?id=${listingId}`))}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: '#FF5722', color: 'white' }}
                  >
                    <Newspaper className="w-4 h-4 mr-2" />
                    Blog ({blogPosts.length})
                  </Button>
                )}

                {/* Jobs Button - Indigo */}
                {hasJobs && (
                  <Button
                    onClick={() => navigate(createPageUrl(`ListingJobs?id=${listingId}`))}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: '#3F51B5', color: 'white' }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Careers ({jobsData.length})
                  </Button>
                )}

                {/* Affiliate Program Button - Lime Green */}
                {hasAffiliateProgram && (
                  <Button
                    onClick={() => window.open(affiliateProgram.signup_url, '_blank')}
                    className="w-full md-ripple md-elevation-2 flex items-center justify-center"
                    style={{ backgroundColor: '#8BC34A', color: 'white' }} // Changed color to #8BC34A (Lime Green)
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Join Affiliate Program
                  </Button>
                )}

                {/* Send Message Button - Accent Color */}
                <Button
                  className="w-full md-ripple md-elevation-4 flex items-center justify-center"
                  style={{
                    backgroundColor: '#00BCD4',
                    color: 'white'
                  }}
                  onClick={() => setShowMessageForm(!showMessageForm)}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Gift Cards Section */}
        {hasGiftCards && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Gift Cards Available
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listing.business_details.gift_cards.filter(gc => gc.active).map((giftCard, index) => (
                <div key={index} className="bg-gradient-to-br from-red-50 to-pink-50 rounded-lg p-6 border border-red-200 md-elevation-2 hover:md-elevation-4 md-transition">
                  {giftCard.design_image && (
                    <img
                      src={giftCard.design_image}
                      alt={giftCard.name}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                    />
                  )}
                  
                  <div className="flex items-start gap-3 mb-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#D32F2F20' }}
                    >
                      <CreditCard className="w-6 h-6" style={{ color: '#D32F2F' }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{giftCard.name}</h3>
                      <span 
                        className="inline-block px-2 py-1 rounded text-xs font-medium"
                        style={{ backgroundColor: '#D32F2F20', color: '#D32F2F' }}
                      >
                        {giftCard.type === 'digital' ? 'Digital' : 'Physical'} Card
                      </span>
                    </div>
                  </div>

                  {giftCard.description && (
                    <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                      {giftCard.description}
                    </p>
                  )}

                  {giftCard.denominations && giftCard.denominations.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                        Available Amounts:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {giftCard.denominations.map((amount, idx) => (
                          <span 
                            key={idx}
                            className="px-3 py-1 rounded-full text-sm font-bold"
                            style={{ backgroundColor: 'white', color: '#D32F2F' }}
                          >
                            ${amount}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {giftCard.custom_amounts && (
                    <div className="mb-4">
                      <p className="text-xs font-medium" style={{ color: '#4CAF50' }}>
                        ✓ Custom amounts available
                      </p>
                      {giftCard.min_amount && giftCard.max_amount && (
                        <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                          ${giftCard.min_amount} - ${giftCard.max_amount}
                        </p>
                      )}
                    </div>
                  )}

                  {giftCard.terms && (
                    <p className="text-xs mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                      {giftCard.terms}
                    </p>
                  )}

                  <Button
                    onClick={() => setShowMessageForm(true)}
                    className="w-full"
                    style={{ backgroundColor: '#D32F2F', color: 'white' }}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Purchase Gift Card
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Local Shop Products Section */}
        {hasShopProducts && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <Store className="w-8 h-8" style={{ color: '#4CAF50' }} />
              <div>
                <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Products & Services
                </h2>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Available at our location
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shopProducts.map((product, index) => (
                <div key={index} className="bg-gray-50 rounded-lg overflow-hidden md-elevation-1 hover:md-elevation-4 md-transition">
                  {product.image && (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      {product.name}
                    </h3>
                    
                    {product.price && (
                      <p className="text-xl font-bold mb-2" style={{ color: '#4CAF50' }}>
                        {product.price}
                      </p>
                    )}

                    {product.description && (
                      <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {product.description}
                      </p>
                    )}

                    {product.display_only ? (
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <Info className="w-4 h-4" />
                        <span>Available in-store</span>
                      </div>
                    ) : product.purchase_link && (
                      <Button
                        onClick={() => window.open(product.purchase_link, '_blank')}
                        variant="outline"
                        className="w-full"
                      >
                        <ShoppingBag className="w-4 h-4 mr-2" />
                        View Product
                        <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Affiliate Program Section */}
        {hasAffiliateProgram && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#8BC34A20' }} // Lime Green background
              >
                <DollarSign className="w-8 h-8" style={{ color: '#8BC34A' }} /> {/* Lime Green icon */}
              </div>
              <div>
                <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  {affiliateProgram.program_name || 'Affiliate Program'}
                </h2>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Partner with us and earn commissions
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {affiliateProgram.program_description && (
                <div>
                  <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                    About the Program
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                    {affiliateProgram.program_description}
                  </p>
                </div>
              )}

              {affiliateProgram.commission_structure && (
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <h3 className="text-lg font-medium mb-3 flex items-center gap-2" style={{ color: '#8BC34A' }}> {/* Lime Green icon */}
                    <DollarSign className="w-5 h-5" />
                    Commission Structure
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                    {affiliateProgram.commission_structure}
                  </p>
                </div>
              )}

              {affiliateProgram.benefits && (
                <div>
                  <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                    Affiliate Benefits
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                    {affiliateProgram.benefits}
                  </p>
                </div>
              )}

              {affiliateProgram.resources_provided && (
                <div>
                  <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                    Resources & Support
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                    {affiliateProgram.resources_provided}
                  </p>
                </div>
              )}

              {affiliateProgram.requirements && (
                <div>
                  <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                    Requirements
                  </h3>
                  <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                    {affiliateProgram.requirements}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-6 border-t">
                <Button
                  onClick={() => window.open(affiliateProgram.signup_url, '_blank')}
                  size="lg"
                  className="md-ripple"
                  style={{ backgroundColor: '#8BC34A', color: 'white' }} // Lime Green button
                >
                  <DollarSign className="w-5 h-5 mr-2" />
                  Join Affiliate Program Now
                </Button>

                {affiliateProgram.terms_url && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(affiliateProgram.terms_url, '_blank')}
                  >
                    View Terms & Conditions
                    <ExternalLink className="w-3 h-3 ml-2" />
                  </Button>
                )}

                {affiliateProgram.contact_email && (
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = `mailto:${affiliateProgram.contact_email}?subject=Affiliate Program Inquiry`}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Us
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Media Gallery Section - Separate Full-Width Section */}
        {((listing.images && listing.images.length > 0) ||
          (listing.videos && listing.videos.length > 0) ||
          (listing.before_after_images && listing.before_after_images.length > 0)) && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Media & Gallery
            </h2>

            <div className="space-y-8">
              {/* Gallery Images */}
              {listing.images && listing.images.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                    Photos
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {listing.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Gallery ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 md-transition md-elevation-2"
                        onClick={() => window.open(image, '_blank')}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Videos */}
              {listing.videos && listing.videos.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                    Videos
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {listing.videos.map((video, index) => {
                      // Extract video ID from YouTube or Vimeo URL
                      let embedUrl = video;
                      if (video.includes('youtube.com') || video.includes('youtu.be')) {
                        const videoId = video.includes('youtu.be')
                          ? video.split('youtu.be/')[1]?.split('?')[0]
                          : video.split('v=')[1]?.split('&')[0];
                        embedUrl = `https://www.youtube.com/embed/${videoId}`;
                      } else if (video.includes('vimeo.com')) {
                        const videoId = video.split('vimeo.com/')[1]?.split('?')[0];
                        embedUrl = `https://player.vimeo.com/video/${videoId}`;
                      }

                      return (
                        <div key={index} className="relative pb-[56.25%] rounded-lg overflow-hidden md-elevation-2">
                          <iframe
                            src={embedUrl}
                            className="absolute top-0 left-0 w-full h-full"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title={`Video ${index + 1}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Before & After */}
              {listing.before_after_images && listing.before_after_images.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                    Before & After Transformations
                  </h3>
                  <div className="space-y-6">
                    {listing.before_after_images.map((pair, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-6 md-elevation-1 hover:md-elevation-4 md-transition">
                        <div className="grid md:grid-cols-2 gap-6 mb-4">
                          {pair.before && (
                            <div className="relative">
                              <img
                                src={pair.before}
                                alt={`Before ${index + 1}`}
                                className="w-full h-72 object-cover rounded-lg cursor-pointer hover:opacity-90 md-transition md-elevation-2"
                                onClick={() => window.open(pair.before, '_blank')}
                              />
                              <div className="absolute top-3 left-3 bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg">
                                BEFORE
                              </div>
                            </div>
                          )}
                          {pair.after && (
                            <div className="relative">
                              <img
                                src={pair.after}
                                alt={`After ${index + 1}`}
                                className="w-full h-72 object-cover rounded-lg cursor-pointer hover:opacity-90 md-transition md-elevation-2"
                                onClick={() => window.open(pair.after, '_blank')}
                              />
                              <div className="absolute top-3 left-3 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg">
                                AFTER
                              </div>
                            </div>
                          )}
                        </div>
                        {pair.description && (
                          <p className="text-sm text-center font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                            {pair.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Team & Staff Section - Separate Full-Width Section */}
        {listing.team_members && listing.team_members.length > 0 && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Meet Our Team
              </h2>
              
              {/* Location Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="md-ripple"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    {allTeamLocations.find(loc => loc.id === selectedTeamLocation)?.name || 'All Locations'}
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 md-elevation-8">
                  {allTeamLocations.map((location) => (
                    <DropdownMenuItem
                      key={location.id}
                      onClick={() => setSelectedTeamLocation(location.id)}
                      className="cursor-pointer py-2"
                    >
                      <div className="flex items-center gap-2 w-full">
                        {selectedTeamLocation === location.id && (
                          <CheckCircle className="w-4 h-4" style={{ color: 'var(--md-primary)' }} />
                        )}
                        <span className={selectedTeamLocation === location.id ? 'font-medium' : ''}>
                          {location.name}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {filteredTeamMembers.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTeamMembers.map((member, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-6 md-elevation-1 hover:md-elevation-4 md-transition">
                    <div className="flex flex-col items-center text-center mb-4">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                          className="w-24 h-24 rounded-full object-cover mb-4 md-elevation-2"
                        />
                      ) : (
                        <div
                          className="w-24 h-24 rounded-full flex items-center justify-center mb-4 md-elevation-2"
                          style={{ backgroundColor: `${directoryColor}20` }}
                        >
                          <User className="w-12 h-12" style={{ color: directoryColor }} />
                        </div>
                      )}
                      <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--md-text-primary)' }}>
                        {member.name}
                      </h3>
                      {member.role && (
                        <p className="text-sm font-medium mb-2" style={{ color: directoryColor }}>
                          {member.role}
                        </p>
                      )}
                      {member.location_id && (
                        <p className="text-xs mb-3 flex items-center gap-1 justify-center" style={{ color: 'var(--md-text-secondary)' }}>
                          <MapPin className="w-3 h-3" />
                          {getTeamMemberLocationName(member.location_id)}
                        </p>
                      )}
                    </div>
                    {member.bio && (
                      <p className="text-sm leading-relaxed text-center" style={{ color: 'var(--md-text-secondary)' }}>
                        {member.bio}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{ backgroundColor: `${directoryColor}20` }}
                >
                  <Users className="w-10 h-10" style={{ color: directoryColor }} />
                </div>
                <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  No team members at this location
                </h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Try selecting a different location to see team members
                </p>
              </div>
            )}
          </div>
        )}

        {showMessageForm && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Send a Message to {listing.company_name}
            </h2>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Your Name *
                  </label>
                  <Input
                    value={messageData.sender_name}
                    onChange={(e) => setMessageData({ ...messageData, sender_name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Your Email *
                  </label>
                  <Input
                    type="email"
                    value={messageData.sender_email}
                    onChange={(e) => setMessageData({ ...messageData, sender_email: e.target.value })}
                    placeholder="john@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Phone Number (Optional)
                </label>
                <Input
                  type="tel"
                  value={messageData.sender_phone}
                  onChange={(e) => setMessageData({ ...messageData, sender_phone: e.target.value })}
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Subject (Optional)
                </label>
                <Input
                  value={messageData.subject}
                  onChange={(e) => setMessageData({ ...messageData, subject: e.target.value })}
                  placeholder="Inquiry about services"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Message *
                </label>
                <Textarea
                  value={messageData.message}
                  onChange={(e) => setMessageData({ ...messageData, message: e.target.value })}
                  placeholder="Tell us how we can help you..."
                  className="h-32"
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleSendMessage}
                  disabled={sendMessageMutation.isPending}
                  className="md-ripple"
                  style={{
                    backgroundColor: directoryColor,
                    color: 'white'
                  }}
                >
                  {sendMessageMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowMessageForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {relatedListings && relatedListings.length > 0 && (
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
              Related Businesses
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedListings.map((relatedListing) => (
                <div
                  key={relatedListing.id}
                  onClick={() => handleRelatedClick(relatedListing.id)}
                  className="bg-gray-50 rounded-lg p-4 hover:md-elevation-2 md-transition cursor-pointer"
                >
                  <div className="flex items-start gap-3 mb-3">
                    {relatedListing.logo_url ? (
                      <img
                        src={relatedListing.logo_url}
                        alt={relatedListing.company_name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${directoryColor}20` }}
                      >
                        <Building className="w-6 h-6" style={{ color: directoryColor }} />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium mb-1" style={{ color: 'var(--md-text-primary)' }}>
                        {relatedListing.company_name}
                      </h3>
                      {relatedListing.verified && (
                        <div
                          className="flex items-center gap-1 text-xs"
                          style={{ color: directoryColor }}
                        >
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-2"
                    style={{ backgroundColor: `${directoryColor}15`, color: directoryColor }}
                  >
                    {relatedListing.category}
                  </div>
                  {relatedListing.description && (
                    <p className="text-sm line-clamp-2 mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                      {relatedListing.description}
                    </p>
                  )}
                  <button
                    className="text-sm font-medium flex items-center gap-1"
                    style={{ color: directoryColor }}
                  >
                    View Details
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Write a Review
              </h2>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Share your experience with {listing.company_name}
              </p>
            </div>
            {!showReviewForm && (
              <Button
                onClick={() => setShowReviewForm(true)}
                className="md-ripple md-elevation-2"
                style={{
                  backgroundColor: directoryColor,
                  color: 'white'
                }}
              >
                Write a Review
              </Button>
            )}
          </div>

          {showReviewForm && (
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Your Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="md-ripple rounded-full p-1"
                      >
                        <Star
                          className="w-8 h-8 cursor-pointer md-transition"
                          fill={(hoverRating || rating) >= star ? "#FFA500" : "none"}
                          stroke={(hoverRating || rating) >= star ? "#FFA500" : "#D1D5DB"}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Your Name (Optional)
                  </label>
                  <Input
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Your Review
                  </label>
                  <Textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Tell us about your experience..."
                    className="w-full h-32"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Add Photos (up to 3)
                  </label>

                  {uploadedImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-3">
                      {uploadedImages.map((imageUrl, index) => (
                        <div key={index} className="relative">
                          <img
                            src={imageUrl}
                            alt={`Upload ${index + 1}`}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                          <button
                            onClick={() => handleRemoveImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 md-transition"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {uploadedImages.length < 3 && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        disabled={uploadingImages}
                        className="hidden"
                        id="image-upload"
                      />
                      <label
                        htmlFor="image-upload"
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 md-transition"
                        style={{ color: 'var(--md-text-primary)' }}
                      >
                        {uploadingImages ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Choose Images ({uploadedImages.length}/3)
                          </>
                        )}
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleSubmitReview}
                    disabled={rating === 0 || !reviewText.trim() || createReviewMutation.isPending}
                    className="md-ripple"
                    style={{
                      backgroundColor: directoryColor,
                      color: 'white'
                    }}
                  >
                    {createReviewMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Review'
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowReviewForm(false);
                      setRating(0);
                      setReviewText("");
                      setReviewerName("");
                      setUploadedImages([]);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
          <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
            Customer Reviews {reviews.length > 0 && `(${reviews.length})`}
          </h2>

          {reviewsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" style={{ color: directoryColor }} />
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start gap-4">
                    <div
                      className="w-12 h-12 rounded-full mx-auto flex-shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: `${directoryColor}20` }}
                    >
                      <User className="w-6 h-6" style={{ color: directoryColor }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                          {review.reviewer_name || "Anonymous"}
                        </h4>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4"
                              fill={i < review.rating ? "#FFA500" : "none"}
                              stroke={i < review.rating ? "#FFA500" : "#D1D5DB"}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                        {format(new Date(review.created_date), 'MMMM d, yyyy')}
                      </p>
                      <p className="text-base leading-relaxed mb-3" style={{ color: 'var(--md-text-primary)' }}>
                        {review.review_text}
                      </p>

                      {review.images && review.images.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {review.images.map((imageUrl, index) => (
                            <img
                              key={index}
                              src={imageUrl}
                              alt={`Review image ${index + 1}`}
                              className="w-32 h-32 object-cover rounded-lg cursor-pointer hover:opacity-90 md-transition"
                              onClick={() => window.open(imageUrl, '_blank')}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div
                className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: `${directoryColor}20` }}
              >
                <Star className="w-10 h-10" style={{ color: directoryColor }} />
              </div>
              <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                No reviews yet
              </h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Be the first to share your experience with this business
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}