
import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Loader2, 
  CheckCircle, 
  Clock,
  DollarSign,
  Target,
  Building,
  ArrowRight,
  MapPin,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProjectDetail() {
  const navigate = useNavigate();
  const [projectId, setProjectId] = useState(null);
  const [selectedBusinessType, setSelectedBusinessType] = useState("all");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setProjectId(id);
  }, []);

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

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const projects = await base44.entities.Project.list();
      return projects.find(p => p.id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: matchingBusinesses, isLoading: businessesLoading } = useQuery({
    queryKey: ['project-businesses', project?.business_types, project?.categories],
    queryFn: async () => {
      if (!project) return [];
      
      const allBusinesses = await base44.entities.Listing.list();
      
      // Filter businesses that match the project's business types or categories
      const matches = allBusinesses.filter(business => {
        const matchesBusinessType = project.business_types?.includes(business.business_type);
        const matchesCategory = project.categories?.includes(business.category);
        return matchesBusinessType || matchesCategory;
      });

      // Sort: Service providers first (certified first, then regular)
      matches.sort((a, b) => {
        if (a.certified_provider && !b.certified_provider) return -1;
        if (!a.certified_provider && b.certified_provider) return 1;
        if (a.is_service_provider && !b.is_service_provider) return -1;
        if (!a.is_service_provider && b.is_service_provider) return 1;
        return 0;
      });

      return matches;
    },
    enabled: !!project,
    initialData: [],
  });

  const filteredBusinesses = selectedBusinessType === "all" 
    ? matchingBusinesses 
    : matchingBusinesses.filter(b => b.business_type === selectedBusinessType);

  const uniqueBusinessTypes = project 
    ? [...new Set(matchingBusinesses.map(b => b.business_type).filter(Boolean))]
    : [];

  const handleStartProject = async () => {
    if (!user) {
      window.location.href = '/Login';
      return;
    }
    
    if (project) {
      console.log('ProjectDetail - Starting project with ID:', project.id);
      console.log('ProjectDetail - Project data:', project);
      
      // Create the user project immediately instead of navigating
      try {
        const newUserProject = await base44.entities.UserProject.create({
          project_id: project.id,
          project_title: project.title,
          project_icon: project.icon,
          customer_name: user.full_name || user.email,
          customer_email: user.email,
          notes: "",
          checklist: [],
          saved_providers: [],
          status: "planning",
          posted_to_local: false,
          budget: "",
          timeline: "",
          location: "",
          description: project.description || ""
        });
        
        console.log('ProjectDetail - Created user project:', newUserProject);
        
        // Navigate to the manage page with the new project ID
        navigate(createPageUrl(`ManageUserProject?id=${newUserProject.id}`));
      } catch (error) {
        console.error('ProjectDetail - Error creating project:', error);
        alert('Failed to start project. Please try again.');
      }
    }
  };

  if (projectLoading || !project) {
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
          onClick={() => navigate(createPageUrl("Projects"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>

        {/* Project Header */}
        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden mb-8">
          {project.image_url && (
            <div className="h-64 md:h-96 overflow-hidden">
              <img 
                src={project.image_url} 
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                {project.icon && !project.image_url && (
                  <div className="text-5xl">{project.icon}</div>
                )}
                <div>
                  <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    {project.title}
                  </h1>
                  <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
                    {project.description}
                  </p>
                </div>
              </div>
              {project.difficulty && (
                <span 
                  className="px-4 py-2 rounded-full text-sm font-medium"
                  style={{ 
                    backgroundColor: 
                      project.difficulty === 'Easy' ? '#4CAF5020' : 
                      project.difficulty === 'Moderate' ? '#FF980020' : '#E91E6320',
                    color: 
                      project.difficulty === 'Easy' ? '#4CAF50' : 
                      project.difficulty === 'Moderate' ? '#FF9800' : '#E91E63'
                  }}
                >
                  {project.difficulty}
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              {project.estimated_time && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                    <span className="font-medium">Estimated Time</span>
                  </div>
                  <p style={{ color: 'var(--md-text-secondary)' }}>{project.estimated_time}</p>
                </div>
              )}
              {project.estimated_cost && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                    <span className="font-medium">Estimated Cost</span>
                  </div>
                  <p style={{ color: 'var(--md-text-secondary)' }}>{project.estimated_cost}</p>
                </div>
              )}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Building className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                  <span className="font-medium">Local Businesses</span>
                </div>
                <p style={{ color: 'var(--md-text-secondary)' }}>{matchingBusinesses.length} available</p>
              </div>
            </div>

            {project.overview && (
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-3">Project Overview</h2>
                <p className="text-base leading-relaxed" style={{ color: 'var(--md-text-secondary)' }}>
                  {project.overview}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Project Details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Steps to Get Started */}
            {project.steps && project.steps.length > 0 && (
              <div className="bg-white rounded-lg md-elevation-4 p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                  Steps to Get Started
                </h2>
                <ol className="space-y-3">
                  {project.steps.map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <span 
                        className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                        style={{ backgroundColor: 'var(--md-primary)' }}
                      >
                        {index + 1}
                      </span>
                      <span className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Suggested Services */}
            {project.suggested_services && project.suggested_services.length > 0 && (
              <div className="bg-white rounded-lg md-elevation-4 p-6">
                <h2 className="text-xl font-bold mb-4">Suggested Products & Services</h2>
                <ul className="space-y-2">
                  {project.suggested_services.map((service, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#4CAF50' }} />
                      <span style={{ color: 'var(--md-text-secondary)' }}>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Local Tips */}
            {project.local_tips && (
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h2 className="text-xl font-bold mb-3 text-blue-900">Local Tips & Resources</h2>
                <p className="text-sm text-blue-800 leading-relaxed">
                  {project.local_tips}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Matching Businesses */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg md-elevation-4 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Local Businesses That Can Help</h2>
                <span 
                  className="px-4 py-2 rounded-full font-medium"
                  style={{ 
                    backgroundColor: '#3F51B515',
                    color: '#3F51B5'
                  }}
                >
                  {filteredBusinesses.length} {filteredBusinesses.length === 1 ? 'business' : 'businesses'}
                </span>
              </div>

              {/* Business Type Filter */}
              {uniqueBusinessTypes.length > 1 && (
                <div className="mb-6">
                  <p className="text-sm font-medium mb-3">Filter by Business Type:</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={selectedBusinessType === "all" ? "default" : "outline"}
                      onClick={() => setSelectedBusinessType("all")}
                      size="sm"
                      className="md-ripple"
                    >
                      All ({matchingBusinesses.length})
                    </Button>
                    {uniqueBusinessTypes.map(type => (
                      <Button
                        key={type}
                        variant={selectedBusinessType === type ? "default" : "outline"}
                        onClick={() => setSelectedBusinessType(type)}
                        size="sm"
                        className="md-ripple"
                      >
                        {type} ({matchingBusinesses.filter(b => b.business_type === type).length})
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {businessesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
                </div>
              ) : filteredBusinesses.length > 0 ? (
                <div className="space-y-4">
                  {filteredBusinesses.map((business) => (
                    <div
                      key={business.id}
                      onClick={() => navigate(createPageUrl(`ListingDetail?id=${business.id}`))}
                      className="bg-gray-50 rounded-lg p-4 hover:md-elevation-2 md-transition cursor-pointer"
                    >
                      <div className="flex items-start gap-4">
                        {business.logo_url ? (
                          <img 
                            src={business.logo_url} 
                            alt={business.company_name}
                            className="w-16 h-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div 
                            className="w-16 h-16 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: '#3F51B520' }}
                          >
                            <Building className="w-8 h-8" style={{ color: '#3F51B5' }} />
                          </div>
                        )}

                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-lg font-medium mb-1">{business.company_name}</h3>
                              <div className="flex flex-wrap items-center gap-2">
                                <span 
                                  className="px-3 py-1 rounded-full text-xs font-medium"
                                  style={{ backgroundColor: '#3F51B515', color: '#3F51B5' }}
                                >
                                  {business.category}
                                </span>
                                {business.certified_provider && (
                                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3" />
                                    Certified
                                  </span>
                                )}
                                {business.is_service_provider && !business.certified_provider && (
                                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    Service Provider
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {business.description && (
                            <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                              {business.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between">
                            {business.city && business.state && (
                              <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                                <MapPin className="w-4 h-4" />
                                {business.city}, {business.state}
                              </div>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(createPageUrl(`ListingDetail?id=${business.id}`));
                              }}
                            >
                              View Details
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Building className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                  <h3 className="text-xl font-medium mb-2">No businesses found</h3>
                  <p style={{ color: 'var(--md-text-secondary)' }}>
                    Try adjusting your filters or check back later
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Start Project CTA */}
        <div className="mt-8 bg-gradient-to-br from-[#3F51B5] to-[#E91E63] rounded-lg md-elevation-4 p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Start This Project?</h2>
          <p className="text-lg mb-6 opacity-90">
            Create your personal project workspace with notes, checklists, and saved service providers
          </p>
          <Button
            onClick={handleStartProject}
            size="lg"
            className="bg-white text-[#3F51B5] hover:bg-gray-100 md-ripple md-elevation-4"
          >
            <Target className="w-5 h-5 mr-2" />
            Start This Project
          </Button>
          <p className="mt-4 text-sm opacity-75">
            {user ? "Create your project plan and connect with local businesses" : "Sign in to start planning your project"}
          </p>
        </div>
      </div>
    </div>
  );
}
