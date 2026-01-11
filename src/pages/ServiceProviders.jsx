import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import listingService from "@/services/listingService";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Building2, 
  DollarSign, 
  Clock, 
  Users, 
  TrendingUp, 
  CheckCircle,
  ArrowRight,
  Shield,
  Target,
  Zap,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ServiceProviders() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [hasListing, setHasListing] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
        }
        
        // Check if user already has a listing
        const listings = await listingService.filter({});
        setHasListing(listings.length > 0);
      } catch (error) {
        console.log("User not logged in");
      }
    };
    checkUser();
  }, []);

  const handleGetStarted = () => {
    if (!user) {
      window.location.href = '/Login';
    } else if (hasListing) {
      navigate(createPageUrl("ProfileManagement"));
    } else {
      navigate(createPageUrl("CreateListing"));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#3F51B5] to-[#E91E63] text-white py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Grow Your Business with Quality Leads
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Join our network and receive exclusive, qualified service requests for just $5 per lead
          </p>
          <Button
            onClick={handleGetStarted}
            size="lg"
            className="bg-white text-[#3F51B5] hover:bg-gray-100 md-ripple md-elevation-4"
          >
            {hasListing ? "Manage Your Business" : "Get Started Free"}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="mt-4 text-sm opacity-75">
            No monthly fees • No contract • Cancel anytime
          </p>
        </div>
      </div>

      {/* Why Join Section */}
      <div className="max-w-6xl mx-auto py-16 px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Why Service Providers Choose Us
          </h2>
          <p className="text-xl" style={{ color: 'var(--md-text-secondary)' }}>
            Fair pricing, quality leads, and no bidding wars
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-lg md-elevation-4 p-8 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#4CAF5020' }}
            >
              <DollarSign className="w-10 h-10" style={{ color: '#4CAF50' }} />
            </div>
            <h3 className="text-2xl font-bold mb-3">$5 Per Lead</h3>
            <p className="text-lg mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Only pay when you accept a lead. No monthly fees, no subscriptions.
            </p>
            <ul className="text-left text-sm space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#4CAF50' }} />
                <span>No upfront costs</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#4CAF50' }} />
                <span>No hidden fees</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#4CAF50' }} />
                <span>Cancel anytime</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg md-elevation-4 p-8 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#3F51B520' }}
            >
              <Target className="w-10 h-10" style={{ color: '#3F51B5' }} />
            </div>
            <h3 className="text-2xl font-bold mb-3">Exclusive Leads</h3>
            <p className="text-lg mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              One lead goes to one provider. No bidding wars or competition.
            </p>
            <ul className="text-left text-sm space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#3F51B5' }} />
                <span>No shared leads</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#3F51B5' }} />
                <span>Direct customer contact</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#3F51B5' }} />
                <span>Higher conversion rates</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg md-elevation-4 p-8 text-center">
            <div 
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ backgroundColor: '#E91E6320' }}
            >
              <Shield className="w-10 h-10" style={{ color: '#E91E63' }} />
            </div>
            <h3 className="text-2xl font-bold mb-3">Qualified Leads</h3>
            <p className="text-lg mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Every customer pays $5 to submit a request. Serious buyers only.
            </p>
            <ul className="text-left text-sm space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#E91E63' }} />
                <span>Pre-qualified customers</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#E91E63' }} />
                <span>Detailed project info</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#E91E63' }} />
                <span>Verified contact details</span>
              </li>
            </ul>
          </div>
        </div>

        {/* How It Works for Providers */}
        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--md-text-primary)' }}>
            How It Works for Service Providers
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: '#3F51B5' }}
              >
                1
              </div>
              <h3 className="text-lg font-medium mb-2">Create Your Profile</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Sign up free and add your business details, services, and service areas
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: '#3F51B5' }}
              >
                2
              </div>
              <h3 className="text-lg font-medium mb-2">Receive Lead Notifications</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Get notified when a customer in your area requests your services
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: '#3F51B5' }}
              >
                3
              </div>
              <h3 className="text-lg font-medium mb-2">Accept or Decline</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Review the project details. You have 8 hours to accept or decline
              </p>
            </div>

            <div className="text-center">
              <div 
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: '#3F51B5' }}
              >
                4
              </div>
              <h3 className="text-lg font-medium mb-2">Connect & Close</h3>
              <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                Get customer contact info, discuss the project, and close the deal
              </p>
            </div>
          </div>

          <div className="mt-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-blue-700 flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-medium text-blue-900 mb-2">8-Hour Response Window</h4>
                <p className="text-sm text-blue-800 mb-3">
                  You have 8 hours to review and respond to each lead. If you decline or don't respond, the lead automatically cycles to the next qualified provider in the area.
                </p>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• <strong>Accept:</strong> Pay $5, get full customer contact info</li>
                  <li>• <strong>Decline:</strong> No charge, customer gets their $5 back</li>
                  <li>• <strong>No Response:</strong> Lead cycles automatically</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--md-text-primary)' }}>
            How We Compare
          </h2>

          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-4 text-left">Feature</th>
                  <th className="p-4 text-center">
                    <div className="font-bold text-[#3F51B5]">PlentyFlow</div>
                  </th>
                  <th className="p-4 text-center text-gray-600">HomeAdvisor</th>
                  <th className="p-4 text-center text-gray-600">Angi</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-4">Cost Per Lead</td>
                  <td className="p-4 text-center font-bold text-[#4CAF50]">$5</td>
                  <td className="p-4 text-center">$20-100+</td>
                  <td className="p-4 text-center">$15-80+</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4">Monthly Fees</td>
                  <td className="p-4 text-center font-bold text-[#4CAF50]">$0</td>
                  <td className="p-4 text-center">$287-487/mo</td>
                  <td className="p-4 text-center">$40-100/mo</td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Exclusive Leads</td>
                  <td className="p-4 text-center">
                    <CheckCircle className="w-6 h-6 mx-auto" style={{ color: '#4CAF50' }} />
                  </td>
                  <td className="p-4 text-center text-red-600">✗</td>
                  <td className="p-4 text-center text-red-600">✗</td>
                </tr>
                <tr className="border-t bg-gray-50">
                  <td className="p-4">Pay Only If You Accept</td>
                  <td className="p-4 text-center">
                    <CheckCircle className="w-6 h-6 mx-auto" style={{ color: '#4CAF50' }} />
                  </td>
                  <td className="p-4 text-center text-red-600">✗</td>
                  <td className="p-4 text-center text-red-600">✗</td>
                </tr>
                <tr className="border-t">
                  <td className="p-4">Qualified Customers ($5 deposit)</td>
                  <td className="p-4 text-center">
                    <CheckCircle className="w-6 h-6 mx-auto" style={{ color: '#4CAF50' }} />
                  </td>
                  <td className="p-4 text-center text-red-600">✗</td>
                  <td className="p-4 text-center text-red-600">✗</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Eligible Business Types */}
        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-16">
          <h2 className="text-3xl font-bold mb-6 text-center" style={{ color: 'var(--md-text-primary)' }}>
            Eligible Business Types
          </h2>
          <p className="text-center mb-8" style={{ color: 'var(--md-text-secondary)' }}>
            The lead generation service is available for these service-based businesses:
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: "🏠", name: "Home Services" },
              { icon: "🔨", name: "Construction & Home Improvement" },
              { icon: "🏢", name: "Real Estate & Property Management" },
              { icon: "📱", name: "Marketing & Advertising" },
              { icon: "💼", name: "Consulting & Coaching" },
              { icon: "📸", name: "Media & Photography" },
              { icon: "💻", name: "Web Development & Design" }
            ].map((type) => (
              <div key={type.name} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <span className="text-3xl">{type.icon}</span>
                <span className="font-medium">{type.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--md-text-primary)' }}>
            Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            {[
              {
                q: "How much does it cost to join?",
                a: "Joining is completely free! Create your business profile at no cost. You only pay $5 when you accept a lead."
              },
              {
                q: "What if I decline a lead?",
                a: "If you decline a lead, you don't pay anything. The customer receives their $5 deposit back, and the lead cycles to the next provider in your area."
              },
              {
                q: "Are leads shared with other providers?",
                a: "No! Each lead goes to one provider at a time. If you accept, it's yours exclusively. No bidding wars or competition."
              },
              {
                q: "How do I know the leads are qualified?",
                a: "Every customer pays a $5 deposit to submit a service request, which filters out tire-kickers. They provide detailed project information, timeline, and budget before the request reaches you."
              },
              {
                q: "How quickly do I need to respond?",
                a: "You have 8 hours to review and respond to each lead. This gives you flexibility while keeping customers from waiting too long."
              },
              {
                q: "What happens if I can't find work from the leads?",
                a: "You only pay for leads you accept. If you're not getting quality leads or finding work, you can adjust your service areas, categories, or pause your account at any time with no penalties."
              },
              {
                q: "Can I service multiple areas?",
                a: "Yes! You can specify multiple service areas in your profile, and you'll receive leads from all areas you cover."
              },
              {
                q: "How do I get paid for completed work?",
                a: "Customers pay for the service through our platform. Once both you and the customer confirm the work is complete and satisfactory, funds are released to you within 2-3 business days."
              }
            ].map((faq, i) => (
              <div key={i} className="bg-white rounded-lg md-elevation-2 p-6">
                <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  {faq.q}
                </h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-br from-[#3F51B5] to-[#E91E63] rounded-lg md-elevation-4 p-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Grow Your Business?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of service providers getting quality leads for just $5
          </p>
          <Button
            onClick={handleGetStarted}
            size="lg"
            className="bg-white text-[#3F51B5] hover:bg-gray-100 md-ripple md-elevation-4"
          >
            {hasListing ? "Go to Dashboard" : "Create Free Profile"}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
          <p className="mt-4 text-sm opacity-75">
            Set up your profile in less than 5 minutes
          </p>
        </div>

        {/* Join Provider Network Footer Button */}
        <div className="mt-12 bg-white rounded-lg md-elevation-4 p-8 text-center">
          <h3 className="text-2xl font-bold mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Already Have a Business Profile?
          </h3>
          <p className="text-lg mb-6" style={{ color: 'var(--md-text-secondary)' }}>
            If you already created your business profile but didn't join the service provider network, you can join anytime.
          </p>
          <Button
            onClick={() => {
              if (!user) {
                window.location.href = '/Login';
              } else {
                navigate(createPageUrl("ProfileManagement"));
              }
            }}
            size="lg"
            className="md-ripple md-elevation-2"
            style={{ backgroundColor: '#3F51B5', color: 'white' }}
          >
            Join Provider Network
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}