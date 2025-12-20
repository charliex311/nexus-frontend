import React from "react";
import { Bell, Lock, Globe, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/components/localBase44";

export default function Settings() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-medium mb-8" style={{ color: 'var(--md-text-primary)' }}>
          Settings
        </h1>

        <div className="space-y-6">
          {/* Notifications */}
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
              <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Notifications
              </h2>
            </div>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Manage how you receive notifications
            </p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span style={{ color: 'var(--md-text-primary)' }}>Email notifications</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span style={{ color: 'var(--md-text-primary)' }}>New review notifications</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" />
                <span style={{ color: 'var(--md-text-primary)' }}>Marketing emails</span>
              </label>
            </div>
          </div>

          {/* Privacy */}
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
              <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Privacy
              </h2>
            </div>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Control your privacy settings
            </p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span style={{ color: 'var(--md-text-primary)' }}>Show my name on reviews</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4" defaultChecked />
                <span style={{ color: 'var(--md-text-primary)' }}>Allow search engines to index my profile</span>
              </label>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
              <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Security
              </h2>
            </div>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Manage your account security
            </p>
            <Button
              variant="outline"
              className="md-ripple"
            >
              Change Password
            </Button>
          </div>

          {/* Language & Region */}
          <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
              <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Language & Region
              </h2>
            </div>
            <p className="mb-4" style={{ color: 'var(--md-text-secondary)' }}>
              Set your language and region preferences
            </p>
            <select className="px-4 py-2 rounded-lg border bg-white text-sm cursor-pointer">
              <option>English (US)</option>
              <option>Spanish</option>
              <option>French</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}