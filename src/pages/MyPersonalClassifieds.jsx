
import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Tag, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MyPersonalClassifieds({ embedded = false }) {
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
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Tag className="w-12 h-12" style={{ color: '#9C27B0' }} />
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  My Classifieds
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  Manage your classified listings
                </p>
              </div>
            </div>
            <Button
              onClick={() => navigate(createPageUrl("Classifieds"))}
              className="md-ripple"
              style={{ backgroundColor: '#9C27B0', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Post Classified
            </Button>
          </div>

          <div className="text-center py-12">
            <Tag className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No classifieds yet</h3>
            <p style={{ color: 'var(--md-text-secondary)' }}>
              Post your first classified listing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
