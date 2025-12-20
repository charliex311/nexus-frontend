import React from "react";
import { FileText } from "lucide-react";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div 
            className="w-16 h-16 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <FileText className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div>
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Terms of Service
            </h1>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg md-elevation-4 p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Agreement to Terms
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              By accessing and using Go Local by PlentyFlow, you accept and agree to be bound by the terms and provision of this agreement.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Use of Service
            </h2>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Go Local provides a platform for businesses to list their services and for users to discover and connect with local service providers.
            </p>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              You agree to use the service only for lawful purposes and in accordance with these Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              User Accounts
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Business Listings
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Business owners are responsible for the accuracy of their listing information. Go Local reserves the right to remove or modify listings that violate our policies or terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Reviews and Content
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Users may post reviews and content. By posting, you grant Go Local a non-exclusive, royalty-free license to use, reproduce, and display your content. You are responsible for the content you post.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Prohibited Activities
            </h2>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Posting false or misleading information</li>
              <li>Harassment or abuse of other users</li>
              <li>Violation of intellectual property rights</li>
              <li>Attempting to gain unauthorized access</li>
              <li>Using the service for illegal purposes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Limitation of Liability
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Go Local is not responsible for the quality of services provided by businesses listed on our platform. We act as a directory service only.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Changes to Terms
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Contact
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              If you have questions about these Terms of Service, please contact us through our Contact Us page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}