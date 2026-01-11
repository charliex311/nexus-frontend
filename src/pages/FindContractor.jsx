import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Search, MapPin, Wrench, CheckCircle, Loader2, Filter, ArrowRight, DollarSign, Clock, Shield, Building, Phone, Mail, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const BUSINESS_TYPES = [
  "Home Services",
  "Construction & Home Improvement",
  "Real Estate & Property Management",
  "Marketing & Advertising",
  "Consulting & Coaching",
  "Media & Photography",
  "Web Development & Design"
];

const CATEGORIES_BY_TYPE = {
  "Home Services": [
    "Plumbing",
    "Electrical Services",
    "HVAC Installation & Repair",
    "Roofing & Gutters",
    "Landscaping & Lawn Care",
    "Pest Control",
    "Appliance Repair",
    "Home Cleaning",
    "Fencing & Deck Building",
    "Handyman Services"
  ],
  "Construction & Home Improvement": [
    "General Contractors",
    "Kitchen Remodeling",
    "Bathroom Remodeling",
    "Flooring Installation",
    "Painting & Wall Repair",
    "Interior Design",
    "Masonry & Concrete",
    "Window Installation",
    "Door Installation",
    "Drywall"
  ],
  "Real Estate & Property Management": [
    "Real Estate Agents",
    "Commercial Real Estate",
    "Property Management",
    "Real Estate Photography",
    "Home Appraisal",
    "Leasing & Rentals"
  ],
  "Marketing & Advertising": [
    "Social Media Marketing",
    "Email Marketing",
    "Content Marketing",
    "PPC Campaign Management",
    "Branding & Graphic Design",
    "SEO Optimization"
  ],
  "Consulting & Coaching": [
    "Business Consulting",
    "Marketing Consulting",
    "Career Coaching",
    "Financial Coaching",
    "Leadership Training"
  ],
  "Media & Photography": [
    "Photography Studios",
    "Videography",
    "Drone Services",
    "Media Production",
    "Video Editing"
  ],
  "Web Development & Design": [
    "Website Design",
    "WordPress Development",
    "Shopify Development",
    "Custom Web Applications",
    "UX/UI Design"
  ]
};

