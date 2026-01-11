import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Loader2, Briefcase, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function MyPersonalContractors({ embedded = false }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('active'); // 'active', 'open', 'completed'

  useEffect(() => {
    const loadUser = async () => {
      const response = await authService.me();
      if (response.success && response.data) {
        setUser(response.data);
      }
    };
    loadUser();
  }, []);

  const { data: myRequests, isLoading: requestsLoading } = useQuery({
    queryKey: ['my-service-requests', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Lead.filter({ customer_email: user.email }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const { data: myTransactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['my-customer-transactions', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.Transaction.filter({ customer_email: user.email }, '-created_date');
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const activeRequests = myRequests?.filter(r => r.status === 'provider_selected' || r.status === 'pending') || [];
  const openJobs = myTransactions?.filter(t => t.payment_status === 'paid' && (!t.provider_confirmed || !t.customer_confirmed)) || [];
  const completedJobs = myTransactions?.filter(t => t.provider_confirmed && t.customer_confirmed) || [];

  const isLoading = requestsLoading || transactionsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  const currentData = activeTab === 'active' ? activeRequests : activeTab === 'open' ? openJobs : completedJobs;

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
            <Briefcase className="w-12 h-12" style={{ color: '#3F51B5' }} />
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                My Contractors
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Track your service requests and jobs
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b mb-6">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-6 py-3 font-medium border-b-2 md-transition ${
                activeTab === 'active'
                  ? 'border-[#3F51B5] text-[#3F51B5]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Active Requests ({activeRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('open')}
              className={`px-6 py-3 font-medium border-b-2 md-transition ${
                activeTab === 'open'
                  ? 'border-[#3F51B5] text-[#3F51B5]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Open Jobs ({openJobs.length})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-6 py-3 font-medium border-b-2 md-transition ${
                activeTab === 'completed'
                  ? 'border-[#3F51B5] text-[#3F51B5]'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Completed ({completedJobs.length})
            </button>
          </div>

          {/* Content */}
          {currentData.length > 0 ? (
            <div className="space-y-4">
              {activeTab === 'active' && activeRequests.map((request) => (
                <div key={request.id} className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-medium mb-1">{request.service_type}</h3>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {request.company_name}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      request.status === 'provider_selected' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {request.status === 'provider_selected' ? 'Provider Selected' : request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                    {request.project_description}
                  </p>
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    <Clock className="w-4 h-4" />
                    <span>Requested {format(new Date(request.created_date), 'MMM d, yyyy')}</span>
                  </div>
                </div>
              ))}

              {activeTab === 'open' && openJobs.map((job) => (
                <div key={job.id} className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-medium mb-1">{job.service_description}</h3>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.company_name}
                      </p>
                    </div>
                    <span className="text-xl font-bold" style={{ color: '#4CAF50' }}>
                      ${job.total_amount}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    <span>Provider Confirmed: {job.provider_confirmed ? '✓' : '✗'}</span>
                    <span>Customer Confirmed: {job.customer_confirmed ? '✓' : '✗'}</span>
                  </div>
                </div>
              ))}

              {activeTab === 'completed' && completedJobs.map((job) => (
                <div key={job.id} className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-medium mb-1">{job.service_description}</h3>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {job.company_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-bold block" style={{ color: '#4CAF50' }}>
                        ${job.total_amount}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                        Completed
                      </span>
                    </div>
                  </div>
                  {job.completed_date && (
                    <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <CheckCircle className="w-4 h-4" />
                      <span>Completed {format(new Date(job.completed_date), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
              <h3 className="text-xl font-medium mb-2">
                No {activeTab === 'active' ? 'active requests' : activeTab === 'open' ? 'open jobs' : 'completed jobs'} yet
              </h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {activeTab === 'active' && 'Request services to see them here'}
                {activeTab === 'open' && 'Jobs in progress will appear here'}
                {activeTab === 'completed' && 'Completed jobs will appear here'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}