import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import listingService from "@/services/listingService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Loader2, 
  DollarSign, 
  Calendar, 
  MapPin, 
  Building,
  Target,
  Send,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function LocalProjects() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [myListings, setMyListings] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [bidDialogOpen, setBidDialogOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState("");
  const [bidForm, setBidForm] = useState({
    bid_amount: "",
    proposal: "",
    estimated_timeline: ""
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
        
          // Load user's listings
          const listings = await listingService.filter({});
          setMyListings(listings);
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

  const { data: localProjects, isLoading } = useQuery({
    queryKey: ['local-projects'],
    queryFn: async () => {
      return await base44.entities.UserProject.filter({ 
        posted_to_local: true,
        status: { $in: ['planning', 'active'] }
      }, '-created_date');
    },
    initialData: [],
  });

  const { data: myBids } = useQuery({
    queryKey: ['my-bids', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      return await base44.entities.ProjectBid.filter({ provider_email: user.email });
    },
    enabled: !!user?.email,
    initialData: [],
  });

  const submitBidMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.ProjectBid.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bids'] });
      setBidDialogOpen(false);
      setSelectedProject(null);
      setBidForm({ bid_amount: "", proposal: "", estimated_timeline: "" });
      setSelectedListing("");
    },
  });

  const handleBidClick = (project) => {
    if (myListings.length === 0) {
      alert("You need to create a business profile first to bid on projects.");
      navigate(createPageUrl("CreateListing"));
      return;
    }
    
    setSelectedProject(project);
    setBidDialogOpen(true);
  };

  const handleSubmitBid = () => {
    if (!selectedListing) {
      alert("Please select a business profile");
      return;
    }
    
    if (!bidForm.bid_amount || !bidForm.proposal) {
      alert("Please fill in all required fields");
      return;
    }

    const selectedListingData = myListings.find(l => l.id === selectedListing);
    
    submitBidMutation.mutate({
      user_project_id: selectedProject.id,
      project_title: selectedProject.project_title,
      listing_id: selectedListing,
      company_name: selectedListingData.company_name,
      provider_email: user.email,
      bid_amount: parseFloat(bidForm.bid_amount),
      proposal: bidForm.proposal,
      estimated_timeline: bidForm.estimated_timeline,
      customer_email: selectedProject.customer_email,
      bid_fee_paid: true,
      bid_fee_status: 'charged'
    });
  };

  const hasAlreadyBid = (projectId) => {
    return myBids.some(bid => bid.user_project_id === projectId);
  };

  if (isLoading || !user) {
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
          onClick={() => navigate(createPageUrl("ProfileManagement"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Account Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <Target className="w-8 h-8" style={{ color: '#4CAF50' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Local Projects
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                View and bid on projects posted by local customers
              </p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">How Bidding Works:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Each bid costs $10 to submit</li>
              <li>• If you win the bid, you keep the project and we keep the $10</li>
              <li>• If you don't win, your $10 is fully refunded</li>
              <li>• Only one provider can win each project</li>
              <li>• Submit competitive bids with detailed proposals to increase your chances</li>
            </ul>
          </div>
        </div>

        {localProjects.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {localProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-lg md-elevation-2 p-6"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-4xl">{project.project_icon || '📋'}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      {project.project_title}
                    </h3>
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: project.status === 'active' ? '#4CAF5020' : '#3F51B520',
                        color: project.status === 'active' ? '#4CAF50' : '#3F51B5'
                      }}
                    >
                      {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                    </span>
                  </div>
                </div>

                {project.description && (
                  <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                    {project.description}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3 mb-4">
                  {project.budget && (
                    <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <DollarSign className="w-4 h-4" />
                      <span>{project.budget}</span>
                    </div>
                  )}
                  {project.timeline && (
                    <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <Calendar className="w-4 h-4" />
                      <span>{project.timeline}</span>
                    </div>
                  )}
                  {project.location && (
                    <div className="flex items-center gap-2 text-sm col-span-2" style={{ color: 'var(--md-text-secondary)' }}>
                      <MapPin className="w-4 h-4" />
                      <span>{project.location}</span>
                    </div>
                  )}
                </div>

                {hasAlreadyBid(project.id) ? (
                  <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200 text-center">
                    <p className="text-sm font-medium text-yellow-800">
                      You've already submitted a bid for this project
                    </p>
                  </div>
                ) : project.awarded_to ? (
                  <div className="bg-gray-100 rounded-lg p-3 text-center">
                    <p className="text-sm font-medium" style={{ color: 'var(--md-text-secondary)' }}>
                      Project awarded to {project.awarded_to}
                    </p>
                  </div>
                ) : (
                  <Button
                    onClick={() => handleBidClick(project)}
                    className="w-full md-ripple"
                    style={{ backgroundColor: '#4CAF50', color: 'white' }}
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Submit Bid ($10)
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Target className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No local projects available</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Check back later for new project opportunities
            </p>
          </div>
        )}

        {/* Bid Dialog */}
        {bidDialogOpen && selectedProject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg md-elevation-8 p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h3 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Submit Bid for {selectedProject.project_title}
              </h3>

              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 mb-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Bidding Fee: $10</p>
                    <p>This fee will be charged when you submit your bid. If you win, we keep the $10. If you don't win, you'll receive a full refund.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Business Profile *</label>
                  <select
                    value={selectedListing}
                    onChange={(e) => setSelectedListing(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                    required
                  >
                    <option value="">Choose a business</option>
                    {myListings.map(listing => (
                      <option key={listing.id} value={listing.id}>
                        {listing.company_name} - {listing.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Your Bid Amount ($) *</label>
                  <Input
                    type="number"
                    value={bidForm.bid_amount}
                    onChange={(e) => setBidForm({ ...bidForm, bid_amount: e.target.value })}
                    placeholder="Enter your bid amount"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Estimated Timeline</label>
                  <Input
                    value={bidForm.estimated_timeline}
                    onChange={(e) => setBidForm({ ...bidForm, estimated_timeline: e.target.value })}
                    placeholder="e.g., 2-3 weeks"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Proposal/Message *</label>
                  <Textarea
                    value={bidForm.proposal}
                    onChange={(e) => setBidForm({ ...bidForm, proposal: e.target.value })}
                    placeholder="Describe your approach, experience, and why you're the best choice for this project..."
                    className="h-32"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleSubmitBid}
                  disabled={submitBidMutation.isPending}
                  className="flex-1"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  {submitBidMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Bid ($10)
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setBidDialogOpen(false);
                    setSelectedProject(null);
                    setBidForm({ bid_amount: "", proposal: "", estimated_timeline: "" });
                    setSelectedListing("");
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