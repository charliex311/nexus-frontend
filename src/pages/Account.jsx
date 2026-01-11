import React, { useState } from "react";
import { authService } from "@/services/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Mail, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Account() {
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const userData = await authService.me();
      setFullName(userData.full_name || userData.name || "");
      return userData;
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data) => {
      const response = await authService.updateMe({ name: data.full_name });
      if (!response.success) {
        throw new Error(response.message || "Failed to update profile");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      setIsEditing(false);
    },
  });

  const handleSave = () => {
    if (fullName.trim()) {
      updateUserMutation.mutate({ full_name: fullName });
    }
  };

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
          Account Settings
        </h1>

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden p-8">
          <h2 className="text-2xl font-medium mb-6" style={{ color: 'var(--md-text-primary)' }}>
            Personal Information
          </h2>

          <div className="space-y-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <User className="w-4 h-4" />
                Full Name
              </label>
              <Input
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setIsEditing(true);
                }}
                placeholder="Enter your full name"
                className="w-full"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Mail className="w-4 h-4" />
                Email
              </label>
              <Input
                value={user?.email || ""}
                disabled
                className="w-full bg-gray-100"
              />
              <p className="text-sm mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                Email cannot be changed
              </p>
            </div>

            {isEditing && (
              <div className="flex gap-3">
                <Button
                  onClick={handleSave}
                  disabled={updateUserMutation.isPending}
                  className="md-ripple"
                  style={{ 
                    backgroundColor: 'var(--md-primary)',
                    color: 'white'
                  }}
                >
                  {updateUserMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setFullName(user?.full_name || "");
                    setIsEditing(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}