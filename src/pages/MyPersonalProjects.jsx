import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Target, Plus, DollarSign, Calendar, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MyPersonalProjects({ embedded = false }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const response = await authService.me();
      if (response.success && response.data) {
        setUser(response.data);
      }
    };
    loadUser();
  }, []);

  const { data: myProjects, isLoading } = useQuery({
    queryKey: ['my-user-projects', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.UserProject.filter({ customer_email: user.email }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className={embedded ? "" : "min-h-screen bg-gray-50 p-4 md:p-8"}>
      <div className={embedded ? "" : "max-w-6xl mx-auto"}>
        {!embedded && (
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl("ProfileManagement"))}
            className="mb-6 md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Account
          </Button>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Target className="w-12 h-12" style={{ color: '#4CAF50' }} />
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  My Projects
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Manage your active and completed projects
                </p>
              </div>
            </div>
            <Button
              onClick={() => navigate(createPageUrl("Projects"))}
              className="md-ripple"
              style={{ backgroundColor: '#4CAF50', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Start New Project
            </Button>
          </div>

          {myProjects.length > 0 ? (
            <div className="space-y-4">
              {myProjects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => navigate(createPageUrl(`ManageUserProject?id=${project.id}`))}
                  className="bg-gray-50 rounded-lg p-6 hover:md-elevation-2 md-transition cursor-pointer"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{project.project_icon || '📋'}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                          {project.project_title}
                        </h3>
                        <div className="flex items-center gap-2">
                          {project.posted_to_local && (
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Posted to Local
                            </span>
                          )}
                          <span 
                            className="px-3 py-1 rounded-full text-xs font-medium"
                            style={{ 
                              backgroundColor: 
                                project.status === 'active' ? '#4CAF5020' : 
                                project.status === 'completed' ? '#9C27B020' : '#3F51B520',
                              color: 
                                project.status === 'active' ? '#4CAF50' : 
                                project.status === 'completed' ? '#9C27B0' : '#3F51B5'
                            }}
                          >
                            {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                          </span>
                        </div>
                      </div>

                      {project.description && (
                        <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                          {project.description}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {project.budget && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            <span>{project.budget}</span>
                          </div>
                        )}
                        {project.timeline && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{project.timeline}</span>
                          </div>
                        )}
                        {project.saved_providers && project.saved_providers.length > 0 && (
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            <span>{project.saved_providers.length} saved providers</span>
                          </div>
                        )}
                      </div>

                      {project.awarded_to && (
                        <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                          <p className="text-sm text-green-800">
                            <strong>Awarded to:</strong> {project.awarded_to}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
              <h3 className="text-xl font-medium mb-2">No projects yet</h3>
              <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                Start your first project and connect with local businesses
              </p>
              <Button
                onClick={() => navigate(createPageUrl("Projects"))}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Browse Projects
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}