export default function FindContractor() {
  const navigate = useNavigate();
  const [step, setStep] = useState('search');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [user, setUser] = useState(null);
  const [matchedProviders, setMatchedProviders] = useState([]);
  const [showProviders, setShowProviders] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState(null);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [createdLeadId, setCreatedLeadId] = useState(null);
  
  // Search filters
  const [businessType, setBusinessType] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");

  // Request form data
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    service_type: "",
    business_type: "",
    project_description: "",
    timeline: "",
    budget_range: "",
    custom_budget: "",
    location: ""
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
          setFormData(prevData => ({
            ...prevData,
            customer_name: response.data.full_name || "",
            customer_email: response.data.email || ""
          }));
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    loadUser();
  }, []);

  const { data: filteredProviders, isLoading: searchLoading } = useQuery({
    queryKey: ['providers-search', businessType, category, location],
    queryFn: async () => {
      const allProviders = await base44.entities.Listing.list();
      
      let filtered = allProviders.filter(p => 
        p.directory_type === 'business' && 
        p.business_type && 
        BUSINESS_TYPES.includes(p.business_type)
      );

      if (businessType) {
        filtered = filtered.filter(p => p.business_type === businessType);
      }

      if (category) {
        filtered = filtered.filter(p => p.category === category);
      }

      if (location && location.trim()) {
        const locationLower = location.toLowerCase().trim();
        filtered = filtered.filter(p => 
          p.city?.toLowerCase().includes(locationLower) || 
          p.state?.toLowerCase().includes(locationLower) ||
          p.address?.toLowerCase().includes(locationLower)
        );
      }

      // Sort: Certified providers first, then regular service providers, then others
      filtered.sort((a, b) => {
        const aIsCertified = a.certified_provider ? 1 : 0;
        const bIsCertified = b.certified_provider ? 1 : 0;
        const aIsServiceProvider = a.is_service_provider ? 1 : 0;
        const bIsServiceProvider = b.is_service_provider ? 1 : 0;

        // Certified providers take highest priority
        if (aIsCertified !== bIsCertified) {
          return bIsCertified - aIsCertified; // Certified comes before non-certified
        }
        
        // Then service providers
        if (aIsServiceProvider !== bIsServiceProvider) {
          return bIsServiceProvider - aIsServiceProvider; // Service provider comes before non-service-provider
        }
        
        return 0; // Maintain original order if neither condition applies
      });

      return filtered;
    },
    initialData: [],
  });

  const submitLeadMutation = useMutation({
    mutationFn: async (data) => {
      // First, find matching providers
      const allProviders = await base44.entities.Listing.list();
      
      let matches = allProviders.filter(p => 
        p.directory_type === 'business' && 
        p.business_type === data.business_type &&
        p.category === data.service_type
      );

      // Filter by location if available
      if (data.location && data.location.trim()) {
        const locationLower = data.location.toLowerCase().trim();
        matches = matches.filter(p => 
          p.city?.toLowerCase().includes(locationLower) || 
          p.state?.toLowerCase().includes(locationLower) ||
          p.address?.toLowerCase().includes(locationLower)
        );
      }

      // Sort: Certified providers first, then regular service providers, then others
      matches.sort((a, b) => {
        const aIsCertified = a.certified_provider ? 1 : 0;
        const bIsCertified = b.certified_provider ? 1 : 0;
        const aIsServiceProvider = a.is_service_provider ? 1 : 0;
        const bIsServiceProvider = b.is_service_provider ? 1 : 0;

        // Certified providers take highest priority
        if (aIsCertified !== bIsCertified) {
          return bIsCertified - aIsCertified; // Certified comes before non-certified
        }
        
        // Then service providers
        if (aIsServiceProvider !== bIsServiceProvider) {
          return bIsServiceProvider - aIsServiceProvider; // Service provider comes before non-service-provider
        }
        
        return 0; // Maintain original order if neither condition applies
      });

      // Get up to 4 providers
      const selectedProviders = matches.slice(0, 4);
      setMatchedProviders(selectedProviders);
      
      // Create the lead with provider IDs and other lead data
      const providerIds = selectedProviders.map(p => p.id);
      const leadData = {
        ...data,
        available_providers: providerIds,
        status: 'pending' // Initial status
      };
      
      const lead = await base44.entities.Lead.create(leadData);
      setCreatedLeadId(lead.id);
      return lead;
    },
    onSuccess: () => {
      setShowProviders(true);
    },
  });

  const selectProviderMutation = useMutation({
    mutationFn: async ({ leadId, providerId, providerName }) => {
      // Calculate 8-hour deadline
      const deadline = new Date();
      deadline.setHours(deadline.getHours() + 8);
      
      // Update lead with selected provider
      await base44.entities.Lead.update(leadId, {
        selected_provider_id: providerId,
        listing_id: providerId,
        company_name: providerName,
        status: 'provider_selected',
        response_deadline: deadline.toISOString()
      });
      
      return { leadId, providerId };
    },
    onSuccess: () => {
      setSubmitted(true);
      setTimeout(() => {
        setFormData({
          customer_name: user?.full_name || "",
          customer_email: user?.email || "",
          customer_phone: "",
          service_type: "",
          business_type: "",
          project_description: "",
          timeline: "",
          budget_range: "",
          custom_budget: "",
          location: ""
        });
        setSubmitted(false);
        setShowRequestForm(false);
        setShowProviders(false);
        setMatchedProviders([]);
        setSelectedProviderId(null);
        setCreatedLeadId(null);
      }, 5000);
    },
  });

  const handleSelectProvider = (providerId) => {
    setSelectedProviderId(providerId);
  };

  const handleContinueWithProvider = () => {
    if (!selectedProviderId || !createdLeadId) return;
    
    const provider = matchedProviders.find(p => p.id === selectedProviderId);
    if (!provider) return;

    selectProviderMutation.mutate({
      leadId: createdLeadId,
      providerId: selectedProviderId,
      providerName: provider.company_name
    });
  };

  const handleRequestService = () => {
    setShowRequestForm(true);
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    
    if (!user) {
      window.location.href = '/Login';
      return;
    }
    
    // Determine final budget value
    const finalBudget = formData.budget_range === 'custom' 
      ? formData.custom_budget 
      : formData.budget_range;
    
    const leadData = {
      customer_name: formData.customer_name,
      customer_email: formData.customer_email,
      customer_phone: formData.customer_phone,
      service_type: formData.service_type,
      business_type: formData.business_type,
      project_description: formData.project_description,
      timeline: formData.timeline,
      budget_range: finalBudget,
      location: formData.location,
      listing_id: "general_request", // Add these fields for initial lead creation
      company_name: "Lead Pool",    // when no specific provider is selected yet
      status: 'pending',
      payment_status: 'charged', 
      provider_charge_status: 'pending',
      customer_charge_amount: 5,
      provider_charge_amount: 5
    };

    submitLeadMutation.mutate(leadData);
  };

  const handleBusinessTypeChange = (type) => {
    setBusinessType(type);
    setCategory("");
  };

  const availableCategories = businessType ? CATEGORIES_BY_TYPE[businessType] || [] : [];

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="bg-white rounded-lg md-elevation-4 p-12 text-center max-w-2xl">
          <div 
            className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: '#4CAF5020' }}
          >
            <CheckCircle className="w-12 h-12" style={{ color: '#4CAF50' }} />
          </div>
          <h2 className="text-3xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Provider Selected!
          </h2>
          <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            Your request has been sent to the service provider.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm mb-2" style={{ color: 'var(--md-text-primary)' }}>
              <strong>What happens next:</strong>
            </p>
            <ul className="text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
              <li>• Your $5 deposit has been processed</li>
              <li>• The provider has 8 hours to accept or decline</li>
              <li>• If accepted: Both parties pay $5 and contact info is exchanged</li>
              <li>• If declined: You'll be notified and can select another provider</li>
              <li>• Payment for services required before work begins</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (showProviders) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#4CAF5020' }}
              >
                <CheckCircle className="w-8 h-8" style={{ color: '#4CAF50' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Select Your Service Provider
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Choose the provider you'd like to work with
                </p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
              <h3 className="font-medium text-blue-900 mb-2">How it works:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Select a provider and click Continue</li>
                <li>• Provider has 8 hours to accept or decline your request</li>
                <li>• If accepted, both parties pay $5 and contact info is exchanged</li>
                <li>• If declined, you can select another provider</li>
                <li>• Payment for services required before work begins</li>
              </ul>
            </div>
          </div>

          {matchedProviders.length > 0 ? (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--md-text-primary)' }}>
                Local Providers for {formData.service_type}
              </h2>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {matchedProviders.map((provider) => (
                  <div
                    key={provider.id}
                    onClick={() => handleSelectProvider(provider.id)}
                    className={`bg-white rounded-lg md-elevation-2 p-6 cursor-pointer md-transition ${
                      selectedProviderId === provider.id 
                        ? 'ring-4 ring-green-500' 
                        : 'hover:md-elevation-4'
                    }`}
                  >
                    <div className="flex items-start gap-4 mb-4">
                      {provider.logo_url ? (
                        <img
                          src={provider.logo_url}
                          alt={provider.company_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div 
                          className="w-16 h-16 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: '#3F51B520' }}
                        >
                          <Building className="w-8 h-8" style={{ color: '#3F51B5' }} />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-medium mb-1">{provider.company_name}</h3>
                        <p className="text-sm mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                          {provider.category}
                        </p>
                        {provider.verified && (
                          <div className="flex items-center gap-1 text-xs" style={{ color: '#4CAF50' }}>
                            <CheckCircle className="w-3 h-3" />
                            Verified
                          </div>
                        )}
                      </div>
                      {selectedProviderId === provider.id && (
                        <CheckCircle className="w-8 h-8" style={{ color: '#4CAF50' }} />
                      )}
                    </div>

                    <div className="space-y-2 mb-4">
                      {provider.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                          <span style={{ color: 'var(--md-text-secondary)' }}>{provider.phone}</span>
                        </div>
                      )}
                      {provider.city && provider.state && (
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          <MapPin className="w-4 h-4" />
                          {provider.city}, {provider.state}
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(createPageUrl(`ListingDetail?id=${provider.id}`));
                      }}
                      variant="outline"
                      className="w-full"
                    >
                      View Full Profile
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Button
                  onClick={handleContinueWithProvider}
                  disabled={!selectedProviderId || selectProviderMutation.isPending}
                  className="md-ripple"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                  size="lg"
                >
                  {selectProviderMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Continue with Selected Provider
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
              <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin" style={{ color: '#4CAF50' }} />
              <h3 className="text-xl font-medium mb-2">Finding Providers...</h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                We're searching for qualified providers in your area
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (showRequestForm) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="outline"
            onClick={() => setShowRequestForm(false)}
            className="mb-6 md-ripple"
          >
            ← Back to Search
          </Button>

          <div className="bg-white rounded-lg md-elevation-4 p-8">
            <div className="flex items-center gap-4 mb-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#4CAF5020' }}
              >
                <Wrench className="w-8 h-8" style={{ color: '#4CAF50' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Request a Service
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Get matched with qualified local providers
                </p>
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200 mb-6">
              <div className="flex items-start gap-3">
                <DollarSign className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-900 mb-1">$5 Service Request Fee</h3>
                  <p className="text-sm text-yellow-800">
                    Your $5 deposit ensures serious providers respond to your request. If we can't find a qualified provider, you'll receive a full refund.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Name *</label>
                  <Input
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    required
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <Input
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    required
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Phone *</label>
                  <Input
                    type="tel"
                    value={formData.customer_phone}
                    onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                    required
                    placeholder="(555) 123-4567"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Service Location *</label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    placeholder="City, State"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Business Type *</label>
                  <select
                    value={formData.business_type}
                    onChange={(e) => {
                      setFormData({ ...formData, business_type: e.target.value, service_type: "" });
                    }}
                    required
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                  >
                    <option value="">Select business type</option>
                    {BUSINESS_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Service Type *</label>
                  <select
                    value={formData.service_type}
                    onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                    disabled={!formData.business_type}
                  >
                    <option value="">Select service</option>
                    {formData.business_type && CATEGORIES_BY_TYPE[formData.business_type]?.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Project Description *</label>
                <Textarea
                  value={formData.project_description}
                  onChange={(e) => setFormData({ ...formData, project_description: e.target.value })}
                  required
                  className="h-32"
                  placeholder="Describe your project in detail..."
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Timeline</label>
                  <select
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                  >
                    <option value="">Select timeline</option>
                    <option value="ASAP">ASAP</option>
                    <option value="Within 1 week">Within 1 week</option>
                    <option value="Within 1 month">Within 1 month</option>
                    <option value="Within 3 months">Within 3 months</option>
                    <option value="Planning ahead">Planning ahead</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Budget Range</label>
                  <select
                    value={formData.budget_range}
                    onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-white"
                  >
                    <option value="">Select budget</option>
                    <option value="$20 - $100">$20 - $100</option>
                    <option value="$100 - $500">$100 - $500</option>
                    <option value="$500 - $1,000">$500 - $1,000</option>
                    <option value="$1,000 - $5,000">$1,000 - $5,000</option>
                    <option value="$5,000 - $10,000">$5,000 - $10,000</option>
                    <option value="$10,000+">$10,000+</option>
                    <option value="custom">Custom Amount</option>
                  </select>
                </div>
              </div>

              {formData.budget_range === 'custom' && (
                <div>
                  <label className="block text-sm font-medium mb-2">Custom Budget Amount *</label>
                  <Input
                    value={formData.custom_budget}
                    onChange={(e) => setFormData({ ...formData, custom_budget: e.target.value })}
                    required
                    placeholder="e.g., $2,500 or $15,000 - $20,000"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={submitLeadMutation.isPending}
                className="w-full md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                {submitLeadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Request ($5)
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Find Local Service Providers
          </h1>
          <p className="text-xl mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            Connect with trusted professionals for your home and business needs
          </p>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-center mb-8" style={{ color: 'var(--md-text-primary)' }}>
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#4CAF5020' }}
              >
                <Search className="w-8 h-8" style={{ color: '#4CAF50' }} />
              </div>
              <h3 className="text-xl font-medium mb-2">1. Search or Request</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Browse providers or submit a service request with a $5 deposit
              </p>
            </div>

            <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#4CAF5020' }}
              >
                <Clock className="w-8 h-8" style={{ color: '#4CAF50' }} />
              </div>
              <h3 className="text-xl font-medium mb-2">2. Get Matched Fast</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Providers have 8 hours to respond. We cycle until someone accepts
              </p>
            </div>

            <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: '#4CAF5020' }}
              >
                <Shield className="w-8 h-8" style={{ color: '#4CAF50' }} />
              </div>
              <h3 className="text-xl font-medium mb-2">3. Protected Service</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Full refund if we can't find a provider. Pay only when satisfied
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-4 justify-center">
            <Button
              onClick={handleRequestService}
              className="md-ripple md-elevation-2"
              style={{ backgroundColor: '#4CAF50', color: 'white' }}
              size="lg"
            >
              <Wrench className="w-5 h-5 mr-2" />
              Request Service ($5)
            </Button>
            <Button
              onClick={() => setShowHowItWorks(true)}
              variant="outline"
              className="md-ripple md-elevation-2"
              size="lg"
              style={{ 
                borderColor: '#3F51B5',
                color: '#3F51B5'
              }}
            >
              How Service Requests Work
            </Button>
          </div>
        </div>

        {/* Search Filters */}
        <div className="bg-white rounded-lg md-elevation-4 p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Filter className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            <h2 className="text-2xl font-medium">Search Providers</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Business Type</label>
              <select
                value={businessType}
                onChange={(e) => handleBusinessTypeChange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border bg-white"
              >
                <option value="">All Types</option>
                {BUSINESS_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Service Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border bg-white"
                disabled={!businessType}
              >
                <option value="">All Categories</option>
                {availableCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or State"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {searchLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#4CAF50' }} />
          </div>
        ) : filteredProviders.length > 0 ? (
          <div>
            <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Available Providers ({filteredProviders.length})
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {filteredProviders.map((provider) => (
                <div
                  key={provider.id}
                  onClick={() => navigate(createPageUrl(`ListingDetail?id=${provider.id}`))}
                  className="bg-white rounded-lg md-elevation-2 p-6 cursor-pointer hover:md-elevation-4 md-transition"
                >
                  {provider.logo_url ? (
                    <img
                      src={provider.logo_url}
                      alt={provider.company_name}
                      className="w-full h-32 object-cover rounded-lg mb-4"
                    />
                  ) : (
                    <div 
                      className="w-full h-32 flex items-center justify-center rounded-lg mb-4"
                      style={{ backgroundColor: '#3F51B520' }}
                    >
                      <Building className="w-12 h-12" style={{ color: '#3F51B5' }} />
                    </div>
                  )}
                  <h3 className="text-lg font-medium mb-2">{provider.company_name}</h3>
                  <p className="text-sm mb-2" style={{ color: 'var(--md-text-secondary)' }}>
                    {provider.category}
                  </p>
                  {provider.city && provider.state && (
                    <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                      <MapPin className="w-4 h-4" />
                      {provider.city}, {provider.state}
                    </div>
                  )}
                  {provider.verified && (
                    <div className="mt-2 flex items-center gap-1 text-xs" style={{ color: '#4CAF50' }}>
                      <CheckCircle className="w-3 h-3" />
                      Verified
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Search className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No providers found</h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              Try adjusting your filters or submit a service request
            </p>
            <Button
              onClick={handleRequestService}
              style={{ backgroundColor: '#4CAF50', color: 'white' }}
            >
              <Wrench className="w-4 h-4 mr-2" />
              Request Service Instead
            </Button>
          </div>
        )}
      </div>

      {/* How It Works Modal */}
      {showHowItWorks && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowHowItWorks(false)}>
          <div className="bg-white rounded-lg md-elevation-8 p-8 max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
                How Service Requests Work
              </h2>
              <button onClick={() => setShowHowItWorks(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-3" style={{ color: '#3F51B5' }}>Step 1: Submit Your Request ($5 Deposit)</h3>
                <p className="mb-2">Fill out the service request form and pay a $5 deposit. This ensures you're serious about finding a provider.</p>
                <ul className="list-disc list-inside text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                  <li>Fully refundable if we can't find a provider</li>
                  <li>Shows providers you're ready to hire</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-3" style={{ color: '#3F51B5' }}>Step 2: Choose Your Provider</h3>
                <p className="mb-2">We'll show you up to 4 local providers matching your needs. Select the one you want to work with.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-3" style={{ color: '#3F51B5' }}>Step 3: Provider Response (8 Hours)</h3>
                <p className="mb-2">The selected provider has 8 hours to accept or decline your request.</p>
                <ul className="list-disc list-inside text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                  <li><strong>If Accepted:</strong> Both parties pay $5, contact info is exchanged</li>
                  <li><strong>If Declined:</strong> You're notified and can select another provider</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-3" style={{ color: '#4CAF50' }}>Step 4: Payment & Work</h3>
                <p className="mb-2">Once provider accepts:</p>
                <ul className="list-disc list-inside text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                  <li>Pay for services upfront before work begins</li>
                  <li>For services $500+: PlentyFlow charges 3% + transaction fees</li>
                  <li>For jobs $2,000+: Split into 2-3 payments available</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-3" style={{ color: '#4CAF50' }}>Step 5: Job Completion</h3>
                <p className="mb-2">After work is done:</p>
                <ul className="list-disc list-inside text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                  <li>Both you and provider confirm completion</li>
                  <li>Provider receives payment within 2-3 business days</li>
                  <li>Leave a review to help others</li>
                </ul>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2">Why This System Works</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>✓ $5 deposits filter out tire-kickers on both sides</li>
                  <li>✓ 8-hour response keeps things moving</li>
                  <li>✓ Payment held until work confirmed by both parties</li>
                  <li>✓ Fair pricing - much cheaper than competitors</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}