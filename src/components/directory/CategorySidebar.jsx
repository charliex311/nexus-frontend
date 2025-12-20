import React from "react";
import { Building2, Brain, Heart, ChevronRight, ExternalLink } from "lucide-react";

const CATEGORIES = {
  business: [
    "Web Development & Design",
    "Marketing & Advertising",
    "Real Estate & Property Management",
    "Health & Wellness Services",
    "Automotive Services",
    "Finance & Accounting",
    "Legal Services",
    "Education & Training",
    "Construction & Home Improvement",
    "Travel & Hospitality",
    "Entertainment & Events",
    "Food & Beverage Businesses",
    "E-commerce & Retail",
    "Manufacturing & Industrial",
    "Cleaning & Maintenance Services",
    "IT & Software Services",
    "Consulting & Coaching",
    "Logistics & Transportation",
    "Beauty & Personal Care",
    "Media & Photography",
    "Nonprofit & Community Organizations",
    "Agriculture & Farming",
    "Fitness & Sports",
    "Pet Services",
    "Printing & Publishing",
    "Fashion & Apparel",
    "Security Services",
    "Energy & Environmental Services",
    "Childcare & Elderly Care",
    "Freelance & Gig Services"
  ],
  ai: [
    "AI Chatbots & Virtual Assistants",
    "AI Image Generation",
    "AI Video Creation & Editing",
    "AI Audio & Music Tools",
    "AI Writing & Content Generation",
    "AI Coding & Developer Tools",
    "AI Marketing & Ad Creation",
    "AI SEO Optimization",
    "AI Social Media Management",
    "AI Analytics & Data Tools",
    "AI Automation & Workflow Management",
    "AI Customer Support Tools",
    "AI Business Intelligence & Insights",
    "AI Translation & Language Tools",
    "AI Education & Learning Platforms",
    "AI Healthcare & Medical Applications",
    "AI Finance & Investment Tools",
    "AI Design & UX Tools",
    "AI Security & Fraud Detection",
    "AI HR & Recruiting Tools",
    "AI Legal Document Automation",
    "AI Sales & CRM Tools",
    "AI Real Estate & Property Tools",
    "AI Gaming & Simulation Tools",
    "AI Research & Innovation Platforms"
  ],
  help: [
    "Food Assistance & Pantries",
    "Homeless Shelters & Housing Help",
    "Family & Child Support Programs",
    "Domestic Violence & Abuse Support",
    "Mental Health & Counseling Services",
    "Addiction & Recovery Programs",
    "Employment & Job Placement Services",
    "Education Grants & Scholarships",
    "Small Business Loans & Grants",
    "Rent & Utility Assistance",
    "Disaster Relief & Emergency Aid",
    "Legal Aid & Advocacy Services",
    "Veteran Support Programs",
    "Elderly & Disability Assistance",
    "Immigration & Refugee Services",
    "Medical & Health Care Assistance",
    "Transportation Assistance",
    "Financial Literacy & Budgeting Help",
    "Youth & Mentorship Programs",
    "Reentry & Rehabilitation Programs",
    "Community Centers & Outreach",
    "Technology Access & Training",
    "Women's Empowerment Programs",
    "Environmental & Sustainability Programs",
    "Animal Rescue & Welfare Services"
  ]
};

const ICONS = {
  business: Building2,
  ai: Brain,
  help: Heart
};

const COLORS = {
  business: "#3F51B5",
  ai: "#E91E63",
  help: "#00BCD4"
};

export default function CategorySidebar({ selectedDirectory, selectedCategory, onCategorySelect }) {
  const categories = CATEGORIES[selectedDirectory] || [];
  const Icon = ICONS[selectedDirectory];
  const color = COLORS[selectedDirectory];
  
  return (
    <aside className="w-full lg:w-80 space-y-4">
      <div className="bg-white md-elevation-2 rounded-lg overflow-hidden">
        <div 
          className="p-6"
          style={{ backgroundColor: color }}
        >
          <div className="flex items-center gap-3 text-white">
            <Icon className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-medium">
                {selectedDirectory.charAt(0).toUpperCase() + selectedDirectory.slice(1)}
              </h2>
              <p className="text-sm opacity-90">Select a category</p>
            </div>
          </div>
        </div>
        
        <div className="overflow-y-auto max-h-[calc(100vh-200px)]">
          <div className="p-2">
            <button
              onClick={() => onCategorySelect("all")}
              className={`w-full text-left px-4 py-3 rounded-lg mb-1 md-ripple md-transition flex items-center justify-between group ${
                selectedCategory === "all" 
                  ? "md-elevation-1" 
                  : "hover:bg-gray-50"
              }`}
              style={{
                backgroundColor: selectedCategory === "all" ? `${color}10` : "transparent",
                color: selectedCategory === "all" ? color : "var(--md-text-primary)"
              }}
            >
              <span className="font-medium">All Categories</span>
              <ChevronRight 
                className={`w-4 h-4 md-transition ${selectedCategory === "all" ? "" : "opacity-0 group-hover:opacity-100"}`}
                style={{ color: color }}
              />
            </button>
            
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => onCategorySelect(category)}
                className={`w-full text-left px-4 py-3 rounded-lg mb-1 md-ripple md-transition flex items-center justify-between group ${
                  selectedCategory === category 
                    ? "md-elevation-1" 
                    : "hover:bg-gray-50"
                }`}
                style={{
                  backgroundColor: selectedCategory === category ? `${color}10` : "transparent",
                  color: selectedCategory === category ? color : "var(--md-text-primary)"
                }}
              >
                <span className="font-medium">{category}</span>
                <ChevronRight 
                  className={`w-4 h-4 md-transition ${selectedCategory === category ? "" : "opacity-0 group-hover:opacity-100"}`}
                  style={{ color: color }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advertisement Section - Outside scrollable area */}
      <div className="bg-white md-elevation-2 rounded-lg overflow-hidden p-6">
        <h3 className="text-sm font-medium mb-3" style={{ color: 'var(--md-text-secondary)' }}>
          Advertisement
        </h3>
        <div 
          className="w-full h-48 rounded-lg flex items-center justify-center text-sm"
          style={{ 
            backgroundColor: `${color}10`,
            color: 'var(--md-text-secondary)' 
          }}
        >
          Ad Space Available
        </div>
      </div>

      {/* Powered by PlentyFlow */}
      <div className="bg-white md-elevation-2 rounded-lg overflow-hidden p-4">
        <a
          href="https://www.plentyflow.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-sm font-medium hover:opacity-70 md-transition"
          style={{ color: 'var(--md-text-secondary)' }}
        >
          Powered by <span style={{ color: color }}>PlentyFlow</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </aside>
  );
}