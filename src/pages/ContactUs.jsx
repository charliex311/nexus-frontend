import React, { useState } from "react";
import { base44 } from "@/components/localBase44";
import { useMutation } from "@tanstack/react-query";
import { Mail, Phone, MapPin, Send, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const sendMessageMutation = useMutation({
    mutationFn: async (data) => {
      await base44.integrations.Core.SendEmail({
        to: "support@golocal.com",
        subject: `Contact Form: ${data.subject}`,
        body: `From: ${data.name} (${data.email})\n\nSubject: ${data.subject}\n\nMessage:\n${data.message}`
      });
      
      // Send confirmation to user
      await base44.integrations.Core.SendEmail({
        to: data.email,
        subject: "We received your message",
        body: `Hi ${data.name},\n\nThank you for contacting Go Local. We've received your message and will get back to you as soon as possible.\n\nBest regards,\nGo Local Team`
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      setTimeout(() => {
        setFormData({ name: "", email: "", subject: "", message: "" });
        setSubmitted(false);
      }, 5000);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageMutation.mutate(formData);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center">
        <div className="bg-white rounded-lg md-elevation-4 p-12 text-center max-w-2xl">
          <div 
            className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <CheckCircle className="w-12 h-12" style={{ color: 'var(--md-primary)' }} />
          </div>
          <h2 className="text-3xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Message Sent!
          </h2>
          <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
            Thank you for contacting us. We'll get back to you as soon as possible.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
            Contact Us
          </h1>
          <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Mail className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Email
            </h3>
            <a href="mailto:support@golocal.com" className="text-sm hover:underline" style={{ color: 'var(--md-text-secondary)' }}>
              support@golocal.com
            </a>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <Phone className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Phone
            </h3>
            <a href="tel:+15555551234" className="text-sm hover:underline" style={{ color: 'var(--md-text-secondary)' }}>
              (555) 555-1234
            </a>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6 text-center">
            <div 
              className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
              style={{ backgroundColor: 'var(--md-primary-light)' }}
            >
              <MapPin className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
            </div>
            <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
              Location
            </h3>
            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
              Nationwide Service
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
            Send us a Message
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Your Name *
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  required
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Your Email *
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                  required
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Subject *
              </label>
              <Input
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="How can we help you?"
                required
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                Message *
              </label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Tell us more about your inquiry..."
                required
                className="w-full h-40"
              />
            </div>

            <Button
              type="submit"
              disabled={sendMessageMutation.isPending}
              className="md-ripple md-elevation-2"
              style={{ 
                backgroundColor: 'var(--md-primary)',
                color: 'white'
              }}
            >
              {sendMessageMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}