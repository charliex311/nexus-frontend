import React from "react";
import { base44 } from "@/components/localBase44";
import { useQuery } from "@tanstack/react-query";
import { User, Mail, Calendar, Shield, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { authService } from "@/services/auth";

export default function Profile() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const response = await authService.me();
      return response.success ? response.data : null;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-medium mb-8" style={{ color: 'var(--md-text-primary)' }}>
          My Profile
        </h1>

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden">
          <div 
            className="p-8"
            style={{ backgroundColor: 'var(--md-primary-light)' }}
          >
            <div className="flex items-center gap-6">
              <div 
                className="w-24 h-24 rounded-full flex items-center justify-center md-elevation-2"
                style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
              >
                <User className="w-12 h-12" />
              </div>
              <div>
                <h2 className="text-2xl font-medium mb-1" style={{ color: 'var(--md-text-primary)' }}>
                  {user?.full_name || 'User'}
                </h2>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {user?.email}
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                  <h3 className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                    Email
                  </h3>
                </div>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {user?.email}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                  <h3 className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                    Role
                  </h3>
                </div>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {user?.role === 'admin' ? 'Administrator' : 'Member'}
                </p>
              </div>

              {user?.created_date && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="w-5 h-5" style={{ color: 'var(--md-primary)' }} />
                    <h3 className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                      Member Since
                    </h3>
                  </div>
                  <p style={{ color: 'var(--md-text-secondary)' }}>
                    {format(new Date(user.created_date), 'MMMM d, yyyy')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}