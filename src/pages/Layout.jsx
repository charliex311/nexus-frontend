
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Building2, User, ChevronDown, UserCircle, Settings, HelpCircle, LogOut, Search, Briefcase } from "lucide-react";
import { base44 } from "@/components/localBase44";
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
  const [user, setUser] = useState(null);
  const [myBusinesses, setMyBusinesses] = useState([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);

  useEffect(() => {
    const loadUserAndBusinesses = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        const listings = await base44.entities.Listing.filter({ created_by: userData.email });
        setMyBusinesses(listings);
      } catch (error) {
        console.log("Error loading user/businesses:", error);
      } finally {
        setLoadingBusinesses(false);
      }
    };
    
    loadUserAndBusinesses();
  }, []);

  const handleLogout = () => {
    base44.auth.logout();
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
                        {myBusinesses.map((business) => (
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
                  <button className="md-ripple w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 md-transition">
                    <User className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 md-elevation-8">
                  <DropdownMenuItem 
                    className="cursor-pointer py-3"
                    onClick={() => window.location.href = createPageUrl("ProfileManagement")}
                  >
                    <Briefcase className="w-4 h-4 mr-3" />
                    <span>Account Management</span>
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
                  <DropdownMenuItem 
                    className="cursor-pointer py-3 text-red-600 focus:text-red-600"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    <span>Logout</span>
                  </DropdownMenuItem>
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
