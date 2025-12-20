import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Briefcase, Loader2, CheckCircle, XCircle, User, Phone, Mail, MapPin, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageLeads() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [decliningLead, setDecliningLead] = useState(null);
  const [declineReason, setDeclineReason] = useState("");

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

  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['leads', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Lead.filter({ listing_id: listingId }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  const acceptLeadMutation = useMutation({
    mutationFn: (leadId) => base44.entities.Lead.update(leadId, {
      status: 'accepted',
      accepted_date: new Date().toISOString(),
      provider_charge_status: 'charged'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', listingId] });
    },
  });

  const declineLeadMutation = useMutation({
    mutationFn: ({ leadId, reason }) => base44.entities.Lead.update(leadId, {
      status: 'declined',
      declined_date: new Date().toISOString(),
      decline_reason: reason,
      payment_status: 'refunded'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', listingId] });
      setDecliningLead(null);
      setDeclineReason("");
    },
  });

  const handleAccept = (lead) => {
    if (confirm(`Accept this lead from ${lead.customer_name}?\n\nYou will be charged $5 for this lead.`)) {
      acceptLeadMutation.mutate(lead.id);
    }
  };

  const handleDeclineSubmit = () => {
    if (!declineReason.trim()) {
      alert("Please provide a reason for declining");
      return;
    }
    declineLeadMutation.mutate({ leadId: decliningLead.id, reason: declineReason });
  };

  if (listingLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  const pendingLeads = leads.filter(l => l.status === 'pending');
  const acceptedLeads = leads.filter(l => l.status === 'accepted');
  const declinedLeads = leads.filter(l => l.status === 'declined');

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <Briefcase className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Service Leads
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-800 mb-1">
                {pendingLeads.length}
              </div>
              <div className="text-sm font-medium text-yellow-700">
                Pending Leads
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="text-2xl font-bold text-green-800 mb-1">
                {acceptedLeads.length}
              </div>
              <div className="text-sm font-medium text-green-700">
                Accepted Leads
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <div className="text-2xl font-bold text-red-800 mb-1">
                {declinedLeads.length}
              </div>
              <div className="text-sm font-medium text-red-700">
                Declined Leads
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">How Leads Work:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Customers pay $5 to request your services</li>
              <li>• If you <strong>accept</strong>, you're charged $5 and can contact the customer</li>
              <li>• If you <strong>decline</strong>, the customer gets a full $5 refund</li>
              <li>• Respond quickly to increase your conversion rate!</li>
            </ul>
          </div>
        </div>

        {leadsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#4CAF50' }} />
          </div>
        ) : leads.length > 0 ? (
          <div className="space-y-4">
            {leads.map((lead) => (
              <div key={lead.id} className={`bg-white rounded-lg md-elevation-2 p-6 ${
                lead.status === 'pending' ? 'border-l-4 border-yellow-500' :
                lead.status === 'accepted' ? 'border-l-4 border-green-500' :
                'border-l-4 border-red-500'
              }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                        {lead.service_type}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        lead.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        lead.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                      Received {format(new Date(lead.created_date), 'MMMM d, yyyy \'at\' h:mm a')}
                    </p>
                  </div>

                  {lead.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleAccept(lead)}
                        disabled={acceptLeadMutation.isPending}
                        className="md-ripple"
                        style={{ backgroundColor: '#4CAF50', color: 'white' }}
                      >
                        {acceptLeadMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4 mr-2" />
                        )}
                        Accept ($5)
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setDecliningLead(lead)}
                        className="text-red-600"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                      <div>
                        <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                          Customer
                        </div>
                        <div className="font-medium">{lead.customer_name}</div>
                      </div>
                    </div>

                    {lead.status !== 'pending' && (
                      <>
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                          <div>
                            <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                              Email
                            </div>
                            <a href={`mailto:${lead.customer_email}`} className="font-medium text-blue-600 hover:underline">
                              {lead.customer_email}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Phone className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                          <div>
                            <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                              Phone
                            </div>
                            <a href={`tel:${lead.customer_phone}`} className="font-medium text-blue-600 hover:underline">
                              {lead.customer_phone}
                            </a>
                          </div>
                        </div>
                      </>
                    )}

                    {lead.status === 'pending' && (
                      <div className="bg-yellow-50 rounded p-3 text-sm text-yellow-800">
                        <strong>Contact info visible after accepting</strong>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {lead.location && (
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                        <div>
                          <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                            Location
                          </div>
                          <div className="font-medium">{lead.location}</div>
                        </div>
                      </div>
                    )}

                    {lead.timeline && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                        <div>
                          <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                            Timeline
                          </div>
                          <div className="font-medium">{lead.timeline}</div>
                        </div>
                      </div>
                    )}

                    {lead.budget_range && (
                      <div className="flex items-center gap-3">
                        <DollarSign className="w-5 h-5" style={{ color: 'var(--md-text-secondary)' }} />
                        <div>
                          <div className="text-xs font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                            Budget
                          </div>
                          <div className="font-medium">{lead.budget_range}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                    Project Description
                  </div>
                  <p className="text-sm p-3 bg-gray-50 rounded-lg" style={{ color: 'var(--md-text-primary)' }}>
                    {lead.project_description}
                  </p>
                </div>

                {lead.status === 'declined' && lead.decline_reason && (
                  <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-xs font-medium mb-1 text-red-800">
                      Decline Reason
                    </div>
                    <p className="text-sm text-red-700">{lead.decline_reason}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <div 
              className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <Briefcase className="w-12 h-12" style={{ color: '#4CAF50' }} />
            </div>
            <h3 className="text-2xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              No leads yet
            </h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Service requests will appear here when customers request your services
            </p>
          </div>
        )}

        {decliningLead && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg md-elevation-8 p-6 max-w-md w-full">
              <h3 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Decline Lead
              </h3>
              <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                Please provide a reason for declining this lead. The customer will receive a full $5 refund.
              </p>
              <Textarea
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="e.g., Outside service area, schedule conflict, etc..."
                className="h-24 mb-4"
              />
              <div className="flex gap-3">
                <Button
                  onClick={handleDeclineSubmit}
                  disabled={declineLeadMutation.isPending}
                  className="flex-1"
                  style={{ backgroundColor: '#f44336', color: 'white' }}
                >
                  {declineLeadMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Declining...
                    </>
                  ) : (
                    'Confirm Decline'
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDecliningLead(null);
                    setDeclineReason("");
                  }}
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