import React from "react";
import { Lock } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div 
            className="w-16 h-16 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <Lock className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div>
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Privacy Policy
            </h1>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg md-elevation-4 p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Introduction
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Go Local by PlentyFlow ("we," "our," or "us") respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your information when you use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Information We Collect
            </h2>
            <h3 className="text-xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              Personal Information
            </h3>
            <ul className="list-disc pl-6 space-y-2 mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Name and contact information (email, phone number)</li>
              <li>Business information (for business accounts)</li>
              <li>Account credentials</li>
              <li>Profile information</li>
            </ul>

            <h3 className="text-xl font-medium mb-3" style={{ color: 'var(--md-text-primary)' }}>
              Usage Information
            </h3>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Browsing activity and preferences</li>
              <li>Search queries</li>
              <li>Reviews and ratings you post</li>
              <li>Interactions with businesses</li>
              <li>Device and browser information</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              How We Use Your Information
            </h2>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Provide and improve our services</li>
              <li>Personalize your experience</li>
              <li>Connect you with local businesses</li>
              <li>Process your reviews and ratings</li>
              <li>Send service-related communications</li>
              <li>Respond to your inquiries and support requests</li>
              <li>Analyze usage patterns and improve functionality</li>
              <li>Prevent fraud and ensure security</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Information Sharing
            </h2>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              We do not sell your personal information. We may share your information in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>With businesses when you interact with their listings</li>
              <li>Publicly when you post reviews (name and review content)</li>
              <li>With service providers who assist in our operations</li>
              <li>When required by law or to protect our rights</li>
              <li>With your consent</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Data Security
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Your Rights
            </h2>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              You have the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Access your personal information</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your information</li>
              <li>Opt-out of marketing communications</li>
              <li>Export your data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Cookies and Tracking
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              We use cookies and similar tracking technologies to enhance your experience, analyze usage patterns, and deliver personalized content. You can control cookie preferences through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Children's Privacy
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Our service is not directed to children under 13. We do not knowingly collect personal information from children under 13. If you believe we have collected such information, please contact us.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Changes to This Policy
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Contact Us
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              If you have questions about this Privacy Policy or our data practices, please contact us through our Contact Us page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}