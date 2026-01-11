import React, { useState } from "react";
import listingService from "@/services/listingService";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { validateListingData, autoFixWebsiteURL } from "@/utils/listingValidation";
import { ArrowLeft, Building2, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const BUSINESS_TYPES_WITH_SERVICES = {
  "Web Development & Design": [
    "Website Design",
    "WordPress Development",
    "Shopify Development",
    "Wix Website Design",
    "Custom Web Applications",
    "UX/UI Design",
    "Website Maintenance",
    "Web Hosting",
    "Landing Page Design",
    "SEO Optimization"
  ],
  "Marketing & Advertising": [
    "Social Media Marketing",
    "Email Marketing",
    "Content Marketing",
    "PPC Campaign Management",
    "Branding & Graphic Design",
    "Influencer Marketing",
    "Market Research",
    "Copywriting Services",
    "Public Relations",
    "Video Advertising"
  ],
  "Real Estate & Property Management": [
    "Real Estate Agents",
    "Commercial Real Estate",
    "Property Management",
    "Real Estate Photography",
    "Home Appraisal",
    "Leasing & Rentals",
    "Mortgage Brokers",
    "Real Estate Investment Services",
    "Real Estate Legal Services",
    "Home Staging"
  ],
  "Health & Wellness": [
    "Personal Training",
    "Massage Therapy",
    "Nutrition & Diet Planning",
    "Yoga & Meditation Instruction",
    "Chiropractic Services",
    "Counseling & Therapy",
    "Spa & Relaxation Services",
    "Mental Health Coaches",
    "Physical Therapy",
    "Wellness Retreats"
  ],
  "Automotive Services": [
    "Auto Repair Shops",
    "Car Wash & Detailing",
    "Tire Sales & Repair",
    "Auto Body & Paint",
    "Car Dealerships",
    "Towing Services",
    "Vehicle Wraps & Graphics",
    "Auto Parts Stores",
    "Oil Change & Maintenance",
    "Custom Car Builders"
  ],
  "Finance & Accounting": [
    "Tax Preparation",
    "Bookkeeping Services",
    "Financial Planning",
    "Business Accounting",
    "Payroll Processing",
    "Investment Advisors",
    "Insurance Agencies",
    "Loan & Credit Services",
    "Debt Relief Counseling",
    "Cryptocurrency Consulting"
  ],
  "Legal Services": [
    "Business Law",
    "Family Law",
    "Criminal Defense",
    "Real Estate Law",
    "Immigration Law",
    "Intellectual Property",
    "Estate Planning & Wills",
    "Employment Law",
    "Personal Injury",
    "Legal Consulting"
  ],
  "Education & Training": [
    "Tutoring Services",
    "Online Courses",
    "Test Prep Centers",
    "Trade Schools",
    "Language Instruction",
    "Corporate Training",
    "Music & Art Lessons",
    "Life Coaching",
    "Certification Programs",
    "Educational Consulting"
  ],
  "Construction & Home Improvement": [
    "General Contractors",
    "Roofing Services",
    "Plumbing Services",
    "Electrical Services",
    "HVAC Installation & Repair",
    "Flooring Installation",
    "Interior Design",
    "Painting Services",
    "Masonry & Concrete",
    "Remodeling & Renovations"
  ],
  "Travel & Hospitality": [
    "Travel Agencies",
    "Hotels & Lodging",
    "Vacation Rentals",
    "Tour Guides",
    "Transportation Services",
    "Event & Destination Planning",
    "Travel Insurance",
    "Cruise Planning",
    "Luggage & Gear Suppliers",
    "Adventure Travel Services"
  ],
  "Entertainment & Events": [
    "Event Planners",
    "DJs & Musicians",
    "Videographers",
    "Photographers",
    "Venue Rentals",
    "Catering Services",
    "Stage & Lighting Services",
    "Event Decor",
    "Ticketing Services",
    "Talent Booking Agencies"
  ],
  "Food & Beverage": [
    "Restaurants",
    "Food Trucks",
    "Bakeries",
    "Coffee Shops",
    "Caterers",
    "Juice & Smoothie Bars",
    "Meal Prep Services",
    "Specialty Food Stores",
    "Beverage Brands",
    "Farmers Markets"
  ],
  "E-commerce & Retail": [
    "Online Stores",
    "Dropshipping Businesses",
    "Boutique Retailers",
    "Electronics & Gadgets",
    "Clothing & Apparel",
    "Jewelry & Accessories",
    "Bookstores",
    "Health & Beauty Stores",
    "Furniture & Home Décor",
    "Print-on-Demand Shops"
  ],
  "Manufacturing & Industrial": [
    "Product Manufacturers",
    "Equipment Suppliers",
    "Fabrication & Welding",
    "Packaging & Logistics",
    "Textiles & Apparel Manufacturing",
    "Metalwork & Machining",
    "Electronics Manufacturing",
    "Chemical & Plastics",
    "Automotive Parts Production",
    "Renewable Energy Products"
  ],
  "Cleaning & Maintenance": [
    "Residential Cleaning",
    "Commercial Cleaning",
    "Carpet Cleaning",
    "Window Cleaning",
    "Pressure Washing",
    "Janitorial Services",
    "Post-Construction Cleanup",
    "Sanitization Services",
    "Pool Cleaning",
    "Lawn Maintenance"
  ],
  "IT & Software Services": [
    "Software Development",
    "IT Support",
    "Cloud Services",
    "Network Installation",
    "Cybersecurity",
    "Data Recovery",
    "App Development",
    "SaaS Platforms",
    "Hardware Installation",
    "Blockchain Development"
  ],
  "Consulting & Coaching": [
    "Business Consulting",
    "Marketing Consulting",
    "Career Coaching",
    "Financial Coaching",
    "Leadership Training",
    "HR Consulting",
    "Productivity Consulting",
    "Branding Strategy",
    "Startup Coaching",
    "Life Coaching"
  ],
  "Logistics & Transportation": [
    "Freight & Shipping",
    "Courier Services",
    "Moving Companies",
    "Warehousing",
    "Inventory Management",
    "Delivery Services",
    "Trucking",
    "Air Cargo",
    "Maritime Transport",
    "Fleet Management"
  ],
  "Beauty & Personal Care": [
    "Hair Salons",
    "Barbershops",
    "Nail Salons",
    "Skincare & Esthetics",
    "Makeup Artists",
    "Cosmetic Clinics",
    "Tattoo & Piercing Studios",
    "Spa Services",
    "Beauty Product Retail",
    "Barber Supply Vendors"
  ],
  "Media & Photography": [
    "Photography Studios",
    "Videography",
    "Drone Services",
    "Media Production",
    "Podcast Production",
    "Video Editing",
    "Graphic Design",
    "Animation Studios",
    "Printing & Publishing",
    "Voiceover Services"
  ],
  "Nonprofit & Community": [
    "Charitable Foundations",
    "Religious Organizations",
    "Community Centers",
    "Environmental Groups",
    "Human Rights Organizations",
    "Youth Programs",
    "Animal Welfare",
    "Educational Nonprofits",
    "Disaster Relief Organizations",
    "Cultural & Art Foundations"
  ],
  "Home Services": [
    "Plumbing",
    "Electrical Services",
    "Roofing & Gutters",
    "Landscaping & Lawn Care",
    "Pest Control",
    "Appliance Repair",
    "Home Cleaning",
    "HVAC Installation & Repair",
    "Fencing & Deck Building",
    "Interior Design & Decorating",
    "Handyman Services",
    "Flooring Installation",
    "Painting & Wall Repair",
    "Security System Installation",
    "Solar Panel Installation"
  ]
};

const DIRECTORY_TYPES = [
  { value: "business", label: "Business Directory" },
  { value: "ai", label: "AI Directory" },
  { value: "help", label: "Local Help Directory" }
];

export default function CreateListing() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    directory_type: "business",
    business_type: "",
    company_name: "",
    category: "",
    description: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    city: "",
    state: "",
    country: "USA",
    is_service_provider: false,
    ein: "",
  });

  const createListingMutation = useMutation({
    mutationFn: async (data) => {
      return await listingService.create(data);
    },
    onSuccess: (response) => {
      toast({
        title: "Success!",
        description: "Your listing has been created successfully.",
      });
      navigate(createPageUrl(`ListingDetail?id=${response.data.id}`));
    },
    onError: (error) => {
      // Handle validation errors
      if (error.errors) {
        const errorMessages = Object.entries(error.errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        
        toast({
          title: "Validation Error",
          description: errorMessages,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to create listing. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  const handleWebsiteBlur = (e) => {
    const value = e.target.value.trim();
    if (value) {
      const fixedUrl = autoFixWebsiteURL(value);
      setFormData({ ...formData, website: fixedUrl });
    }
  };

  const handleBusinessTypeChange = (e) => {
    setFormData({ 
      ...formData, 
      business_type: e.target.value,
      category: "" // Reset category when business type changes
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Frontend validation
    const validation = validateListingData(formData);
    if (!validation.isValid) {
      const errorMessages = Object.entries(validation.errors)
        .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
        .join('\n');
      
      toast({
        title: "Validation Error",
        description: errorMessages,
        variant: "destructive",
      });
      return;
    }
    
    createListingMutation.mutate(formData);
  };

  const availableServices = formData.business_type ? BUSINESS_TYPES_WITH_SERVICES[formData.business_type] || [] : [];

  // Check if business type is eligible for service provider network
  const eligibleBusinessTypes = [
    "Home Services",
    "Construction & Home Improvement",
    "Real Estate & Property Management",
    "Marketing & Advertising",
    "Consulting & Coaching",
    "Media & Photography",
    "Web Development & Design",
    "Cleaning & Maintenance", // Added based on context of service providers
    "IT & Software Services" // Added based on context of service providers
  ];
  const isEligibleForServiceProvider = formData.directory_type === 'business' && 
    eligibleBusinessTypes.includes(formData.business_type);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl("ProfileManagement"))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Building2 className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Create New Business Profile
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Start by entering basic business information
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Directory Type */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Directory Type *
              </label>
              <select
                value={formData.directory_type}
                onChange={(e) => setFormData({ ...formData, directory_type: e.target.value })}
                required
                className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                style={{ color: 'var(--md-text-primary)' }}
              >
                {DIRECTORY_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            {/* Business Type */}
            {formData.directory_type === 'business' && (
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Business Type *
                </label>
                <select
                  value={formData.business_type}
                  onChange={handleBusinessTypeChange}
                  required
                  className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                  style={{ color: 'var(--md-text-primary)' }}
                >
                  <option value="">Select a business type</option>
                  {Object.keys(BUSINESS_TYPES_WITH_SERVICES).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business/Company Name *
              </label>
              <Input
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                placeholder="Enter business name"
                required
                className="w-full"
              />
            </div>

            {/* Category/Service - Shows dropdown if business type selected, otherwise text input */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                {formData.directory_type === 'business' && formData.business_type ? 'Service/Category *' : 'Category *'}
              </label>
              {formData.directory_type === 'business' && formData.business_type ? (
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                  style={{ color: 'var(--md-text-primary)' }}
                >
                  <option value="">Select a service</option>
                  {availableServices.map(service => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </select>
              ) : (
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., AI Chatbots, Food Assistance, etc."
                  required
                  className="w-full"
                />
              )}
              {formData.directory_type === 'business' && !formData.business_type && (
                <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                  Select a business type first to see available services
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Business Description *
              </label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your business, services, or mission..."
                required
                className="w-full h-32"
              />
            </div>

            {/* Contact Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Phone Number *
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(555) 123-4567"
                  required
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Email Address *
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="business@example.com"
                  required
                  className="w-full"
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Website
              </label>
              <Input
                type="text"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                onBlur={handleWebsiteBlur}
                placeholder="www.yourbusiness.com (https:// will be added automatically)"
                className="w-full"
              />
              <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                Enter your website URL. We'll automatically add https:// if needed.
              </p>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Street Address
              </label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Main Street"
                className="w-full"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  City
                </label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Los Angeles"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  State
                </label>
                <Input
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="CA"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Country
                </label>
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="USA"
                  className="w-full"
                />
              </div>
            </div>

            {/* Service Provider Network Section */}
            {isEligibleForServiceProvider && (
              <div className="border-t pt-6 mt-6">
                <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                  Service Provider Network
                </h2>
                <p className="text-sm mb-4" style={{ color: 'var(--md-text-secondary)' }}>
                  Join our service provider network to receive qualified leads from customers requesting services.
                </p>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-2">Benefits of joining:</p>
                      <ul className="list-disc list-inside space-y-1">
                        <li>Get matched with customers actively seeking your services</li>
                        <li>Pay only $5 per accepted lead (no monthly fees)</li>
                        <li>Appear first in customer search results</li>
                        <li>USA companies: Get certified status with EIN verification</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="is_service_provider"
                      checked={formData.is_service_provider}
                      onChange={(e) => setFormData({ ...formData, is_service_provider: e.target.checked })}
                      className="mt-1"
                    />
                    <label htmlFor="is_service_provider" className="text-sm font-medium cursor-pointer">
                      Add my business to the Service Provider Network
                    </label>
                  </div>

                  {formData.is_service_provider && formData.country === "USA" && (
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                        E.I.N (Employer Identification Number) - Optional but recommended
                      </label>
                      <Input
                        value={formData.ein}
                        onChange={(e) => setFormData({ ...formData, ein: e.target.value })}
                        placeholder="12-3456789"
                        className="w-full"
                      />
                      <p className="text-xs mt-2" style={{ color: 'var(--md-text-secondary)' }}>
                        USA companies with verified EIN become <strong>Certified Providers</strong> and appear with a badge in search results.
                      </p>
                    </div>
                  )}

                  {formData.is_service_provider && formData.country !== "USA" && (
                    <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
                      <p className="text-sm text-yellow-800">
                        <strong>International Provider:</strong> You can join the service provider network, but certification is only available for USA companies with an EIN.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-sm" style={{ color: 'var(--md-text-primary)' }}>
                <strong>Next Steps:</strong> After creating your listing, you'll be able to add more details like images, videos, hours, services, and more through the management dashboard.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={createListingMutation.isPending}
                className="md-ripple md-elevation-2"
                style={{ 
                  backgroundColor: 'var(--md-primary)',
                  color: 'white'
                }}
              >
                {createListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4 mr-2" />
                    Create Business Profile
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl("ProfileManagement"))}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}