import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Search, Briefcase, MapPin, DollarSign, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function JobSearch({ embedded = false }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['all-jobs'],
    queryFn: async () => {
      return await base44.entities.Job.filter({ active: true }, '-created_date');
    },
    initialData: [],
  });

  const filteredJobs = jobs.filter(job => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      job.job_title?.toLowerCase().includes(query) ||
      job.company_name?.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query)
    );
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
          <div className="flex items-center gap-3 mb-6">
            <Search className="w-12 h-12" style={{ color: '#FF9800' }} />
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Job Search
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Find job opportunities in your area
              </p>
            </div>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title, company, or location..."
              className="pl-10"
            />
          </div>

          {filteredJobs.length > 0 ? (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => navigate(createPageUrl(`ListingJobs?id=${job.listing_id}`))}
                  className="bg-gray-50 rounded-lg p-6 hover:md-elevation-2 md-transition cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-medium mb-1">{job.job_title}</h3>
                      <p className="text-sm font-medium mb-2" style={{ color: '#FF9800' }}>
                        {job.company_name}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {job.job_type}
                    </span>
                  </div>

                  {job.description && (
                    <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                      {job.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {job.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{job.location}</span>
                      </div>
                    )}
                    {job.salary_range && (
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        <span>{job.salary_range}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>Posted {format(new Date(job.created_date), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
              <h3 className="text-xl font-medium mb-2">No jobs found</h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {searchQuery ? 'Try adjusting your search' : 'Check back later for new opportunities'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}