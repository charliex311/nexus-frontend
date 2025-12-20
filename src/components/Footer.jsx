import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t mt-12" style={{ borderColor: 'var(--md-divider)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo/Brand */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[#3F51B5] to-[#E91E63] rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Go Local
              </span>
              <span className="text-sm ml-2" style={{ color: 'var(--md-text-secondary)' }}>
                by PlentyFlow
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link 
              to={createPageUrl("ServiceProviders")}
              className="text-sm hover:underline md-transition"
              style={{ color: 'var(--md-text-secondary)' }}
            >
              Service Providers
            </Link>
            <Link 
              to={createPageUrl("TermsOfService")}
              className="text-sm hover:underline md-transition"
              style={{ color: 'var(--md-text-secondary)' }}
            >
              Terms of Service
            </Link>
            <Link 
              to={createPageUrl("TermsOfUse")}
              className="text-sm hover:underline md-transition"
              style={{ color: 'var(--md-text-secondary)' }}
            >
              Terms of Use
            </Link>
            <Link 
              to={createPageUrl("PrivacyPolicy")}
              className="text-sm hover:underline md-transition"
              style={{ color: 'var(--md-text-secondary)' }}
            >
              Privacy Policy
            </Link>
            <Link 
              to={createPageUrl("ContactUs")}
              className="text-sm hover:underline md-transition"
              style={{ color: 'var(--md-text-secondary)' }}
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-6 border-t text-center" style={{ borderColor: 'var(--md-divider)' }}>
          <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
            © {new Date().getFullYear()} Go Local by PlentyFlow. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}