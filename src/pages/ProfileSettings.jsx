import React, { useState, useRef } from "react";
import { authService } from "@/services/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  User, 
  Mail, 
  Loader2, 
  Save, 
  ArrowLeft,
  Camera,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfileSettings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  
  // Profile state
  const [fullName, setFullName] = useState("");
  const [profilePicture, setProfilePicture] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  
  // Password state
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Messages
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch user data
  const { data: user, isLoading } = useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const userData = await authService.me();
      setFullName(userData.full_name || userData.name || "");
      setProfilePicture(userData.profile_picture || "");
      return userData;
    },
  });

  // Update profile mutation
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
      setIsEditingProfile(false);
      setSuccessMessage("Profile updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Failed to update profile");
      setTimeout(() => setErrorMessage(""), 5000);
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data) => {
      const response = await authService.changePassword(data);
      if (!response.success) {
        throw new Error(response.message || "Failed to change password");
      }
      return response;
    },
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordSection(false);
      setSuccessMessage("Password changed successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    },
    onError: (error) => {
      setErrorMessage(error.message || "Failed to change password");
      setTimeout(() => setErrorMessage(""), 5000);
    },
  });

  // Handle profile photo upload using dedicated endpoint (Point 14 from auth.md)
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image size must be less than 5MB");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    setUploadingPhoto(true);
    setErrorMessage("");

    try {
      // Use dedicated profile picture upload endpoint
      // POST /api/auth/profile-picture (automatically deletes old picture)
      const response = await authService.uploadProfilePicture(file);
      
      if (response.success) {
        setProfilePicture(response.data.profile_picture);
        queryClient.invalidateQueries({ queryKey: ['current-user'] });
        setSuccessMessage("Profile picture updated successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(response.message || "Failed to upload profile picture");
      }
    } catch (error) {
      setErrorMessage(error.message || "Failed to upload photo. Please try again.");
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Handle profile photo delete using dedicated endpoint (Point 15 from auth.md)
  const handleDeletePhoto = async () => {
    if (!profilePicture) return;
    
    const confirmed = window.confirm("Are you sure you want to remove your profile picture?");
    if (!confirmed) return;

    setDeletingPhoto(true);
    setErrorMessage("");

    try {
      // Use dedicated profile picture delete endpoint
      // DELETE /api/auth/profile-picture
      const response = await authService.deleteProfilePicture();
      
      if (response.success) {
        setProfilePicture("");
        queryClient.invalidateQueries({ queryKey: ['current-user'] });
        setSuccessMessage("Profile picture removed successfully!");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        throw new Error(response.message || "Failed to delete profile picture");
      }
    } catch (error) {
      setErrorMessage(error.message || "Failed to remove photo. Please try again.");
      setTimeout(() => setErrorMessage(""), 5000);
    } finally {
      setDeletingPhoto(false);
    }
  };

  // Handle profile save (name only - profile picture is handled separately)
  const handleSaveProfile = () => {
    if (!fullName.trim()) {
      setErrorMessage("Name cannot be empty");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }
    
    updateProfileMutation.mutate({ 
      name: fullName.trim()
    });
  };

  // Handle password change
  const handleChangePassword = () => {
    setErrorMessage("");
    
    // Validation
    if (!currentPassword) {
      setErrorMessage("Current password is required");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }
    
    if (!newPassword) {
      setErrorMessage("New password is required");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }
    
    if (newPassword.length < 8) {
      setErrorMessage("New password must be at least 8 characters");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setErrorMessage("New passwords do not match");
      setTimeout(() => setErrorMessage(""), 5000);
      return;
    }

    changePasswordMutation.mutate({
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: confirmPassword,
    });
  };

  // Cancel profile editing
  const handleCancelProfile = () => {
    setFullName(user?.full_name || user?.name || "");
    setProfilePicture(user?.profile_picture || "");
    setIsEditingProfile(false);
  };

  // Cancel password change
  const handleCancelPassword = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPasswordSection(false);
    setErrorMessage("");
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
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="md-ripple"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
            Profile Settings
          </h1>
        </div>

        {/* Success/Error Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-800">{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-red-800">{errorMessage}</span>
          </div>
        )}

        {/* Profile Section */}
        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden mb-6">
          <div className="p-6 border-b" style={{ borderColor: 'var(--md-divider)' }}>
            <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Profile Information
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--md-text-secondary)' }}>
              Update your profile photo and personal information
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Profile Photo */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 md-elevation-2">
                  {profilePicture ? (
                    <img 
                      src={profilePicture} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-12 h-12" style={{ color: 'var(--md-text-secondary)' }} />
                    </div>
                  )}
                </div>
                
                {uploadingPhoto && (
                  <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h3 className="font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Profile Photo
                </h3>
                <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                  JPG, PNG, GIF or WebP. Max size 5MB.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhoto || deletingPhoto}
                    className="md-ripple"
                  >
                    {uploadingPhoto ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4 mr-2" />
                        {profilePicture ? 'Change Photo' : 'Upload Photo'}
                      </>
                    )}
                  </Button>
                  
                  {profilePicture && (
                    <Button
                      variant="outline"
                      onClick={handleDeletePhoto}
                      disabled={uploadingPhoto || deletingPhoto}
                      className="md-ripple text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      {deletingPhoto ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Removing...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Remove
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Name Field */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <User className="w-4 h-4" />
                Full Name
              </label>
              <Input
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setIsEditingProfile(true);
                }}
                placeholder="Enter your full name"
                className="w-full"
              />
            </div>

            {/* Email Field (Read-only) */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                <Mail className="w-4 h-4" />
                Email Address
              </label>
              <Input
                value={user?.email || ""}
                disabled
                className="w-full bg-gray-100 cursor-not-allowed"
              />
              <p className="text-sm mt-2 flex items-center gap-2" style={{ color: 'var(--md-text-secondary)' }}>
                <Lock className="w-3 h-3" />
                Email address cannot be changed for security reasons
              </p>
            </div>

            {/* Save/Cancel Buttons */}
            {isEditingProfile && (
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending}
                  className="md-ripple"
                  style={{ 
                    backgroundColor: 'var(--md-primary)',
                    color: 'white'
                  }}
                >
                  {updateProfileMutation.isPending ? (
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
                  onClick={handleCancelProfile}
                  disabled={updateProfileMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Password Section */}
        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden">
          <div className="p-6 border-b" style={{ borderColor: 'var(--md-divider)' }}>
            <h2 className="text-xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Security
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--md-text-secondary)' }}>
              Manage your password and account security
            </p>
          </div>

          <div className="p-6">
            {!showPasswordSection ? (
              <Button
                variant="outline"
                onClick={() => setShowPasswordSection(true)}
                className="md-ripple"
              >
                <Lock className="w-4 h-4 mr-2" />
                Change Password
              </Button>
            ) : (
              <div className="space-y-4">
                <h3 className="font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Change Password
                </h3>

                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Current Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--md-text-secondary)' }}
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    New Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min. 8 characters)"
                      className="w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--md-text-secondary)' }}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--md-text-secondary)' }}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Password Requirements */}
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Password Requirements:
                  </p>
                  <ul className="text-sm space-y-1" style={{ color: 'var(--md-text-secondary)' }}>
                    <li className={newPassword.length >= 8 ? 'text-green-600' : ''}>
                      • At least 8 characters
                    </li>
                    <li className={newPassword === confirmPassword && confirmPassword ? 'text-green-600' : ''}>
                      • Passwords must match
                    </li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={handleChangePassword}
                    disabled={changePasswordMutation.isPending}
                    className="md-ripple"
                    style={{ 
                      backgroundColor: 'var(--md-primary)',
                      color: 'white'
                    }}
                  >
                    {changePasswordMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Changing...
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 mr-2" />
                        Change Password
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleCancelPassword}
                    disabled={changePasswordMutation.isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Keep your account secure by using a strong, unique password and never sharing it with others.
          </p>
        </div>
      </div>
    </div>
  );
}
