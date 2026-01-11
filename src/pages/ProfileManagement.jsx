import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import listingService from "@/services/listingService";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building2, 
  Loader2,
  User,
  Briefcase,
  Heart,
  Target,
  Tag,
  Search,
  DollarSign,
  CreditCard,
  TrendingUp,
  Users,
  Settings,
  Hammer,
  ExternalLink,
  Mail,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Import page content components
import MyPersonalContractors from "./MyPersonalContractors";
import MyPersonalProjects from "./MyPersonalProjects";
import MyPersonalClassifieds from "./MyPersonalClassifieds";
import JobSearch from "./JobSearch";
import MyPersonalFavorites from "./MyPersonalFavorites";
import MyPersonalSubscriptions from "./MyPersonalSubscriptions";
import MyPersonalGiftCards from "./MyPersonalGiftCards";
import MyPersonalFranchising from "./MyPersonalFranchising";
import MyPersonalAffiliate from "./MyPersonalAffiliate";
import MyPersonalProfile from "./MyPersonalProfile";

const PERSONAL_NAV_ITEMS = [
  { id: 'my-contractors', label: 'My Contractors', icon: Briefcase, color: '#3F51B5', component: MyPersonalContractors },
  { id: 'my-projects', label: 'My Projects', icon: Target, color: '#4CAF50', component: MyPersonalProjects },
  { id: 'my-classifieds', label: 'My Classifieds', icon: Tag, color: '#9C27B0', component: MyPersonalClassifieds },
  { id: 'job-search', label: 'Job Search', icon: Search, color: '#FF9800', component: JobSearch },
  { id: 'favorites', label: 'Favorites', icon: Heart, color: '#E91E63', component: MyPersonalFavorites },
  { id: 'subscriptions', label: 'Subscriptions', icon: DollarSign, color: '#00897B', component: MyPersonalSubscriptions },
  { id: 'gift-cards', label: 'Gift Cards', icon: CreditCard, color: '#D32F2F', component: MyPersonalGiftCards },
  { id: 'franchising', label: 'Franchising', icon: TrendingUp, color: '#9C27B0', component: MyPersonalFranchising },
  { id: 'affiliate', label: 'Affiliate Programs', icon: Users, color: '#8BC34A', component: MyPersonalAffiliate },
  { id: 'profile', label: 'Profile & Contact', icon: Settings, color: '#607D8B', component: MyPersonalProfile },
];

