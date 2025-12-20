import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Briefcase, MapPin, DollarSign, Calendar, ExternalLink, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function ListingJobs() {
  const navigate = useNavigate();
  const [listingId, setListingId] = useState(null);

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
    queryKey: ['listing-jobs', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Job.filter({ 
        listing_id: listingId,
        active: true 
      }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  if (listingLoading || jobsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
          Business not found
        </h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ListingDetail?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Profile
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            {listing.logo_url ? (
              <img
                src={listing.logo_url}
                alt={listing.company_name}
                className="w-16 h-16 rounded-lg object-cover md-elevation-2"
              />
            ) : (
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3F51B520' }}
              >
                <Briefcase className="w-8 h-8" style={{ color: '#3F51B5' }} />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Careers at {listing.company_name}
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {jobs.length} {jobs.length === 1 ? 'opening' : 'openings'} available
              </p>
            </div>
          </div>
        </div>

        {jobs.length > 0 ? (
          <div className="space-y-6">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-lg md-elevation-2 p-8">
                <div className="mb-6">
                  <div className="flex items-start justify-between mb-3">
                    <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                      {job.job_title}
                    </h2>
                    {job.remote && (
                      <span 
                        className="px-3 py-1 rounded-full text-sm font-medium"
                        style={{ backgroundColor: '#3F51B520', color: '#3F51B5' }}
                      >
                        Remote
                      </span>
                    )}
                  </div>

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

                <div className="space-y-6 mb-6">
                  <div>
                    <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                      Job Description
                    </h3>
                    <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                      {job.description}
                    </p>
                  </div>

                  {job.requirements && (
                    <div>
                      <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                        Requirements
                      </h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.requirements}
                      </p>
                    </div>
                  )}

                  {job.benefits && (
                    <div>
                      <h3 className="text-lg font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
                        Benefits
                      </h3>
                      <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.benefits}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-6 border-t">
                  {job.application_url && (
                    <Button
                      onClick={() => window.open(job.application_url, '_blank')}
                      className="md-ripple"
                      style={{ backgroundColor: '#3F51B5', color: 'white' }}
                    >
                      Apply Now
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                  {job.application_email && (
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = `mailto:${job.application_email}`}
                      className="md-ripple"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Email Application
                    </Button>
                  )}
                  {!job.application_url && !job.application_email && listing.email && (
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = `mailto:${listing.email}?subject=Application for ${job.job_title}`}
                      className="md-ripple"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Contact Company
                    </Button>
                  )}
                </div>

                {job.expires_date && (
                  <p className="text-xs mt-4" style={{ color: 'var(--md-text-secondary)' }}>
                    Application deadline: {format(new Date(job.expires_date), 'MMMM d, yyyy')}
                  </p>
                )}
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
              No Current Openings
            </h3>
            <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
              There are no active job postings at this time. Check back later for opportunities.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}