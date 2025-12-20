import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowLeft,
  Loader2,
  Plus,
  Trash2,
  DollarSign,
  Calendar,
  Users,
  Package,
  CheckCircle,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ManageSubscriptions() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [showAddPlan, setShowAddPlan] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: "",
    description: "",
    price: "",
    billing_cycle: "monthly",
    benefits: "",
    meals_per_week: "",
    active: true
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
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const updateListingMutation = useMutation({
    mutationFn: (updatedData) => base44.entities.Listing.update(listingId, updatedData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing', listingId] });
      setShowAddPlan(false);
      setNewPlan({
        name: "",
        description: "",
        price: "",
        billing_cycle: "monthly",
        benefits: "",
        meals_per_week: "",
        active: true
      });
    },
  });

  const subscriptionPlans = listing?.business_details?.subscription_plans || [];

  const handleAddPlan = () => {
    if (!newPlan.name || !newPlan.price) {
      alert("Please fill in plan name and price");
      return;
    }

    const planToAdd = {
      ...newPlan,
      price: parseFloat(newPlan.price),
      meals_per_week: newPlan.meals_per_week ? parseInt(newPlan.meals_per_week) : null,
      benefits: newPlan.benefits.split('\n').filter(b => b.trim())
    };

    const updatedPlans = [...subscriptionPlans, planToAdd];

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        subscription_plans: updatedPlans
      }
    });
  };

  const handleRemovePlan = (indexToRemove) => {
    const updatedPlans = subscriptionPlans.filter((_, index) => index !== indexToRemove);

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        subscription_plans: updatedPlans
      }
    });
  };

  const handleTogglePlanStatus = (index) => {
    const updatedPlans = [...subscriptionPlans];
    updatedPlans[index] = {
      ...updatedPlans[index],
      active: !updatedPlans[index].active
    };

    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        subscription_plans: updatedPlans
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8">
        <h2 className="text-2xl font-medium mb-4">Business not found</h2>
        <Button onClick={() => navigate(createPageUrl("Directory"))}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Directory
        </Button>
      </div>
    );
  }

  const isRestaurant = listing.business_type === "Food & Beverage";

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Business Management
        </Button>

        {/* Restaurant Only Notice */}
        {!isRestaurant && (
          <div className="bg-amber-50 rounded-lg p-6 mb-6 border-2 border-amber-300">
            <div className="flex items-start gap-3">
              <Info className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Restaurant Feature</h3>
                <p className="text-sm text-amber-800">
                  This subscription feature is currently only available for restaurants and food & beverage businesses. 
                  If you'd like to see this feature for your business type, please contact us.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#00897B20' }}
            >
              <DollarSign className="w-8 h-8" style={{ color: '#00897B' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Subscription Plans
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Offer subscription plans to your customers for recurring meals and services
              </p>
            </div>
          </div>

          {/* Info Section */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6 border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-1">How Subscriptions Work</h3>
                <p className="text-sm text-blue-800">
                  Create subscription plans that customers can purchase for recurring meals or services. 
                  For example: "$20/month for 1 meal per week" or "$75/month for unlimited coffee".
                  Manage your subscribers and track recurring revenue all in one place.
                </p>
              </div>
            </div>
          </div>

          {/* Current Plans */}
          {subscriptionPlans.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Current Subscription Plans
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {subscriptionPlans.map((plan, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-6 border-2 md-elevation-1"
                    style={{ borderColor: plan.active ? '#00897B' : '#ccc' }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--md-text-primary)' }}>
                          {plan.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold" style={{ color: '#00897B' }}>
                            ${plan.price}
                          </span>
                          <span className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            / {plan.billing_cycle}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTogglePlanStatus(index)}
                          className={plan.active ? 'border-green-500 text-green-700' : ''}
                        >
                          {plan.active ? 'Active' : 'Inactive'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemovePlan(index)}
                          disabled={updateListingMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {plan.description && (
                      <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                        {plan.description}
                      </p>
                    )}

                    {plan.meals_per_week && (
                      <div className="flex items-center gap-2 mb-3 text-sm">
                        <Package className="w-4 h-4" style={{ color: '#00897B' }} />
                        <span>{plan.meals_per_week} meal{plan.meals_per_week > 1 ? 's' : ''} per week</span>
                      </div>
                    )}

                    {plan.benefits && plan.benefits.length > 0 && (
                      <div className="space-y-1">
                        {plan.benefits.map((benefit, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: '#4CAF50' }} />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Plan Form */}
          {showAddPlan ? (
            <div className="bg-gray-50 rounded-lg p-6 border-2 border-dashed" style={{ borderColor: '#00897B' }}>
              <h2 className="text-xl font-medium mb-4" style={{ color: 'var(--md-text-primary)' }}>
                Add New Subscription Plan
              </h2>

              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      Plan Name *
                    </label>
                    <Input
                      value={newPlan.name}
                      onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                      placeholder="e.g., Weekly Meal Plan"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      Price *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={newPlan.price}
                        onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
                        placeholder="20.00"
                        className="pl-8"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      Billing Cycle
                    </label>
                    <Select
                      value={newPlan.billing_cycle}
                      onValueChange={(value) => setNewPlan({ ...newPlan, billing_cycle: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                      Meals Per Week (Optional)
                    </label>
                    <Input
                      type="number"
                      value={newPlan.meals_per_week}
                      onChange={(e) => setNewPlan({ ...newPlan, meals_per_week: e.target.value })}
                      placeholder="e.g., 1, 2, 3"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Description
                  </label>
                  <Textarea
                    value={newPlan.description}
                    onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                    placeholder="Describe what's included in this plan..."
                    className="h-24"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    Benefits (one per line)
                  </label>
                  <Textarea
                    value={newPlan.benefits}
                    onChange={(e) => setNewPlan({ ...newPlan, benefits: e.target.value })}
                    placeholder="Free delivery&#10;10% off additional orders&#10;Priority seating"
                    className="h-32"
                  />
                  <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                    Enter each benefit on a new line
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleAddPlan}
                    disabled={updateListingMutation.isPending}
                    className="md-ripple"
                    style={{ backgroundColor: '#00897B', color: 'white' }}
                  >
                    {updateListingMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Plan
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddPlan(false);
                      setNewPlan({
                        name: "",
                        description: "",
                        price: "",
                        billing_cycle: "monthly",
                        benefits: "",
                        meals_per_week: "",
                        active: true
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => setShowAddPlan(true)}
              size="lg"
              className="md-ripple"
              style={{ backgroundColor: '#00897B', color: 'white' }}
            >
              <Plus className="w-5 h-5 mr-2" />
              Add New Subscription Plan
            </Button>
          )}
        </div>

        {/* Stats Section (Placeholder for future) */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8" style={{ color: '#00897B' }} />
              <h3 className="text-lg font-medium">Active Subscribers</h3>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--md-text-primary)' }}>0</p>
            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Coming soon</p>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-8 h-8" style={{ color: '#4CAF50' }} />
              <h3 className="text-lg font-medium">Monthly Revenue</h3>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--md-text-primary)' }}>$0</p>
            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>Coming soon</p>
          </div>

          <div className="bg-white rounded-lg md-elevation-2 p-6">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="w-8 h-8" style={{ color: '#2196F3' }} />
              <h3 className="text-lg font-medium">Active Plans</h3>
            </div>
            <p className="text-3xl font-bold" style={{ color: 'var(--md-text-primary)' }}>
              {subscriptionPlans.filter(p => p.active).length}
            </p>
            <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
              of {subscriptionPlans.length} total
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}