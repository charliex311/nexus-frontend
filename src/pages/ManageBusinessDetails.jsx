import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Building2, Loader2, Save, AlertCircle, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Home Services Form
function HomeServicesForm({ details, updateDetail, handleRepeaterAdd, handleRepeaterRemove, handleRepeaterChange }) {
  const services = details.services || [];
  const certifications = details.certifications || [];
  
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 10"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Services Offered</label>
        {services.map((service, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={service.name || ""}
              onChange={(e) => handleRepeaterChange('services', index, 'name', e.target.value)}
              placeholder="Service name"
              className="flex-1"
            />
            <Input
              value={service.price || ""}
              onChange={(e) => handleRepeaterChange('services', index, 'price', e.target.value)}
              placeholder="Starting price"
              className="w-32"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('services', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('services', { name: '', price: '' })}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Licenses & Certifications</label>
        {certifications.map((cert, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={cert || ""}
              onChange={(e) => handleRepeaterChange('certifications', index, null, e.target.value)}
              placeholder="Certification name"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('certifications', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('certifications', '')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Certification
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={details.licensed || false}
              onChange={(e) => updateDetail('licensed', e.target.checked)}
            />
            <span className="text-sm font-medium">Licensed</span>
          </label>
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={details.insured || false}
              onChange={(e) => updateDetail('insured', e.target.checked)}
            />
            <span className="text-sm font-medium">Insured</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Emergency Services Available?</label>
        <select
          value={details.emergency_services || 'no'}
          onChange={(e) => updateDetail('emergency_services', e.target.value)}
          className="w-full px-4 py-2 rounded-lg border bg-white"
        >
          <option value="no">No</option>
          <option value="yes">Yes - 24/7</option>
          <option value="limited">Limited Hours</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Warranty/Guarantee Information</label>
        <Textarea
          value={details.warranty_info || ""}
          onChange={(e) => updateDetail('warranty_info', e.target.value)}
          placeholder="Describe your warranty or guarantee..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Any other details about your business..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Construction & Home Improvement Form
function ConstructionForm({ details, updateDetail, handleRepeaterAdd, handleRepeaterRemove, handleRepeaterChange }) {
  const specialties = details.specialties || [];
  const projectTypes = details.project_types || [];
  
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 15"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Specialties</label>
        {specialties.map((specialty, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={specialty || ""}
              onChange={(e) => handleRepeaterChange('specialties', index, null, e.target.value)}
              placeholder="e.g., Kitchen Remodeling, Roof Repair"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('specialties', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('specialties', '')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Specialty
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Project Types</label>
        <div className="grid md:grid-cols-2 gap-2 mb-2">
          {['Residential', 'Commercial', 'New Construction', 'Remodeling', 'Repairs', 'Emergency Services'].map(type => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={(details.project_types || []).includes(type)}
                onChange={(e) => {
                  const current = details.project_types || [];
                  if (e.target.checked) {
                    updateDetail('project_types', [...current, type]);
                  } else {
                    updateDetail('project_types', current.filter(t => t !== type));
                  }
                }}
              />
              <span className="text-sm">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={details.licensed || false}
              onChange={(e) => updateDetail('licensed', e.target.checked)}
            />
            <span className="text-sm font-medium">Licensed</span>
          </label>
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={details.insured || false}
              onChange={(e) => updateDetail('insured', e.target.checked)}
            />
            <span className="text-sm font-medium">Insured</span>
          </label>
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={details.bonded || false}
              onChange={(e) => updateDetail('bonded', e.target.checked)}
            />
            <span className="text-sm font-medium">Bonded</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">License Number</label>
        <Input
          value={details.license_number || ""}
          onChange={(e) => updateDetail('license_number', e.target.value)}
          placeholder="License #"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Free Estimates?</label>
        <select
          value={details.free_estimates || 'yes'}
          onChange={(e) => updateDetail('free_estimates', e.target.value)}
          className="w-full px-4 py-2 rounded-lg border bg-white"
        >
          <option value="yes">Yes - Free Estimates</option>
          <option value="no">No - Charge for Estimates</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Warranty Information</label>
        <Textarea
          value={details.warranty_info || ""}
          onChange={(e) => updateDetail('warranty_info', e.target.value)}
          placeholder="Describe your warranty coverage..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Any other details about your business..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Real Estate & Property Management Form
function RealEstateForm({ details, updateDetail }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 8"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Specialization</label>
        <div className="grid md:grid-cols-2 gap-2">
          {['Residential Sales', 'Commercial Sales', 'Property Management', 'Rentals', 'Investment Properties', 'Luxury Properties'].map(type => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={(details.specializations || []).includes(type)}
                onChange={(e) => {
                  const current = details.specializations || [];
                  if (e.target.checked) {
                    updateDetail('specializations', [...current, type]);
                  } else {
                    updateDetail('specializations', current.filter(t => t !== type));
                  }
                }}
              />
              <span className="text-sm">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">License Number</label>
        <Input
          value={details.license_number || ""}
          onChange={(e) => updateDetail('license_number', e.target.value)}
          placeholder="Real Estate License #"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Brokerage Name (if applicable)</label>
        <Input
          value={details.brokerage_name || ""}
          onChange={(e) => updateDetail('brokerage_name', e.target.value)}
          placeholder="Brokerage name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Properties Sold/Managed (Last Year)</label>
        <Input
          value={details.properties_count || ""}
          onChange={(e) => updateDetail('properties_count', e.target.value)}
          placeholder="Number of properties"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Awards, certifications, or other notable information..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Marketing & Advertising Form
function MarketingForm({ details, updateDetail, handleRepeaterAdd, handleRepeaterRemove, handleRepeaterChange }) {
  const services = details.services || [];
  
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 5"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Services Offered</label>
        {services.map((service, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={service || ""}
              onChange={(e) => handleRepeaterChange('services', index, null, e.target.value)}
              placeholder="e.g., Social Media Marketing, SEO, Content Creation"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('services', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('services', '')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Industries Served</label>
        <Textarea
          value={details.industries_served || ""}
          onChange={(e) => updateDetail('industries_served', e.target.value)}
          placeholder="e.g., Retail, Healthcare, Technology..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Portfolio/Case Studies URL</label>
        <Input
          value={details.portfolio_url || ""}
          onChange={(e) => updateDetail('portfolio_url', e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Client Results/Stats</label>
        <Textarea
          value={details.client_results || ""}
          onChange={(e) => updateDetail('client_results', e.target.value)}
          placeholder="e.g., 'Increased client revenue by 200%', 'Managed $1M+ in ad spend'"
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Certifications, partnerships, or other details..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Consulting & Coaching Form
function ConsultingForm({ details, updateDetail, handleRepeaterAdd, handleRepeaterRemove }) {
  const specialties = details.specialties || [];
  
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years of Experience</label>
        <Input
          value={details.years_experience || ""}
          onChange={(e) => updateDetail('years_experience', e.target.value)}
          placeholder="e.g., 12"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Areas of Expertise</label>
        {specialties.map((specialty, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={specialty || ""}
              onChange={(e) => {
                const updated = [...specialties];
                updated[index] = e.target.value;
                updateDetail('specialties', updated);
              }}
              placeholder="e.g., Business Strategy, Leadership Development"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('specialties', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('specialties', '')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Expertise Area
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Certifications</label>
        <Textarea
          value={details.certifications || ""}
          onChange={(e) => updateDetail('certifications', e.target.value)}
          placeholder="List your certifications, credentials, and qualifications..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Session Format</label>
        <div className="grid md:grid-cols-2 gap-2">
          {['In-Person', 'Virtual/Online', 'Hybrid', 'On-Site', 'Group Sessions', 'One-on-One'].map(format => (
            <label key={format} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={(details.session_formats || []).includes(format)}
                onChange={(e) => {
                  const current = details.session_formats || [];
                  if (e.target.checked) {
                    updateDetail('session_formats', [...current, format]);
                  } else {
                    updateDetail('session_formats', current.filter(f => f !== format));
                  }
                }}
              />
              <span className="text-sm">{format}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Typical Session Rate</label>
        <Input
          value={details.session_rate || ""}
          onChange={(e) => updateDetail('session_rate', e.target.value)}
          placeholder="e.g., $200/hour or $1,500/day"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Success Stories/Testimonials</label>
        <Textarea
          value={details.success_stories || ""}
          onChange={(e) => updateDetail('success_stories', e.target.value)}
          placeholder="Brief testimonials or success metrics..."
          className="h-32"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Any other relevant details..."
          className="h-24"
        />
      </div>
    </div>
  );
}

// Media & Photography Form
function MediaPhotographyForm({ details, updateDetail }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 7"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Services Offered</label>
        <div className="grid md:grid-cols-2 gap-2">
          {['Wedding Photography', 'Portrait Photography', 'Commercial Photography', 'Event Photography', 'Real Estate Photography', 'Product Photography', 'Video Production', 'Photo Editing'].map(service => (
            <label key={service} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={(details.services || []).includes(service)}
                onChange={(e) => {
                  const current = details.services || [];
                  if (e.target.checked) {
                    updateDetail('services', [...current, service]);
                  } else {
                    updateDetail('services', current.filter(s => s !== service));
                  }
                }}
              />
              <span className="text-sm">{service}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Equipment Used</label>
        <Textarea
          value={details.equipment || ""}
          onChange={(e) => updateDetail('equipment', e.target.value)}
          placeholder="List your camera equipment, lighting, etc..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Portfolio URL</label>
        <Input
          value={details.portfolio_url || ""}
          onChange={(e) => updateDetail('portfolio_url', e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Starting Package Prices</label>
        <Textarea
          value={details.package_prices || ""}
          onChange={(e) => updateDetail('package_prices', e.target.value)}
          placeholder="e.g., Basic: $500, Standard: $1,000, Premium: $2,500"
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Turnaround Time</label>
        <Input
          value={details.turnaround_time || ""}
          onChange={(e) => updateDetail('turnaround_time', e.target.value)}
          placeholder="e.g., 2-3 weeks"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Awards, featured work, or other notable information..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Web Development & Design Form
function WebDevelopmentForm({ details, updateDetail, handleRepeaterAdd, handleRepeaterRemove }) {
  const technologies = details.technologies || [];
  
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 6"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Services Offered</label>
        <div className="grid md:grid-cols-2 gap-2">
          {['Website Design', 'Website Development', 'E-commerce', 'Mobile Apps', 'Web Applications', 'SEO', 'Website Maintenance', 'UI/UX Design'].map(service => (
            <label key={service} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={(details.services || []).includes(service)}
                onChange={(e) => {
                  const current = details.services || [];
                  if (e.target.checked) {
                    updateDetail('services', [...current, service]);
                  } else {
                    updateDetail('services', current.filter(s => s !== service));
                  }
                }}
              />
              <span className="text-sm">{service}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Technologies/Platforms</label>
        {technologies.map((tech, index) => (
          <div key={index} className="flex gap-2 mb-2">
            <Input
              value={tech || ""}
              onChange={(e) => {
                const updated = [...technologies];
                updated[index] = e.target.value;
                updateDetail('technologies', updated);
              }}
              placeholder="e.g., React, WordPress, Shopify"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => handleRepeaterRemove('technologies', index)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => handleRepeaterAdd('technologies', '')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Technology
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Portfolio URL</label>
        <Input
          value={details.portfolio_url || ""}
          onChange={(e) => updateDetail('portfolio_url', e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Typical Project Timeline</label>
        <Input
          value={details.project_timeline || ""}
          onChange={(e) => updateDetail('project_timeline', e.target.value)}
          placeholder="e.g., 4-8 weeks"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Starting Project Rates</label>
        <Textarea
          value={details.project_rates || ""}
          onChange={(e) => updateDetail('project_rates', e.target.value)}
          placeholder="e.g., Basic Website: $2,500+, E-commerce: $5,000+, Custom App: $10,000+"
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Support & Maintenance</label>
        <Textarea
          value={details.support_info || ""}
          onChange={(e) => updateDetail('support_info', e.target.value)}
          placeholder="Describe your maintenance and support packages..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Certifications, notable clients, or other details..."
          className="h-32"
        />
      </div>
    </div>
  );
}

// Generic form for other business types
function GenericBusinessForm({ details, updateDetail }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Years in Business</label>
        <Input
          value={details.years_in_business || ""}
          onChange={(e) => updateDetail('years_in_business', e.target.value)}
          placeholder="e.g., 10"
          type="number"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Services/Products Offered</label>
        <Textarea
          value={details.services_offered || ""}
          onChange={(e) => updateDetail('services_offered', e.target.value)}
          placeholder="Describe your main services or products..."
          className="h-32"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Specializations</label>
        <Textarea
          value={details.specializations || ""}
          onChange={(e) => updateDetail('specializations', e.target.value)}
          placeholder="What makes your business unique?"
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Licenses & Certifications</label>
        <Textarea
          value={details.certifications || ""}
          onChange={(e) => updateDetail('certifications', e.target.value)}
          placeholder="List any relevant licenses or certifications..."
          className="h-24"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Additional Information</label>
        <Textarea
          value={details.additional_info || ""}
          onChange={(e) => updateDetail('additional_info', e.target.value)}
          placeholder="Any other important details about your business..."
          className="h-32"
        />
      </div>
    </div>
  );
}

export default function ManageBusinessDetails() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [businessDetails, setBusinessDetails] = useState({});
  const [uploading, setUploading] = useState(false);

  // Core business info state
  const [businessType, setBusinessType] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.list();
      const listings = response.data || response;
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  useEffect(() => {
    if (listing) {
      setBusinessDetails(listing.business_details || {});
      setBusinessType(listing.business_type || "");
      setCategory(listing.category || "");
    }
  }, [listing]);

  const updateListingMutation = useMutation({
    mutationFn: (data) => listingAPI.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
    },
  });

  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setBusinessDetails(prevDetails => ({
        ...prevDetails,
        [fieldName]: result.file_url
      }));
    } catch (error) {
      alert('Failed to upload file. Please try again.');
    }
    setUploading(false);
  };

  const handleRepeaterAdd = (fieldName, emptyItem) => {
    const current = businessDetails[fieldName] || [];
    setBusinessDetails(prevDetails => ({
      ...prevDetails,
      [fieldName]: [...current, emptyItem]
    }));
  };

  const handleRepeaterRemove = (fieldName, index) => {
    const current = businessDetails[fieldName] || [];
    setBusinessDetails(prevDetails => ({
      ...prevDetails,
      [fieldName]: current.filter((_, i) => i !== index)
    }));
  };

  const handleRepeaterChange = (fieldName, index, key, value) => {
    const current = businessDetails[fieldName] || [];
    const updated = [...current];
    if (key === null) {
      // Simple array of strings
      updated[index] = value;
    } else {
      // Array of objects
      updated[index] = { ...updated[index], [key]: value };
    }
    setBusinessDetails(prevDetails => ({
      ...prevDetails,
      [fieldName]: updated
    }));
  };

  const updateDetail = (key, value) => {
    setBusinessDetails(prevDetails => ({
      ...prevDetails,
      [key]: value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!listing) return;
    
    updateListingMutation.mutate({
      business_type: businessType,
      category: category,
      business_details: businessDetails,
      is_service_provider: listing.is_service_provider || false,
      ein: listing.ein || "",
      certified_provider: listing.certified_provider || false
    });
  };

  const handleJoinProviderNetwork = () => {
    if (!listing) return;
    
    const isUSA = listing.country === "USA";
    const ein = listing.ein || "";

    updateListingMutation.mutate({
      is_service_provider: true,
      ein: isUSA ? ein : undefined,
      certified_provider: isUSA && ein ? true : false
    });
  };

  // Check if business type is eligible for service provider network
  const eligibleBusinessTypes = [
    "Home Services",
    "Construction & Home Improvement",
    "Real Estate & Property Management",
    "Marketing & Advertising",
    "Consulting & Coaching",
    "Media & Photography",
    "Web Development & Design"
  ];

  const isEligibleForServiceProvider = listing &&
    listing.directory_type === 'business' &&
    eligibleBusinessTypes.includes(businessType);

  // Business types and categories mapping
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

  const availableCategories = businessType ? BUSINESS_TYPES_WITH_SERVICES[businessType] || [] : [];

  const handleBusinessTypeChange = (value) => {
    setBusinessType(value);
    setCategory(""); // Reset category when business type changes
  };

  if (isLoading || !listing) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  const renderDetailsForm = () => {
    if (!businessType) {
      return (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
          <p style={{ color: 'var(--md-text-secondary)' }}>
            Please select a business type above first.
          </p>
        </div>
      );
    }

    const formProps = {
      details: businessDetails,
      updateDetail,
      handleRepeaterAdd,
      handleRepeaterRemove,
      handleRepeaterChange,
      handleFileUpload,
      uploading
    };

    // Render appropriate form based on business_type
    switch (businessType) {
      case "Home Services":
        return <HomeServicesForm {...formProps} />;
      case "Construction & Home Improvement":
        return <ConstructionForm {...formProps} />;
      case "Real Estate & Property Management":
        return <RealEstateForm {...formProps} />;
      case "Marketing & Advertising":
        return <MarketingForm {...formProps} />;
      case "Consulting & Coaching":
        return <ConsultingForm {...formProps} />;
      case "Media & Photography":
        return <MediaPhotographyForm {...formProps} />;
      case "Web Development & Design":
        return <WebDevelopmentForm {...formProps} />;
      default:
        return <GenericBusinessForm {...formProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Building2 className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Business Details
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing.company_name}
              </p>
            </div>
          </div>

          {/* Service Provider Network Section */}
          {isEligibleForServiceProvider && !listing.is_service_provider && (
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200 mb-8">
              <h3 className="text-xl font-medium mb-3 text-blue-900">
                Join Service Provider Network
              </h3>
              <p className="text-sm mb-4 text-blue-800">
                Join our service provider network to receive qualified leads from customers requesting services. Pay only $5 per accepted lead.
              </p>
              <ul className="text-sm text-blue-800 mb-4 space-y-1">
                <li>• Get matched with customers actively seeking your services</li>
                <li>• No monthly fees - pay only when you accept a lead</li>
                <li>• Appear first in customer search results</li>
                {listing.country === "USA" && (
                  <li>• USA companies: Add EIN to become a Certified Provider</li>
                )}
              </ul>
              <Button
                onClick={handleJoinProviderNetwork}
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                {updateListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Joining...
                  </>
                ) : (
                  'Join Provider Network'
                )}
              </Button>
            </div>
          )}

          {/* Provider Network Status */}
          {listing.is_service_provider && (
            <div className="bg-green-50 rounded-lg p-6 border border-green-200 mb-8">
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: '#4CAF5020' }}
                >
                  <Building2 className="w-6 h-6" style={{ color: '#4CAF50' }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium mb-2 text-green-900">
                    {listing.certified_provider ? '✓ Certified Service Provider' : '✓ Service Provider Network Member'}
                  </h3>
                  <p className="text-sm text-green-800 mb-3">
                    Your business is part of our service provider network and will receive qualified leads.
                  </p>

                  {listing.country === "USA" && !listing.certified_provider && (
                    <div className="bg-white rounded-lg p-4 border border-green-300">
                      <p className="text-sm text-green-900 mb-3">
                        <strong>Become a Certified Provider:</strong> Add your EIN to get certified status and a badge in search results.
                      </p>
                      <div className="flex gap-3">
                        <Input
                          value={listing.ein || ""}
                          onChange={(e) => updateListingMutation.mutate({ ein: e.target.value })}
                          placeholder="12-3456789"
                          className="flex-1"
                        />
                        <Button
                          onClick={() => updateListingMutation.mutate({
                            ein: listing.ein,
                            certified_provider: listing.ein ? true : false
                          })}
                          disabled={!listing.ein || updateListingMutation.isPending}
                          style={{ backgroundColor: '#4CAF50', color: 'white' }}
                        >
                          {updateListingMutation.isPending ? 'Saving...' : 'Verify EIN'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {listing.certified_provider && (
                    <div className="flex items-center gap-2 text-sm text-green-900">
                      <span className="px-3 py-1 bg-white rounded-full border border-green-300 font-medium">
                        EIN Verified: {listing.ein}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-6">
            {/* Core Business Information Section */}
            <div className="border-b pb-6">
              <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Core Business Information
              </h2>
              
              {/* Business Type */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Business Type *
                </label>
                <select
                  value={businessType}
                  onChange={(e) => handleBusinessTypeChange(e.target.value)}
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

              {/* Category/Service */}
              {businessType && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Service/Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="w-full px-4 py-2 rounded-lg border bg-white text-sm"
                    style={{ color: 'var(--md-text-primary)' }}
                  >
                    <option value="">Select a service</option>
                    {availableCategories.map(service => (
                      <option key={service} value={service}>{service}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Business Type Specific Details Section */}
            <div className="pt-4">
              <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Additional Business Details
              </h2>
              {renderDetailsForm()}
            </div>

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || uploading}
                className="md-ripple"
                style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
              >
                {updateListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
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