export default function ProfileManagement() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [accountType, setAccountType] = useState('business');
  const [activeSection, setActiveSection] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const response = await authService.me();
      if (response.success && response.data) {
        setUser(response.data);
      }
    };
    loadUser();
  }, []);

  const { data: myListings, isLoading } = useQuery({
    queryKey: ['my-listings', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await listingService.filter({});
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: localProjects } = useQuery({
    queryKey: ['local-projects-count'],
    queryFn: async () => {
      return await base44.entities.UserProject.filter({ 
        posted_to_local: true,
        status: { $in: ['planning', 'active'] }
      });
    },
    initialData: [],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  const ActiveComponent = activeSection ? PERSONAL_NAV_ITEMS.find(item => item.id === activeSection)?.component : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header with Toggle */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Account Management
          </h1>
          
          {/* Toggle Switch */}
          <div className="bg-white rounded-lg md-elevation-2 p-2 inline-flex gap-2">
            <button
              onClick={() => {
                setAccountType('business');
                setActiveSection(null);
              }}
              className={`px-6 py-2 rounded-md md-ripple md-transition font-medium ${
                accountType === 'business'
                  ? 'bg-[#3F51B5] text-white md-elevation-2'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Building2 className="w-4 h-4 inline mr-2" />
              Business Account
            </button>
            <button
              onClick={() => {
                setAccountType('personal');
                setActiveSection(null);
              }}
              className={`px-6 py-2 rounded-md md-ripple md-transition font-medium ${
                accountType === 'personal'
                  ? 'bg-[#3F51B5] text-white md-elevation-2'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              Personal Account
            </button>
          </div>
        </div>

        {/* Personal Account View with Sidebar */}
        {accountType === 'personal' && (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Sidebar Navigation */}
            <div className="w-full lg:w-80 space-y-2">
              <div className="bg-white rounded-lg md-elevation-4 p-4">
                <h3 className="text-sm font-medium mb-3 px-2" style={{ color: 'var(--md-text-secondary)' }}>
                  Personal Account
                </h3>
                {PERSONAL_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg md-transition text-left ${
                        activeSection === item.id ? 'bg-blue-50' : 'hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" style={{ color: item.color }} />
                      <span className={`font-medium ${activeSection === item.id ? 'text-[#3F51B5]' : ''}`} style={{ color: activeSection === item.id ? '#3F51B5' : 'var(--md-text-primary)' }}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1">
              {ActiveComponent ? (
                <ActiveComponent embedded={true} />
              ) : (
                <div className="bg-white rounded-lg md-elevation-4 p-8">
                  <div className="text-center py-12">
                    <User className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-primary)' }} />
                    <h2 className="text-2xl font-medium mb-3">Welcome to Your Personal Account</h2>
                    <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                      Use the sidebar to navigate to different sections of your account
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Business Account View */}
        {accountType === 'business' && (
          <>
            {/* Local Projects Section */}
            <div className="bg-white rounded-lg md-elevation-4 p-6 md:p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-16 h-16 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: '#4CAF5020' }}
                  >
                    <Hammer className="w-8 h-8" style={{ color: '#4CAF50' }} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      Local Projects
                    </h2>
                    <p style={{ color: 'var(--md-text-secondary)' }}>
                      Bid on projects posted by homeowners in your area
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => navigate(createPageUrl("LocalProjects"))}
                  className="md-ripple"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  View All Projects
                </Button>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                  <p className="text-sm font-medium mb-2 text-green-800">
                    Available Projects
                  </p>
                  <p className="text-4xl font-bold text-green-900">
                    {localProjects.length}
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <p className="text-sm font-medium mb-2 text-blue-800">
                    How It Works
                  </p>
                  <p className="text-sm text-blue-900">
                    Submit bids for $10 each. Win the project and keep it. Lose and get refunded.
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
                  <p className="text-sm font-medium mb-2 text-purple-800">
                    Quick Access
                  </p>
                  <p className="text-sm text-purple-900">
                    View projects, submit competitive bids, and grow your business.
                  </p>
                </div>
              </div>
            </div>

            {/* My Businesses Section */}
            <div className="mb-6">
              <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                My Businesses
              </h2>
            </div>

            {myListings.length > 0 ? (
              <div className="space-y-6">
                {myListings.map((listing) => (
                  <div
                    key={listing.id}
                    className="bg-white rounded-lg md-elevation-4 p-6"
                  >
                    <div className="flex items-start gap-6 mb-6">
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
                        <h3 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                          {listing.company_name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mb-3">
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
                        </div>
                        {listing.description && (
                          <p className="text-sm line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                            {listing.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Button
                        onClick={() => navigate(createPageUrl(`ManageListing?id=${listing.id}`))}
                        className="md-ripple"
                        style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Manage Profile
                      </Button>

                      <Button
                        onClick={() => navigate(createPageUrl(`ListingDetail?id=${listing.id}`))}
                        variant="outline"
                        className="md-ripple"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Visit Public Profile
                      </Button>

                      <Button
                        onClick={() => navigate(createPageUrl(`MyCustomers?id=${listing.id}`))}
                        variant="outline"
                        className="md-ripple"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        My Customers
                      </Button>

                      <Button
                        onClick={() => navigate(createPageUrl(`Messages?id=${listing.id}`))}
                        variant="outline"
                        className="md-ripple"
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Messages
                      </Button>

                      <Button
                        onClick={() => navigate(createPageUrl(`ManageNotesFiles?id=${listing.id}`))}
                        variant="outline"
                        className="md-ripple"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Notes & Files
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg md-elevation-4 p-12 text-center">
                <Building2 className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-primary)' }} />
                <h3 className="text-xl font-medium mb-3">No business profiles yet</h3>
                <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                  Create your first business profile to get started
                </p>
                <Button
                  onClick={() => navigate(createPageUrl("CreateListing"))}
                  style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Create Business Profile
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}