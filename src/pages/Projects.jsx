import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Loader2, 
  Search, 
  ArrowRight,
  Clock,
  DollarSign,
  Target,
  Briefcase,
  ChevronDown,
  FolderOpen
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Projects() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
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

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const allProjects = await base44.entities.Project.filter({ active: true });
      return allProjects;
    },
    initialData: [],
  });

  const { data: myProjects, isLoading: myProjectsLoading } = useQuery({
    queryKey: ['my-user-projects', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.UserProject.filter({ customer_email: user.email }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const filteredProjects = projects.filter(project => {
    const matchesSearch = !searchQuery || 
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDifficulty = difficultyFilter === "all" || project.difficulty === difficultyFilter;
    
    return matchesSearch && matchesDifficulty;
  });

  const activeProjects = myProjects.filter(p => p.status === 'planning' || p.status === 'active');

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
        {/* Top Bar with My Projects Button - ALWAYS VISIBLE AT TOP RIGHT */}
        {user && (
          <div className="flex justify-end mb-6">
            {myProjects.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="lg"
                    className="md-ripple md-elevation-4"
                    style={{ 
                      backgroundColor: 'var(--md-primary)',
                      color: 'white'
                    }}
                  >
                    <Briefcase className="w-5 h-5 mr-2" />
                    My Active Projects ({activeProjects.length})
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 md-elevation-8 max-h-96 overflow-y-auto">
                  <div className="px-3 py-2 text-sm font-medium border-b" style={{ color: 'var(--md-text-primary)' }}>
                    My Active Projects
                  </div>
                  {activeProjects.map((project) => (
                    <DropdownMenuItem
                      key={project.id}
                      onClick={() => navigate(createPageUrl(`ManageUserProject?id=${project.id}`))}
                      className="cursor-pointer py-3"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <span className="text-2xl">{project.project_icon || '📋'}</span>
                        <div className="flex-1">
                          <div className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                            {project.project_title}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span 
                              className="px-2 py-0.5 rounded-full text-xs font-medium"
                              style={{ 
                                backgroundColor: project.status === 'active' ? '#4CAF5020' : '#3F51B520',
                                color: project.status === 'active' ? '#4CAF50' : '#3F51B5'
                              }}
                            >
                              {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                            </span>
                            {project.posted_to_local && (
                              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                Posted
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => navigate(createPageUrl("ProfileManagement"))}
                    className="cursor-pointer py-3"
                  >
                    <span className="font-medium" style={{ color: 'var(--md-primary)' }}>
                      View All Projects
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate(createPageUrl("ProfileManagement"))}
                className="md-ripple"
              >
                <FolderOpen className="w-5 h-5 mr-2" />
                My Projects
              </Button>
            )}
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Start Your Next Project
          </h1>
          <p className="text-xl mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            Discover projects you can start with help from local businesses in your community
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg md-elevation-4 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={difficultyFilter === "all" ? "default" : "outline"}
                onClick={() => setDifficultyFilter("all")}
                className="md-ripple"
              >
                All
              </Button>
              <Button
                variant={difficultyFilter === "Easy" ? "default" : "outline"}
                onClick={() => setDifficultyFilter("Easy")}
                className="md-ripple"
              >
                Easy
              </Button>
              <Button
                variant={difficultyFilter === "Moderate" ? "default" : "outline"}
                onClick={() => setDifficultyFilter("Moderate")}
                className="md-ripple"
              >
                Moderate
              </Button>
              <Button
                variant={difficultyFilter === "Advanced" ? "default" : "outline"}
                onClick={() => setDifficultyFilter("Advanced")}
                className="md-ripple"
              >
                Advanced
              </Button>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => navigate(createPageUrl(`ProjectDetail?id=${project.id}`))}
                className="bg-white rounded-lg md-elevation-2 overflow-hidden hover:md-elevation-8 md-transition cursor-pointer"
              >
                {/* Project Image or Icon */}
                {project.image_url ? (
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={project.image_url} 
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div 
                    className="h-48 flex items-center justify-center text-6xl"
                    style={{ backgroundColor: '#3F51B520' }}
                  >
                    {project.icon || '🎯'}
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                      {project.title}
                    </h3>
                    {project.difficulty && (
                      <span 
                        className="px-3 py-1 rounded-full text-xs font-medium"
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

                  <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--md-text-secondary)' }}>
                    {project.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    {project.estimated_time && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <Clock className="w-4 h-4" />
                        <span>{project.estimated_time}</span>
                      </div>
                    )}
                    {project.estimated_cost && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <DollarSign className="w-4 h-4" />
                        <span>{project.estimated_cost}</span>
                      </div>
                    )}
                  </div>

                  {project.business_types && project.business_types.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                        Connects you with:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {project.business_types.slice(0, 3).map((type, index) => (
                          <span 
                            key={index}
                            className="px-2 py-1 rounded text-xs"
                            style={{ backgroundColor: '#3F51B515', color: '#3F51B5' }}
                          >
                            {type}
                          </span>
                        ))}
                        {project.business_types.length > 3 && (
                          <span 
                            className="px-2 py-1 rounded text-xs"
                            style={{ backgroundColor: '#3F51B515', color: '#3F51B5' }}
                          >
                            +{project.business_types.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full md-ripple"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(createPageUrl(`ProjectDetail?id=${project.id}`));
                    }}
                  >
                    View Project Details
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No projects found</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery 
                ? "Try adjusting your search or filters"
                : "Check back soon for new project ideas"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}