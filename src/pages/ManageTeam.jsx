import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Users, Loader2, Save, Plus, X, Upload, CheckCircle, MapPin, Edit, User, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ManageTeam() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [uploading, setUploading] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [editingMemberId, setEditingMemberId] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.list();
      const listings = response.data || response;
      const found = listings.find(l => l.id === listingId);
      if (found) {
        // Add unique IDs to team members if they don't have them
        const membersWithIds = (found.team_members || []).map((member, index) => ({
          ...member,
          _id: member._id || `member-${index}-${Date.now()}`
        }));
        setTeamMembers(membersWithIds);
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => listingAPI.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 3000);
    },
  });

  const hasMultipleLocations = listing?.additional_locations && listing.additional_locations.length > 0;
  
  // Get all locations including main location
  const allLocations = listing ? [
    {
      id: 'all',
      name: 'All Locations',
      isFilter: true
    },
    {
      id: 'main',
      name: 'Main Location',
      address: listing.address,
      city: listing.city,
      state: listing.state
    },
    ...(listing.additional_locations || []).map((loc, index) => ({
      id: `location-${index}`,
      name: loc.city && loc.state ? `${loc.city}, ${loc.state}` : `Location ${index + 2}`,
      ...loc
    }))
  ] : [];

  // Filter team members by selected location
  const filteredTeamMembers = teamMembers.filter(member => {
    if (selectedLocation === 'all') return true;
    if (!member.location_id) return selectedLocation === 'main';
    return member.location_id === selectedLocation;
  });

  const handleAddMember = () => {
    const newMember = { 
      _id: `new-member-${Date.now()}`,
      name: "", 
      role: "", 
      bio: "", 
      photo_url: "",
      location_id: selectedLocation === 'all' ? 'main' : selectedLocation
    };
    setTeamMembers([...teamMembers, newMember]);
    setEditingMemberId(newMember._id);
  };

  const handleMemberChange = (memberId, field, value) => {
    const newMembers = teamMembers.map(member => 
      member._id === memberId ? { ...member, [field]: value } : member
    );
    setTeamMembers(newMembers);
  };

  const handlePhotoUpload = async (memberId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(memberId);
    try {
      const result = await fileUploadService.uploadPublic(file);
      handleMemberChange(memberId, 'photo_url', result.file_url);
    } catch (error) {
      alert('Failed to upload photo. Please try again.');
    }
    setUploading(null);
  };

  const handleRemoveMember = (memberId) => {
    setTeamMembers(teamMembers.filter(member => member._id !== memberId));
    if (editingMemberId === memberId) {
      setEditingMemberId(null);
    }
  };

  const handleToggleEdit = (memberId) => {
    if (editingMemberId === memberId) {
      setEditingMemberId(null);
    } else {
      setEditingMemberId(memberId);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Remove _id field before saving
    const membersToSave = teamMembers.map(({ _id, ...member }) => member);
    updateListingMutation.mutate({ team_members: membersToSave });
    setEditingMemberId(null);
  };

  const getLocationName = (locationId) => {
    if (!locationId || locationId === 'main') return 'Main Location';
    const location = allLocations.find(loc => loc.id === locationId);
    return location?.name || 'Unknown Location';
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
      <div className="max-w-6xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        {showSuccessMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-medium text-green-900">Team Members Saved Successfully!</h3>
              <p className="text-sm text-green-700">
                Your team is now visible on your public profile.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#79554820' }}
              >
                <Users className="w-8 h-8" style={{ color: '#795548' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Team & Staff
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
            </div>

            {/* Location Filter Dropdown */}
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="md-ripple"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    {allLocations.find(loc => loc.id === selectedLocation)?.name || 'All Locations'}
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 md-elevation-8">
                  {allLocations.map((location) => (
                    <DropdownMenuItem
                      key={location.id}
                      onClick={() => setSelectedLocation(location.id)}
                      className="cursor-pointer py-3"
                    >
                      <div className="flex items-center gap-2 w-full">
                        {selectedLocation === location.id && (
                          <CheckCircle className="w-4 h-4" style={{ color: '#795548' }} />
                        )}
                        <span className={selectedLocation === location.id ? 'font-medium' : ''}>
                          {location.name}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                type="button"
                onClick={handleAddMember}
                className="md-ripple"
                style={{ backgroundColor: '#795548', color: 'white' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Team Member
              </Button>
            </div>
          </div>

          {hasMultipleLocations && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-700 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900 mb-1">Multiple Locations Detected</h3>
                  <p className="text-sm text-blue-800">
                    Use the location filter above to view and manage team members by location. Each team member can be assigned to a specific location.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {filteredTeamMembers.length > 0 ? (
              <div className="space-y-4 mb-6">
                {filteredTeamMembers.map((member) => (
                  <div key={member._id}>
                    {/* Team Member Card - Collapsed View */}
                    {editingMemberId !== member._id ? (
                      <div 
                        className="border rounded-lg p-6 hover:md-elevation-2 md-transition cursor-pointer bg-white"
                        onClick={() => handleToggleEdit(member._id)}
                      >
                        <div className="flex items-center gap-4">
                          {member.photo_url ? (
                            <img 
                              src={member.photo_url} 
                              alt={member.name || 'Team member'}
                              className="w-16 h-16 rounded-full object-cover md-elevation-2"
                            />
                          ) : (
                            <div
                              className="w-16 h-16 rounded-full flex items-center justify-center md-elevation-2"
                              style={{ backgroundColor: '#79554820' }}
                            >
                              <User className="w-8 h-8" style={{ color: '#795548' }} />
                            </div>
                          )}

                          <div className="flex-1">
                            <h3 className="text-lg font-medium" style={{ color: 'var(--md-text-primary)' }}>
                              {member.name || 'Unnamed Team Member'}
                            </h3>
                            {member.role && (
                              <p className="text-sm font-medium mb-1" style={{ color: '#795548' }}>
                                {member.role}
                              </p>
                            )}
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3 h-3" style={{ color: 'var(--md-text-secondary)' }} />
                              <span className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                                {getLocationName(member.location_id)}
                              </span>
                            </div>
                          </div>

                          <Edit className="w-5 h-5" style={{ color: '#795548' }} />
                        </div>

                        {member.bio && (
                          <p className="text-sm mt-4 line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                            {member.bio}
                          </p>
                        )}
                      </div>
                    ) : (
                      /* Team Member Card - Expanded Edit View */
                      <div className="border-2 rounded-lg p-6 bg-gray-50" style={{ borderColor: '#795548' }}>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-medium" style={{ color: 'var(--md-text-primary)' }}>
                            Edit Team Member
                          </h3>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleEdit(member._id);
                              }}
                              className="text-gray-600"
                            >
                              Done Editing
                            </Button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm('Are you sure you want to remove this team member?')) {
                                  handleRemoveMember(member._id);
                                }
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {/* Photo */}
                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                              Photo
                            </label>
                            {member.photo_url ? (
                              <div className="flex items-center gap-4">
                                <img 
                                  src={member.photo_url} 
                                  alt={member.name}
                                  className="w-20 h-20 rounded-full object-cover"
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMemberChange(member._id, 'photo_url', '');
                                  }}
                                >
                                  Remove Photo
                                </Button>
                              </div>
                            ) : (
                              <div>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePhotoUpload(member._id, e)}
                                  disabled={uploading === member._id}
                                  className="hidden"
                                  id={`photo-upload-${member._id}`}
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <label
                                  htmlFor={`photo-upload-${member._id}`}
                                  className="inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {uploading === member._id ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                      Uploading...
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-4 h-4 mr-2" />
                                      Upload Photo
                                    </>
                                  )}
                                </label>
                              </div>
                            )}
                          </div>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                                Name *
                              </label>
                              <Input
                                value={member.name}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleMemberChange(member._id, 'name', e.target.value);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="John Doe"
                                className="w-full"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                                Role/Title *
                              </label>
                              <Input
                                value={member.role}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  handleMemberChange(member._id, 'role', e.target.value);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="e.g., CEO, Lead Developer"
                                className="w-full"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                              Location {hasMultipleLocations && '*'}
                            </label>
                            <select
                              value={member.location_id || 'main'}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleMemberChange(member._id, 'location_id', e.target.value);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="w-full px-4 py-2 rounded-lg border bg-white"
                              required={hasMultipleLocations}
                            >
                              {allLocations.filter(loc => !loc.isFilter).map((location) => (
                                <option key={location.id} value={location.id}>
                                  {location.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                              Bio
                            </label>
                            <Textarea
                              value={member.bio}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleMemberChange(member._id, 'bio', e.target.value);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              placeholder="Brief bio about this team member..."
                              className="w-full h-24"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 mb-6">
                <div
                  className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center"
                  style={{ backgroundColor: '#79554820' }}
                >
                  <Users className="w-10 h-10" style={{ color: '#795548' }} />
                </div>
                <h3 className="text-xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  {selectedLocation === 'all' ? 'No Team Members Yet' : 'No Team Members at This Location'}
                </h3>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {selectedLocation === 'all' 
                    ? 'Click "Add Team Member" to get started' 
                    : 'Add team members to this location or switch to another location'}
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending || uploading !== null}
                className="md-ripple"
                style={{ backgroundColor: '#795548', color: 'white' }}
              >
                {updateListingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save All Changes
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}