import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Briefcase, Loader2, Save, Plus, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageJobs() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  
  const [formData, setFormData] = useState({
    job_title: "",
    job_type: "Full-time",
    location: "",
    remote: false,
    salary_range: "",
    description: "",
    requirements: "",
    benefits: "",
    application_url: "",
    application_email: "",
    expires_date: "",
    active: true
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['jobs', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Job.filter({ listing_id: listingId }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  const createJobMutation = useMutation({
    mutationFn: (data) => base44.entities.Job.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', listingId] });
      resetForm();
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Job.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', listingId] });
      resetForm();
    },
  });

  const deleteJobMutation = useMutation({
    mutationFn: (id) => base44.entities.Job.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', listingId] });
    },
  });

  const resetForm = () => {
    setFormData({
      job_title: "",
      job_type: "Full-time",
      location: "",
      remote: false,
      salary_range: "",
      description: "",
      requirements: "",
      benefits: "",
      application_url: "",
      application_email: "",
      expires_date: "",
      active: true
    });
    setShowForm(false);
    setEditingJob(null);
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData({
      job_title: job.job_title || "",
      job_type: job.job_type || "Full-time",
      location: job.location || "",
      remote: job.remote || false,
      salary_range: job.salary_range || "",
      description: job.description || "",
      requirements: job.requirements || "",
      benefits: job.benefits || "",
      application_url: job.application_url || "",
      application_email: job.application_email || "",
      expires_date: job.expires_date || "",
      active: job.active !== undefined ? job.active : true
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const jobData = {
      ...formData,
      listing_id: listingId,
      company_name: listing.company_name
    };

    if (editingJob) {
      updateJobMutation.mutate({ id: editingJob.id, data: jobData });
    } else {
      createJobMutation.mutate(jobData);
    }
  };

  if (listingLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3F51B520' }}
              >
                <Briefcase className="w-8 h-8" style={{ color: '#3F51B5' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Job Listings
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="md-ripple"
              style={{ backgroundColor: '#3F51B5', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Job
            </Button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="border-t pt-6 space-y-4">
              <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                {editingJob ? 'Edit Job' : 'New Job Listing'}
              </h3>

              <div>
                <label className="block text-sm font-medium mb-2">Job Title *</label>
                <Input
                  value={formData.job_title}
                  onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                  required
                  placeholder="e.g., Sales Manager"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Job Type *</label>
                  <select
                    value={formData.job_type}
                    onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                    required
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Temporary">Temporary</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Los Angeles, CA"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.remote}
                      onChange={(e) => setFormData({ ...formData, remote: e.target.checked })}
                    />
                    <span>Remote Position</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Salary Range</label>
                  <Input
                    value={formData.salary_range}
                    onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                    placeholder="e.g., $50k-$70k"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Job Description *</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  className="h-32"
                  placeholder="Describe the role and responsibilities..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Requirements</label>
                <Textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  className="h-24"
                  placeholder="List required skills and qualifications..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Benefits</label>
                <Textarea
                  value={formData.benefits}
                  onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                  className="h-24"
                  placeholder="Health insurance, 401k, PTO, etc..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Application URL</label>
                  <Input
                    value={formData.application_url}
                    onChange={(e) => setFormData({ ...formData, application_url: e.target.value })}
                    placeholder="https://apply.yoursite.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Application Email</label>
                  <Input
                    type="email"
                    value={formData.application_email}
                    onChange={(e) => setFormData({ ...formData, application_email: e.target.value })}
                    placeholder="jobs@company.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Expires Date</label>
                <Input
                  type="date"
                  value={formData.expires_date}
                  onChange={(e) => setFormData({ ...formData, expires_date: e.target.value })}
                />
              </div>

              <div>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  />
                  <span>Active (visible to job seekers)</span>
                </label>
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createJobMutation.isPending || updateJobMutation.isPending}
                  className="md-ripple"
                  style={{ backgroundColor: '#3F51B5', color: 'white' }}
                >
                  {(createJobMutation.isPending || updateJobMutation.isPending) ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {editingJob ? 'Update Job' : 'Create Job'}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>

        {jobsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3F51B5' }} />
          </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg md-elevation-2 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                        {job.job_title}
                      </h3>
                      {!job.active && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
                          Inactive
                        </span>
                      )}
                      {job.remote && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: '#3F51B520', color: '#3F51B5' }}>
                          Remote
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <span>{job.job_type}</span>
                      {job.location && <span>• {job.location}</span>}
                      {job.salary_range && <span>• {job.salary_range}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(job)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (confirm('Delete this job listing?')) {
                          deleteJobMutation.mutate(job.id);
                        }
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                  {job.description}
                </p>

                <div className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                  Posted {format(new Date(job.created_date), 'MMM d, yyyy')}
                  {job.expires_date && ` • Expires ${format(new Date(job.expires_date), 'MMM d, yyyy')}`}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#3F51B520' }}
            >
              <Briefcase className="w-12 h-12" style={{ color: '#3F51B5' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No job listings yet
            </h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              Post job openings to attract talented candidates
            </p>
            <Button
              onClick={() => setShowForm(true)}
              className="md-ripple"
              style={{ backgroundColor: '#3F51B5', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Post Your First Job
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}