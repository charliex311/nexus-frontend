import React from "react";
import { Shield } from "lucide-react";

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div 
            className="w-16 h-16 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <Shield className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div>
            <h1 className="text-4xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Terms of Use
            </h1>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg md-elevation-4 p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Acceptance of Terms
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Welcome to Go Local by PlentyFlow. By using our website and services, you agree to comply with and be bound by the following terms and conditions of use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Description of Service
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Go Local is an online directory platform that connects users with local businesses, AI tools, and community resources. We provide a platform for discovery, reviews, and connections.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              User Responsibilities
            </h2>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Provide accurate and current information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Respect intellectual property rights</li>
              <li>Use the service in compliance with all applicable laws</li>
              <li>Behave respectfully toward other users and businesses</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Content Guidelines
            </h2>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              When posting reviews, comments, or other content, you agree to:
            </p>
            <ul className="list-disc pl-6 space-y-2" style={{ color: 'var(--md-text-secondary)' }}>
              <li>Provide honest and accurate information based on your experience</li>
              <li>Avoid offensive, defamatory, or inappropriate content</li>
              <li>Not post spam or promotional content</li>
              <li>Respect privacy and not share personal information of others</li>
              <li>Not manipulate ratings or reviews</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Intellectual Property
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              All content on Go Local, including text, graphics, logos, and software, is the property of PlentyFlow or its content suppliers and is protected by copyright and trademark laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Privacy
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Your use of Go Local is also governed by our Privacy Policy. Please review our Privacy Policy to understand how we collect and use your information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Disclaimer
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Go Local provides information and a platform for connections. We do not guarantee the accuracy of business information or the quality of services provided by listed businesses. Users engage with businesses at their own discretion.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Termination
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              We reserve the right to terminate or suspend access to our service immediately, without prior notice, for conduct that we believe violates these Terms of Use or is harmful to other users or the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
              Contact Information
            </h2>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              If you have any questions about these Terms of Use, please contact us through our Contact Us page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}