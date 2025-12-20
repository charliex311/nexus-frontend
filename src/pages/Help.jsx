import React from "react";
import { HelpCircle, MessageCircle, Mail, Phone, Book } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Help() {
  const faqs = [
    {
      question: "How do I add my business to the directory?",
      answer: "Click the 'Add Your Business' button in the header and fill out the required information about your business."
    },
    {
      question: "How can I write a review?",
      answer: "Navigate to any business listing page and click the 'Write a Review' button to share your experience."
    },
    {
      question: "How do I edit my profile?",
      answer: "Click on your profile icon in the top right corner and select 'Account' to edit your information."
    },
    {
      question: "How can I verify my business?",
      answer: "Contact our support team to start the verification process for your business listing."
    },
    {
      question: "Can I upload images with my review?",
      answer: "Yes! You can upload up to 3 images when writing a review to share your experience visually."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HelpCircle className="w-12 h-12" style={{ color: 'var(--md-primary)' }} />
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Help Center
            </h1>
          </div>
          <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
            Find answers to common questions and get support
          </p>
        </div>

        {/* Contact Options */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg md-elevation-4 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <MessageCircle className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Live Chat
            </h3>
            <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
              Chat with our support team
            </p>
            <Button
              className="w-full md-ripple"
              style={{ 
                backgroundColor: 'var(--md-primary)',
                color: 'white'
              }}
            >
              Start Chat
            </Button>
          </div>

          <div className="bg-white rounded-lg md-elevation-4 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Mail className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Email Support
            </h3>
            <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
              Send us an email
            </p>
            <Button
              variant="outline"
              className="w-full md-ripple"
              onClick={() => window.location.href = 'mailto:support@golocal.com'}
            >
              Send Email
            </Button>
          </div>

          <div className="bg-white rounded-lg md-elevation-4 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Phone className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Phone Support
            </h3>
            <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
              Call us directly
            </p>
            <Button
              variant="outline"
              className="w-full md-ripple"
              onClick={() => window.location.href = 'tel:+15555551234'}
            >
              Call Now
            </Button>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
          <div className="flex items-center gap-3 mb-6">
            <Book className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border-b pb-4 last:border-b-0">
                <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  {faq.question}
                </h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}