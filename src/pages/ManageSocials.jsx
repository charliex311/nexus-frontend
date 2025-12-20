import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Share2, Loader2, Save, Facebook, Instagram, Twitter, Linkedin, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ManageSocials() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  
  const [formData, setFormData] = useState({
    facebook: "",
    instagram: "",
    twitter: "",
    linkedin: "",
    youtube: "",
    tiktok: "",
    pinterest: "",
    yelp: ""
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      const found = listings.find(l => l.id === listingId);
      if (found && found.social_media) {
        setFormData({
          facebook: found.social_media.facebook || "",
          instagram: found.social_media.instagram || "",
          twitter: found.social_media.twitter || "",
          linkedin: found.social_media.linkedin || "",
          youtube: found.social_media.youtube || "",
          tiktok: found.social_media.tiktok || "",
          pinterest: found.social_media.pinterest || "",
          yelp: found.social_media.yelp || ""
        });
      }
      return found;
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (data) => base44.entities.Listing.update(listingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      navigate(createPageUrl(`ManageListing?id=${listingId}`));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    updateListingMutation.mutate({
      social_media: formData
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  const socialNetworks = [
    { key: 'facebook', label: 'Facebook', icon: Facebook, color: '#1877F2', placeholder: 'https://facebook.com/yourpage' },
    { key: 'instagram', label: 'Instagram', icon: Instagram, color: '#E4405F', placeholder: 'https://instagram.com/yourpage' },
    { key: 'twitter', label: 'Twitter / X', icon: Twitter, color: '#1DA1F2', placeholder: 'https://twitter.com/yourpage' },
    { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: '#0A66C2', placeholder: 'https://linkedin.com/company/yourpage' },
    { key: 'youtube', label: 'YouTube', icon: Youtube, color: '#FF0000', placeholder: 'https://youtube.com/channel/yourpage' },
    { key: 'tiktok', label: 'TikTok', icon: Share2, color: '#000000', placeholder: 'https://tiktok.com/@yourpage' },
    { key: 'pinterest', label: 'Pinterest', icon: Share2, color: '#E60023', placeholder: 'https://pinterest.com/yourpage' },
    { key: 'yelp', label: 'Yelp', icon: Share2, color: '#FF1A1A', placeholder: 'https://yelp.com/biz/yourpage' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#00BCD420' }}
            >
              <Share2 className="w-8 h-8" style={{ color: '#00BCD4' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Social Media
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          <p className="mb-6 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
            Add your social network profiles. These links will be displayed on your business profile page for customers to follow you.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {socialNetworks.map((network) => {
              const Icon = network.icon;
              return (
                <div key={network.key}>
                  <label className="flex items-center gap-2 text-sm font-medium mb-2">
                    <Icon className="w-5 h-5" style={{ color: network.color }} />
                    {network.label}
                  </label>
                  <Input
                    value={formData[network.key]}
                    onChange={(e) => setFormData({ ...formData, [network.key]: e.target.value })}
                    placeholder={network.placeholder}
                  />
                </div>
              );
            })}

            <div className="flex gap-3 pt-6 border-t">
              <Button
                type="submit"
                disabled={updateListingMutation.isPending}
                className="md-ripple"
                style={{ backgroundColor: '#00BCD4', color: 'white' }}
              >
                {updateListingMutation.isPending ? (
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