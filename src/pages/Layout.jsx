
import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Building2, User, ChevronDown, UserCircle, Settings, HelpCircle, LogOut, Search, Briefcase } from "lucide-react";
import { authService } from "@/services/auth";
import { listingAPI } from "@/utils/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    // Initialize with cached user data immediately to prevent flash
    return authService.getCachedUser();
  });
  const [myBusinesses, setMyBusinesses] = useState([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);

  // Function to refresh user data from cache or API
  const refreshUserData = useCallback(() => {
    const cachedUser = authService.getCachedUser();
    if (cachedUser) {
      setUser(cachedUser);
    }
  }, []);

  useEffect(() => {
    const loadUserAndBusinesses = async () => {
      try {
        // Check if user is authenticated
        if (!authService.isAuthenticatedLocal()) {
          setUser(null);
          setLoadingBusinesses(false);
          return;
        }
        
        // Get user data - prefer fresh data from API
        let userData = authService.getCachedUser();
        
        try {
          // Try to get fresh user data from API
          const freshUserData = await authService.me();
          // Only update if we got valid user data
          if (freshUserData && freshUserData.email) {
            userData = freshUserData;
          }
        } catch (apiError) {
          console.log("Could not fetch fresh user data, using cache:", apiError);
        }
        
        // Only set user if we have valid data
        if (userData && userData.email) {
          setUser(userData);
        }
        
        // Load user's businesses
        if (userData?.email) {
          try {
            const response = await listingAPI.filter({});
            const listings = response?.data || [];
            setMyBusinesses(Array.isArray(listings) ? listings : []);
          } catch (listingError) {
            console.log("Could not load businesses:", listingError);
            setMyBusinesses([]);
          }
        }
      } catch (error) {
        console.log("Error in loadUserAndBusinesses:", error);
        // Don't clear user on error - keep cached data
      } finally {
        setLoadingBusinesses(false);
      }
    };
    
    loadUserAndBusinesses();
  }, []);

  // Listen for user profile updates via custom event
  useEffect(() => {
    const handleUserUpdate = () => {
      refreshUserData();
    };
    
    // Listen for storage changes (when user data is updated in another tab or same tab)
    window.addEventListener('storage', handleUserUpdate);
    
    // Listen for custom user-updated event
    window.addEventListener('user-updated', handleUserUpdate);
    
    return () => {
      window.removeEventListener('storage', handleUserUpdate);
      window.removeEventListener('user-updated', handleUserUpdate);
    };
  }, [refreshUserData]);

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    navigate("/Login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
        
        :root {
          --md-primary: #3F51B5;
          --md-primary-dark: #303F9F;
          --md-primary-light: #C5CAE9;
          --md-secondary: #E91E63;
          --md-secondary-dark: #C2185B;
          --md-secondary-light: #F8BBD0;
          --md-text-primary: rgba(0, 0, 0, 0.87);
          --md-text-secondary: rgba(0, 0, 0, 0.54);
          --md-divider: rgba(0, 0, 0, 0.12);
        }
        
        * {
          font-family: 'Roboto', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        .md-elevation-1 {
          box-shadow: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
        }
        
        .md-elevation-2 {
          box-shadow: 0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23);
        }
        
        .md-elevation-4 {
          box-shadow: 0 10px 20px rgba(0,0,0,0.19), 0 6px 6px rgba(0,0,0,0.23);
        }
        
        .md-elevation-8 {
          box-shadow: 0 19px 38px rgba(0,0,0,0.30), 0 15px 12px rgba(0,0,0,0.22);
        }
        
        .md-ripple {
          position: relative;
          overflow: hidden;
          transform: translate3d(0, 0, 0);
        }
        
        .md-ripple:after {
          content: "";
          display: block;
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          pointer-events: none;
          background-image: radial-gradient(circle, #fff 10%, transparent 10.01%);
          background-repeat: no-repeat;
          background-position: 50%;
          transform: scale(10, 10);
          opacity: 0;
          transition: transform 0.5s, opacity 1s;
        }
        
        .md-ripple:active:after {
          transform: scale(0, 0);
          opacity: 0.3;
          transition: 0s;
        }
        
        .md-transition {
          transition: all 0.3s cubic-bezier(0.4, 0.0, 0.2, 1);
        }
      `}</style>
      
      <header className="md-elevation-4 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to={createPageUrl("Directory")} className="flex items-center gap-3 md-ripple rounded-lg px-3 py-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#3F51B5] to-[#E91E63] rounded-lg flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  GotaBiz
                </span>
                <span className="text-sm ml-2" style={{ color: 'var(--md-text-secondary)' }}>
                  by Plentyflow
                </span>
              </div>
            </Link>
            
            <nav className="flex items-center gap-3">
              <Button
                onClick={() => window.location.href = createPageUrl("FindContractor")}
                variant="outline"
                className="md-ripple md-elevation-1 hover:md-elevation-2"
              >
                <Search className="w-4 h-4 mr-2" />
                Find a Contractor
              </Button>
              
              {!loadingBusinesses && (
                <>
                  {myBusinesses.length === 0 ? (
                    <Button
                      onClick={() => window.location.href = createPageUrl("CreateListing")}
                      className="md-ripple md-elevation-2 hover:md-elevation-4"
                      style={{ 
                        backgroundColor: 'var(--md-primary)',
                        color: 'white'
                      }}
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Add Your Business
                    </Button>
                  ) : myBusinesses.length === 1 ? (
                    <Button
                      onClick={() => window.location.href = createPageUrl(`ManageListing?id=${myBusinesses[0].id}`)}
                      className="md-ripple md-elevation-2 hover:md-elevation-4"
                      style={{ 
                        backgroundColor: 'var(--md-primary)',
                        color: 'white'
                      }}
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      My Business
                    </Button>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          className="md-ripple md-elevation-2 hover:md-elevation-4"
                          style={{ 
                            backgroundColor: 'var(--md-primary)',
                            color: 'white'
                          }}
                        >
                          <Building2 className="w-4 h-4 mr-2" />
                          My Business
                          <ChevronDown className="w-4 h-4 ml-2" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64 md-elevation-8 max-h-96 overflow-y-auto">
                        {Array.isArray(myBusinesses) && myBusinesses.map((business) => (
                          <DropdownMenuItem 
                            key={business.id}
                            className="cursor-pointer py-3"
                            onClick={() => window.location.href = createPageUrl(`ManageListing?id=${business.id}`)}
                          >
                            <Building2 className="w-4 h-4 mr-3" />
                            <div className="flex-1">
                              <div className="font-medium">{business.company_name}</div>
                              <div className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                {business.category}
                              </div>
                            </div>
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="cursor-pointer py-3"
                          onClick={() => window.location.href = createPageUrl("CreateListing")}
                        >
                          <Building2 className="w-4 h-4 mr-3" />
                          <span>Add New Business</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="md-ripple flex items-center gap-2 rounded-full px-2 py-1 hover:bg-gray-100 md-transition">
                    {/* Profile Picture or Default Icon */}
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center md-elevation-1">
                      {user?.profile_picture ? (
                        <img 
                          src={user.profile_picture} 
                          alt={user?.full_name || user?.name || "User"} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                      )}
                    </div>
                    {/* User Name (hidden on mobile) */}
                    {user && (
                      <span className="hidden md:block text-sm font-medium max-w-[120px] truncate" style={{ color: 'var(--md-text-primary)' }}>
                        {user.full_name || user.name || 'User'}
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 hidden md:block" style={{ color: 'var(--md-text-secondary)' }} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 md-elevation-8">
                  {/* User Info Header */}
                  {user && (
                    <>
                      <div className="px-3 py-3 border-b" style={{ borderColor: 'var(--md-divider)' }}>
                        <div className="font-medium truncate" style={{ color: 'var(--md-text-primary)' }}>
                          {user.full_name || user.name || 'User'}
                        </div>
                        <div className="text-sm truncate" style={{ color: 'var(--md-text-secondary)' }}>
                          {user.email}
                        </div>
                      </div>
                    </>
                  )}
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("ProfileSettings")}
                  >
                    <User className="w-4 h-4 mr-3" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("ProfileManagement")}
                  >
                    <Briefcase className="w-4 h-4 mr-3" />
                    <span>Account Management</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("MyListings")}
                  >
                    <Building2 className="w-4 h-4 mr-3" />
                    <span>Manage Your Listings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("Profile")}
                  >
                    <UserCircle className="w-4 h-4 mr-3" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("Account")}
                  >
                    <User className="w-4 h-4 mr-3" />
                    <span>Account Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("Settings")}
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("Help")}
                  >
                    <HelpCircle className="w-4 h-4 mr-3" />
                    <span>Help</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {user ? (
                    <DropdownMenuItem 
                      className="cursor-pointer py-3 text-red-600 focus:text-red-600"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4 mr-3" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem 
                      className="cursor-pointer py-3"
                      onClick={() => window.location.href = createPageUrl("Login")}
                      style={{ color: 'var(--md-primary)' }}
                    >
                      <User className="w-4 h-4 mr-3" />
                      <span>Login / Sign Up</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto flex-1 w-full">
        {children}
      </main>

      <Footer />
    </div>
  );
}
