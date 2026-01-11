import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  Loader2,
  Save,
  CheckCircle,
  Plus,
  Trash2,
  Building,
  Upload,
  Target,
  Calendar,
  DollarSign,
  MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ManageUserProject() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [userProjectId, setUserProjectId] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [projectTemplateId, setProjectTemplateId] = useState(null);
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);

  const [formData, setFormData] = useState({
    notes: "",
    checklist: [],
    saved_providers: [],
    status: "planning",
    posted_to_local: false,
    budget: "",
    timeline: "",
    location: "",
    description: ""
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const newParam = urlParams.get('new');
    const templateId = urlParams.get('projectId');

    console.log('ManageUserProject - URL Params:', { id, newParam, templateId });

    setUserProjectId(id);
    setIsNew(newParam === 'true');
    setProjectTemplateId(templateId);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          console.log('ManageUserProject - User loaded:', response.data);
          setUser(response.data);
        }
      } catch (error) {
        console.error('ManageUserProject - Error loading user:', error);
      } finally {
        setUserLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: projectTemplate, isLoading: templateLoading, error: templateError } = useQuery({
    queryKey: ['project-template', projectTemplateId],
    queryFn: async () => {
      console.log('ManageUserProject - Fetching project template with ID:', projectTemplateId);
      const projects = await base44.entities.Project.list();
      console.log('ManageUserProject - All projects:', projects);
      const template = projects.find(p => p.id === projectTemplateId);
      console.log('ManageUserProject - Found project template:', template);
      if (!template) {
        throw new Error('Project template not found');
      }
      return template;
    },
    enabled: isNew && !!projectTemplateId,
    retry: false
  });

  const { data: userProject, isLoading: userProjectLoading } = useQuery({
    queryKey: ['user-project', userProjectId],
    queryFn: async () => {
      const projects = await base44.entities.UserProject.list();
      return projects.find(p => p.id === userProjectId);
    },
    enabled: !isNew && !!userProjectId,
  });

  const { data: bids, isLoading: bidsLoading } = useQuery({
    queryKey: ['project-bids', userProjectId],
    queryFn: async () => {
      if (!userProjectId) return [];
      return await base44.entities.ProjectBid.filter({ user_project_id: userProjectId }, '-created_date');
    },
    enabled: !!userProjectId && !isNew,
    initialData: [],
  });

  useEffect(() => {
    if (isNew && projectTemplate && user) {
      console.log('ManageUserProject - Setting form data for new project:', projectTemplate.title);
      setFormData({
        notes: "",
        checklist: [],
        saved_providers: [],
        status: "planning",
        posted_to_local: false,
        budget: "",
        timeline: "",
        location: "",
        description: projectTemplate.description || ""
      });
    } else if (userProject) {
      setFormData({
        notes: userProject.notes || "",
        checklist: userProject.checklist || [],
        saved_providers: userProject.saved_providers || [],
        status: userProject.status || "planning",
        posted_to_local: userProject.posted_to_local || false,
        budget: userProject.budget || "",
        timeline: userProject.timeline || "",
        location: userProject.location || "",
        description: userProject.description || ""
      });
    }
  }, [projectTemplate, userProject, user, isNew]);

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.UserProject.create(data),
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ['my-user-projects'] });
      queryClient.invalidateQueries({ queryKey: ['my-projects-for-save'] });
      navigate(createPageUrl(`ManageUserProject?id=${newProject.id}`));
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.UserProject.update(userProjectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-project', userProjectId] });
      queryClient.invalidateQueries({ queryKey: ['my-user-projects'] });
      queryClient.invalidateQueries({ queryKey: ['my-projects-for-save'] });
      queryClient.invalidateQueries({ queryKey: ['local-projects'] });
    },
  });

  const awardBidMutation = useMutation({
    mutationFn: async ({ bidId, projectId }) => {
      const bid = bids.find(b => b.id === bidId);

      await base44.entities.ProjectBid.update(bidId, {
        status: 'awarded',
        bid_fee_status: 'kept'
      });

      const otherBids = bids.filter(b => b.id !== bidId);
      for (const otherBid of otherBids) {
        await base44.entities.ProjectBid.update(otherBid.id, {
          status: 'rejected',
          bid_fee_status: 'refunded'
        });
      }

      await base44.entities.UserProject.update(projectId, {
        winning_bid_id: bidId,
        awarded_to: bid.company_name,
        status: 'active'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-bids'] });
      queryClient.invalidateQueries({ queryKey: ['user-project', userProjectId] });
    },
  });

  const handleSave = (e) => {
    if (e) e.preventDefault();

    if (isNew && projectTemplate && user) {
      createProjectMutation.mutate({
        project_id: projectTemplate.id,
        project_title: projectTemplate.title,
        project_icon: projectTemplate.icon,
        customer_name: user.full_name || user.email,
        customer_email: user.email,
        ...formData
      });
    } else if (userProjectId) {
      updateProjectMutation.mutate(formData);
    }
  };

  const handlePostToLocal = () => {
    if (isNew && projectTemplate && user) {
      createProjectMutation.mutate({
        project_id: projectTemplate.id,
        project_title: projectTemplate.title,
        project_icon: projectTemplate.icon,
        customer_name: user.full_name || user.email,
        customer_email: user.email,
        ...formData,
        posted_to_local: true
      });
    } else if (userProjectId) {
      updateProjectMutation.mutate({ ...formData, posted_to_local: true });
    }
  };

  const addChecklistItem = () => {
    setFormData({
      ...formData,
      checklist: [...formData.checklist, { item: "", completed: false }]
    });
  };

  const updateChecklistItem = (index, field, value) => {
    const updated = [...formData.checklist];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, checklist: updated });
  };

  const removeChecklistItem = (index) => {
    setFormData({
      ...formData,
      checklist: formData.checklist.filter((_, i) => i !== index)
    });
  };

  const removeSavedProvider = (index) => {
    setFormData({
      ...formData,
      saved_providers: formData.saved_providers.filter((_, i) => i !== index)
    });
  };

  // Check loading states
  console.log('ManageUserProject - Loading states:', {
    userLoading,
    templateLoading,
    userProjectLoading,
    isNew,
    hasUser: !!user,
    hasTemplate: !!projectTemplate,
    hasUserProject: !!userProject,
    templateError,
    projectTemplateId
  });

  // Show loading while user is loading
  if (userLoading) {
    console.log('ManageUserProject - Waiting for user to load...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  // If user not loaded, redirect to login
  if (!user) {
    console.log('ManageUserProject - No user, redirecting to login...');
    window.location.href = '/Login';
    return null;
  }

  // For new projects, wait for template to load
  if (isNew && templateLoading) {
    console.log('ManageUserProject - Loading project template...');
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin mb-4" style={{ color: 'var(--md-primary)' }} />
        <p style={{ color: 'var(--md-text-secondary)' }}>Loading project template...</p>
      </div>
    );
  }

  // For existing projects, wait for user project to load
  if (!isNew && userProjectLoading) {
    console.log('ManageUserProject - Loading user project...');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  // For new projects, if template not found after loading, show error
  if (isNew && !projectTemplate && !templateLoading) {
    console.log('ManageUserProject - Template not found! ProjectTemplateId:', projectTemplateId);
    console.log('ManageUserProject - Template error:', templateError);
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <Target className="w-20 h-20 mb-4" style={{ color: 'var(--md-text-secondary)' }} />
        <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
          Project template not found
        </h2>
        <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
          The project template you're trying to start doesn't exist or has been removed.
        </p>
        <Button onClick={() => navigate(createPageUrl("Projects"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>
      </div>
    );
  }

  // For existing projects, if user project not found, show error
  if (!isNew && !userProject) {
    console.log('ManageUserProject - User project not found!');
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Project not found
        </h2>
        <Button onClick={() => navigate(createPageUrl("ProfileManagement"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Account Management
        </Button>
      </div>
    );
  }

  const projectTitle = isNew ? projectTemplate?.title : userProject?.project_title;
  const projectIcon = isNew ? projectTemplate?.icon : userProject?.project_icon;
  const backToProjectId = isNew ? projectTemplateId : userProject?.project_id;

  console.log('ManageUserProject - Rendering with:', { projectTitle, projectIcon, backToProjectId, isNew });

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => {
            if (backToProjectId) {
              navigate(createPageUrl(`ProjectDetail?id=${backToProjectId}`));
            } else {
              navigate(createPageUrl("Projects"));
            }
          }}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Project
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="text-5xl">{projectIcon || '📋'}</div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                {projectTitle} Project Details
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {isNew ? 'Create your project plan' : 'Manage your project'}
              </p>
            </div>
          </div>

          {/* Project Details Section */}
          <div className="space-y-6 mb-8">
            <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Project Details
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Budget Range</label>
                <Input
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="e.g., $1,000 - $5,000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Timeline</label>
                <Input
                  value={formData.timeline}
                  onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                  placeholder="e.g., 2-4 weeks"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="City, State"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Project Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your project in detail..."
                className="h-32"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border bg-white"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Notes Section */}
          <div className="mb-8 border-t pt-6">
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Notes
            </h2>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add notes about your project..."
              className="h-32"
            />
          </div>

          {/* Checklist Section */}
          <div className="mb-8 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Checklist
              </h2>
              <Button
                variant="outline"
                onClick={addChecklistItem}
                className="md-ripple"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {formData.checklist.map((item, index) => (
                <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={(e) => updateChecklistItem(index, 'completed', e.target.checked)}
                    className="w-5 h-5"
                  />
                  <Input
                    value={item.item}
                    onChange={(e) => updateChecklistItem(index, 'item', e.target.value)}
                    placeholder="Item description..."
                    className="flex-1"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => removeChecklistItem(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {formData.checklist.length === 0 && (
                <p className="text-center py-6" style={{ color: 'var(--md-text-secondary)' }}>
                  No checklist items yet. Click "Add Item" to get started.
                </p>
              )}
            </div>
          </div>

          {/* Saved Providers Section */}
          <div className="mb-8 border-t pt-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Saved Service Providers
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                  Save businesses to your project by clicking the "Add to Project" button on any business profile
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate(createPageUrl("Directory"))}
                className="md-ripple"
              >
                <Building className="w-4 h-4 mr-2" />
                Browse Businesses
              </Button>
            </div>

            <div className="space-y-3">
              {formData.saved_providers.map((provider, index) => (
                <div key={index} className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg">
                  {provider.logo_url ? (
                    <img
                      src={provider.logo_url}
                      alt={provider.company_name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Building className="w-6 h-6 text-blue-600" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium">{provider.company_name}</h3>
                    <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      {provider.category}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(createPageUrl(`ListingDetail?id=${provider.listing_id}`))}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => removeSavedProvider(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {formData.saved_providers.length === 0 && (
                <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed">
                  <Building className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--md-text-secondary)' }} />
                  <p className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    No saved providers yet
                  </p>
                  <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                    Browse businesses and click "Add to Project" to save them here
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => navigate(createPageUrl("Directory"))}
                    className="md-ripple"
                  >
                    Browse Businesses
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Bids Section (only show if project is posted) */}
          {!isNew && userProject?.posted_to_local && (
            <div className="mb-8 border-t pt-6">
              <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Received Bids ({bids.length})
              </h2>

              {bids.length > 0 ? (
                <div className="space-y-4">
                  {bids.map((bid) => (
                    <div key={bid.id} className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-medium mb-2">{bid.company_name}</h3>
                          <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              <span className="font-medium">${bid.bid_amount}</span>
                            </div>
                            {bid.estimated_timeline && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{bid.estimated_timeline}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        {bid.status === 'pending' && !userProject.winning_bid_id && (
                          <Button
                            onClick={() => awardBidMutation.mutate({ bidId: bid.id, projectId: userProject.id })}
                            disabled={awardBidMutation.isPending}
                            style={{ backgroundColor: '#4CAF50', color: 'white' }}
                          >
                            {awardBidMutation.isPending ? 'Awarding...' : 'Award Bid'}
                          </Button>
                        )}
                        {bid.status === 'awarded' && (
                          <span className="px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            ✓ Awarded
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-medium mb-2">Proposal:</h4>
                        <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          {bid.proposal}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-6" style={{ color: 'var(--md-text-secondary)' }}>
                  No bids received yet.
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <Button
              onClick={handleSave}
              disabled={createProjectMutation.isPending || updateProjectMutation.isPending}
              className="md-ripple"
              style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
            >
              {(createProjectMutation.isPending || updateProjectMutation.isPending) ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Project
                </>
              )}
            </Button>

            {!formData.posted_to_local && !userProject?.winning_bid_id && (
              <Button
                onClick={handlePostToLocal}
                disabled={createProjectMutation.isPending || updateProjectMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                {(createProjectMutation.isPending || updateProjectMutation.isPending) ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Add to Service Provider Network
                  </>
                )}
              </Button>
            )}

            {((isNew && formData.posted_to_local) || (!isNew && formData.posted_to_local)) && (
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  Posted to Service Provider Network
                </span>
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl("ProfileManagement"))}
            >
              Cancel
            </Button>
          </div>

          {!formData.posted_to_local && (
            <div className="mt-4 bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> Click "Add to Service Provider Network" to allow local businesses to bid on your project. Each bid costs them $10, and you can review all proposals before choosing.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}