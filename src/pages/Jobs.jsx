import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Loader2, Briefcase, MapPin, DollarSign, Calendar, Search, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export default function Jobs() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [remoteFilter, setRemoteFilter] = useState("all");

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['all-jobs'],
    queryFn: async () => {
      return await base44.entities.Job.filter({ active: true }, '-created_date');
    },
    initialData: [],
  });

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = !searchQuery || 
      job.job_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesJobType = jobTypeFilter === "all" || job.job_type === jobTypeFilter;
    const matchesRemote = remoteFilter === "all" || 
      (remoteFilter === "remote" && job.remote) ||
      (remoteFilter === "onsite" && !job.remote);
    
    return matchesSearch && matchesJobType && matchesRemote;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Briefcase className="w-12 h-12" style={{ color: '#3F51B5' }} />
            <h1 className="text-4xl md:text-5xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              Local Job Openings
            </h1>
          </div>
          <p className="text-xl" style={{ color: 'var(--md-text-secondary)' }}>
            Browse career opportunities from local businesses in your community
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
                placeholder="Search jobs by title, company, or keywords..."
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border bg-white"
              >
                <option value="all">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Temporary">Temporary</option>
                <option value="Internship">Internship</option>
              </select>

              <select
                value={remoteFilter}
                onChange={(e) => setRemoteFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border bg-white"
              >
                <option value="all">All Locations</option>
                <option value="remote">Remote</option>
                <option value="onsite">On-site</option>
              </select>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3F51B5' }} />
          </div>
        ) : filteredJobs.length > 0 ? (
          <div className="space-y-4">
            <div className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Showing {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}
            </div>
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => navigate(createPageUrl(`ListingJobs?id=${job.listing_id}`))}
                className="bg-white rounded-lg md-elevation-2 p-6 hover:md-elevation-8 md-transition cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                        {job.job_title}
                      </h3>
                      {job.remote && (
                        <span 
                          className="px-3 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: '#3F51B520', color: '#3F51B5' }}
                        >
                          Remote
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                      <span className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                        {job.company_name}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                  {job.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    <span>{job.job_type}</span>
                  </div>
                  {job.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{job.location}</span>
                    </div>
                  )}
                  {job.salary_range && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      <span>{job.salary_range}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Posted {format(new Date(job.created_date), 'MMM d, yyyy')}</span>
                  </div>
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
              No jobs found
            </h3>
            <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
              {searchQuery 
                ? "Try adjusting your search or filters"
                : "Check back soon for new job opportunities"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}