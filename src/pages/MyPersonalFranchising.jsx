import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/components/localBase44";

export default function MyPersonalFranchising({ embedded = false }) {
  const navigate = useNavigate();

  return (
    <div className={embedded ? "" : "min-h-screen bg-gray-50 p-4 md:p-8"}>
      <div className={embedded ? "" : "max-w-6xl mx-auto"}>
        {!embedded && (
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl("ProfileManagement"))}
            className="mb-6 md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Account
          </Button>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-12 h-12" style={{ color: '#9C27B0' }} />
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Franchising Opportunities
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Explore franchise opportunities
              </p>
            </div>
          </div>

          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No saved franchise opportunities</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Browse available franchises in the directory
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}