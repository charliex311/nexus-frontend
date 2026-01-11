import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, Briefcase, Loader2, CheckCircle, Clock, Heart, Building, 
  Phone, Mail, MapPin, Calendar, DollarSign, MessageSquare, XCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function MyContractors() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('open'); // 'open', 'requests', 'past'
  const [showConfirmCompletion, setShowConfirmCompletion] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
        } else {
          window.location.href = '/Login';
        }
      } catch (error) {
        console.log("User not logged in");
        window.location.href = '/Login';
      }
    };
    loadUser();
  }, []);

  // Get customer's transactions (open jobs)
  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['my-transactions', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Transaction.filter({ 
        customer_email: user.email 
      }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  // Get customer's service requests (leads)
  const { data: requests, isLoading: requestsLoading } = useQuery({
    queryKey: ['my-requests', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Lead.filter({ 
        customer_email: user.email 
      }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  // Get favorite providers
  const { data: favorites, isLoading: favoritesLoading } = useQuery({
    queryKey: ['my-favorites', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Favorite.filter({ 
        created_by: user.email 
      }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const confirmCompletionMutation = useMutation({
    mutationFn: ({ transactionId }) => base44.entities.Transaction.update(transactionId, {
      customer_confirmed: true,
      completed_date: new Date().toISOString()
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-transactions'] });
      setShowConfirmCompletion(null);
    },
  });

  const handleConfirmCompletion = (transactionId) => {
    confirmCompletionMutation.mutate({ transactionId });
  };

  const openJobs = transactions.filter(t => 
    t.payment_status === 'paid' && (!t.provider_confirmed || !t.customer_confirmed)
  );
  const pastJobs = transactions.filter(t => 
    t.provider_confirmed && t.customer_confirmed
  );
  const activeRequests = requests.filter(r => 
    r.status === 'provider_selected' || r.status === 'pending'
  );

  if (!user) {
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
          onClick={() => navigate(createPageUrl("Directory"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#3F51B520' }}
            >
              <Briefcase className="w-8 h-8" style={{ color: '#3F51B5' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                My Contractors
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Manage your service requests and active jobs
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="text-2xl font-bold text-blue-800 mb-1">
                {openJobs.length}
              </div>
              <div className="text-sm font-medium text-blue-700">
                Open Jobs
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-800 mb-1">
                {activeRequests.length}
              </div>
              <div className="text-sm font-medium text-yellow-700">
                Active Requests
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="text-2xl font-bold text-green-800 mb-1">
                {pastJobs.length}
              </div>
              <div className="text-sm font-medium text-green-700">
                Completed Jobs
              </div>
            </div>

            <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
              <div className="text-2xl font-bold text-pink-800 mb-1">
                {favorites.length}
              </div>
              <div className="text-sm font-medium text-pink-700">
                Favorite Providers
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b">
            <button
              onClick={() => setActiveTab('open')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'open'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Open Jobs
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'requests'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Service Requests
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'past'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Past Jobs
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'favorites'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Favorites
            </button>
          </div>
        </div>

        {/* Open Jobs */}
        {activeTab === 'open' && (
          <div className="space-y-4">
            {openJobs.length > 0 ? (
              openJobs.map((job) => (
                <div key={job.id} className="bg-white rounded-lg md-elevation-2 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-medium mb-2">{job.company_name}</h3>
                      <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.service_description}
                      </p>
                      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-medium">${job.total_amount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Started {format(new Date(job.created_date), 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {job.provider_confirmed && !job.customer_confirmed && (
                        <Button
                          onClick={() => setShowConfirmCompletion(job.id)}
                          style={{ backgroundColor: '#4CAF50', color: 'white' }}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Confirm Completion
                        </Button>
                      )}
                      {!job.provider_confirmed && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>

                  {job.provider_confirmed && !job.customer_confirmed && (
                    <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                      <p className="text-sm text-green-800">
                        <strong>Provider marked as complete.</strong> Please review the work and confirm completion.
                      </p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
                <Briefcase className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                <h3 className="text-xl font-medium mb-2">No open jobs</h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Your active jobs will appear here
                </p>
              </div>
            )}
          </div>
        )}

        {/* Service Requests */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {activeRequests.length > 0 ? (
              activeRequests.map((request) => (
                <div key={request.id} className="bg-white rounded-lg md-elevation-2 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-medium">{request.service_type}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          request.status === 'provider_selected' ? 'bg-yellow-100 text-yellow-800' :
                          request.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          request.status === 'declined' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {request.status === 'provider_selected' ? 'Waiting Response' : request.status}
                        </span>
                      </div>
                      {request.company_name && request.company_name !== 'Lead Pool' && (
                        <p className="text-sm mb-2" style={{ color: 'var(--md-text-primary)' }}>
                          Provider: <strong>{request.company_name}</strong>
                        </p>
                      )}
                      <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {request.project_description}
                      </p>
                      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{request.location}</span>
                        </div>
                        {request.budget_range && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            <span>{request.budget_range}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Submitted {format(new Date(request.created_date), 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {request.status === 'provider_selected' && request.response_deadline && (
                    <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
                      <div className="flex items-center gap-2 text-sm text-yellow-800">
                        <Clock className="w-4 h-4" />
                        <span>
                          Provider has until {format(new Date(request.response_deadline), 'MMM d, h:mm a')} to respond
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                <h3 className="text-xl font-medium mb-2">No active requests</h3>
                <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                  Submit a service request to get started
                </p>
                <Button
                  onClick={() => navigate(createPageUrl("FindContractor"))}
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  Find a Contractor
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Past Jobs */}
        {activeTab === 'past' && (
          <div className="space-y-4">
            {pastJobs.length > 0 ? (
              pastJobs.map((job) => (
                <div key={job.id} className="bg-white rounded-lg md-elevation-2 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-medium">{job.company_name}</h3>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Completed
                        </span>
                      </div>
                      <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.service_description}
                      </p>
                      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-medium">${job.total_amount}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Completed {format(new Date(job.completed_date), 'MMM d, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
                <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                <h3 className="text-xl font-medium mb-2">No completed jobs yet</h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Your completed jobs will appear here
                </p>
              </div>
            )}
          </div>
        )}

        {/* Favorites */}
        {activeTab === 'favorites' && (
          <div className="grid md:grid-cols-3 gap-6">
            {favorites.length > 0 ? (
              favorites.map((favorite) => (
                <div
                  key={favorite.id}
                  onClick={() => navigate(createPageUrl(`ListingDetail?id=${favorite.listing_id}`))}
                  className="bg-white rounded-lg md-elevation-2 p-6 cursor-pointer hover:md-elevation-4 md-transition"
                >
                  {favorite.logo_url ? (
                    <img
                      src={favorite.logo_url}
                      alt={favorite.company_name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                  ) : (
                    <div 
                      className="w-full h-32 flex items-center justify-center rounded-lg mb-4"
                      style={{ backgroundColor: '#E91E6320' }}
                    >
                      <Building className="w-12 h-12" style={{ color: '#E91E63' }} />
                    </div>
                  )}
                  <h3 className="text-lg font-medium mb-2">{favorite.company_name}</h3>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    {favorite.category}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-sm" style={{ color: '#E91E63' }}>
                    <Heart className="w-4 h-4" fill="#E91E63" />
                    <span>Saved</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 bg-white rounded-lg md-elevation-2 p-12 text-center">
                <Heart className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                <h3 className="text-xl font-medium mb-2">No favorites yet</h3>
                <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                  Save your favorite contractors for easy access
                </p>
                <Button
                  onClick={() => navigate(createPageUrl("Directory"))}
                  style={{ backgroundColor: '#E91E63', color: 'white' }}
                >
                  Browse Directory
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Confirm Completion Modal */}
        {showConfirmCompletion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg md-elevation-8 p-6 max-w-md w-full">
              <h3 className="text-xl font-medium mb-4">Confirm Job Completion</h3>
              <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                Are you satisfied with the work? Once you confirm, the contractor will receive payment within 2-3 business days.
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => handleConfirmCompletion(showConfirmCompletion)}
                  disabled={confirmCompletionMutation.isPending}
                  className="flex-1"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  {confirmCompletionMutation.isPending ? 'Confirming...' : 'Confirm'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmCompletion(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}