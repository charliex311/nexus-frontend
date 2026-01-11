import React, { useState, useEffect } from "react";
import { authService } from "@/services/auth";
import { fileUploadService } from "@/services/integrations";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Settings, User, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function MyPersonalProfile({ embedded = false }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [profilePic, setProfilePic] = useState("");
  const [uploadingPic, setUploadingPic] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    full_name: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: ""
  });

  useEffect(() => {
    const loadUser = async () => {
      const userData = await authService.me();
      setUser(userData);
      setProfilePic(userData.profile_pic || userData.profile_picture || "");
      setContactInfo({
        full_name: userData.full_name || userData.name || "",
        phone: userData.phone || "",
        address: userData.address || "",
        city: userData.city || "",
        state: userData.state || "",
        zip: userData.zip || ""
      });
    };
    loadUser();
  }, []);

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      const response = await authService.updateMe(data);
      if (!response.success) {
        throw new Error(response.message || "Failed to update profile");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-user'] });
      alert('Profile updated successfully!');
    },
  });

  const handleProfilePicUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingPic(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setProfilePic(result.file_url);
      updateProfileMutation.mutate({ profile_picture: result.file_url });
    } catch (error) {
      alert('Failed to upload profile picture. Please try again.');
    }
    setUploadingPic(false);
  };

  const handleSaveContactInfo = () => {
    updateProfileMutation.mutate({
      name: contactInfo.full_name,
      phone: contactInfo.phone,
      address: contactInfo.address,
      city: contactInfo.city,
      state: contactInfo.state,
      zip: contactInfo.zip
    });
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className={embedded ? "" : "min-h-screen bg-gray-50 p-4 md:p-8"}>
      <div className={embedded ? "" : "max-w-4xl mx-auto"}>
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
          <div className="flex items-center gap-3 mb-8">
            <Settings className="w-12 h-12" style={{ color: '#607D8B' }} />
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Profile & Contact Information
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                This information is only visible to service providers when a job is accepted
              </p>
            </div>
          </div>

          <div className="flex items-start gap-8 mb-8">
            <div>
              <label className="block text-sm font-medium mb-2">Profile Picture</label>
              <div className="relative">
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover md-elevation-2"
                  />
                ) : (
                  <div 
                    className="w-32 h-32 rounded-full flex items-center justify-center md-elevation-2"
                    style={{ backgroundColor: 'var(--md-primary-light)' }}
                  >
                    <User className="w-16 h-16" style={{ color: 'var(--md-primary)' }} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePicUpload}
                  disabled={uploadingPic}
                  className="hidden"
                  id="profile-pic-upload"
                />
                <label
                  htmlFor="profile-pic-upload"
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer md-elevation-2"
                  style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
                >
                  {uploadingPic ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </label>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <Input
                    value={contactInfo.full_name}
                    onChange={(e) => setContactInfo({ ...contactInfo, full_name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone Number</label>
                  <Input
                    value={contactInfo.phone}
                    onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Street Address</label>
                <Input
                  value={contactInfo.address}
                  onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                  placeholder="123 Main St"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <Input
                    value={contactInfo.city}
                    onChange={(e) => setContactInfo({ ...contactInfo, city: e.target.value })}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">State</label>
                  <Input
                    value={contactInfo.state}
                    onChange={(e) => setContactInfo({ ...contactInfo, state: e.target.value })}
                    placeholder="NY"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">ZIP Code</label>
                  <Input
                    value={contactInfo.zip}
                    onChange={(e) => setContactInfo({ ...contactInfo, zip: e.target.value })}
                    placeholder="10001"
                  />
                </div>
              </div>

              <Button
                onClick={handleSaveContactInfo}
                disabled={updateProfileMutation.isPending}
                style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Contact Info'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}