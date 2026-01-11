import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { authService } from "@/services/auth";
import listingService from "@/services/listingService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, Users, Loader2, CheckCircle, Mail, Phone, MapPin, DollarSign,
  Plus, MessageSquare, FileText, Download, Calendar, Search, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function MyCustomers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [activeTab, setActiveTab] = useState('active'); // 'active', 'past', 'pending'
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showConfirmCompletion, setShowConfirmCompletion] = useState(null);
  const [user, setUser] = useState(null);
  const [myBusinesses, setMyBusinesses] = useState([]);

  const [customerForm, setCustomerForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    customer_address: "",
    notes: ""
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await authService.me();
        if (response.success && response.data) {
          setUser(response.data);
        
          const listings = await listingService.filter({});
          setMyBusinesses(listings);
        }
      } catch (error) {
        console.log("Error loading user");
      }
    };
    loadUser();
  }, []);

  const { data: listing, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await listingService.list();
      return listings.find(l => l.id === listingId);
    },
    enabled: !!listingId,
  });

  const { data: customers, isLoading: customersLoading } = useQuery({
    queryKey: ['customers', listingId, activeTab],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Customer.filter({ 
        listing_id: listingId,
        status: activeTab
      }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Transaction.filter({ listing_id: listingId }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  const addCustomerMutation = useMutation({
    mutationFn: (data) => base44.entities.Customer.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers', listingId] });
      setShowAddCustomer(false);
      setCustomerForm({
        customer_name: "",
        customer_email: "",
        customer_phone: "",
        customer_address: "",
        notes: ""
      });
    },
  });

  const confirmCompletionMutation = useMutation({
    mutationFn: ({ transactionId }) => base44.entities.Transaction.update(transactionId, {
      provider_confirmed: true,
      completed_date: new Date().toISOString()
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', listingId] });
      setShowConfirmCompletion(null);
    },
  });

  const handleAddCustomer = (e) => {
    e.preventDefault();
    addCustomerMutation.mutate({
      ...customerForm,
      listing_id: listingId,
      company_name: listing.company_name,
      source: 'manual',
      status: 'active'
    });
  };

  const handleConfirmCompletion = (transactionId) => {
    confirmCompletionMutation.mutate({ transactionId });
  };

  const handleSwitchBusiness = (businessId) => {
    setListingId(businessId);
    window.history.pushState({}, '', createPageUrl(`MyCustomers?id=${businessId}`));
  };

  // Calculate balance
  const completedTransactions = transactions.filter(t => 
    t.provider_confirmed && t.customer_confirmed && t.payout_status === 'pending'
  );
  const balance = completedTransactions.reduce((sum, t) => sum + (t.provider_payout || 0), 0);

  if (listingLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Button
          variant="outline"
          onClick={() => navigate(createPageUrl(`ManageListing?id=${listingId}`))}
          className="mb-6 md-ripple"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Profile Management
        </Button>

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3F51B520' }}
              >
                <Users className="w-8 h-8" style={{ color: '#3F51B5' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  My Customers
                </h1>
                {myBusinesses.length > 1 ? (
                  <select
                    value={listingId}
                    onChange={(e) => handleSwitchBusiness(e.target.value)}
                    className="mt-1 px-3 py-1 rounded-lg border bg-white text-sm"
                  >
                    {myBusinesses.map((business) => (
                      <option key={business.id} value={business.id}>
                        {business.company_name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p style={{ color: 'var(--md-text-secondary)' }}>
                    {listing?.company_name}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowAddCustomer(true)}
                className="md-ripple"
                style={{ backgroundColor: '#3F51B5', color: 'white' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </Button>
            </div>
          </div>

          {/* Balance Card */}
          <div className="bg-green-50 rounded-lg p-4 border border-green-200 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-900">Available Balance</p>
                <p className="text-3xl font-bold text-green-700">${balance.toFixed(2)}</p>
                <p className="text-xs text-green-600 mt-1">
                  From {completedTransactions.length} completed {completedTransactions.length === 1 ? 'job' : 'jobs'}
                </p>
              </div>
              <Button
                disabled={balance === 0}
                className="md-ripple"
                style={{ backgroundColor: '#4CAF50', color: 'white' }}
              >
                <Download className="w-4 h-4 mr-2" />
                Cash Out
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 border-b mb-6">
            <button
              onClick={() => setActiveTab('active')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'active'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Active Customers
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'pending'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`pb-3 px-4 font-medium md-transition ${
                activeTab === 'past'
                  ? 'border-b-2 border-[#3F51B5] text-[#3F51B5]'
                  : 'text-gray-500'
              }`}
            >
              Past Customers
            </button>
          </div>
        </div>

        {/* Customer List */}
        {customersLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#3F51B5' }} />
          </div>
        ) : customers.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {customers.map((customer) => {
              const customerTransactions = transactions.filter(t => t.customer_id === customer.id);
              const pendingTransaction = customerTransactions.find(t => !t.provider_confirmed || !t.customer_confirmed);
              
              return (
                <div key={customer.id} className="bg-white rounded-lg md-elevation-2 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-medium mb-2">{customer.customer_name}</h3>
                      <div className="space-y-2">
                        {customer.customer_email && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                            <a href={`mailto:${customer.customer_email}`} className="text-blue-600 hover:underline">
                              {customer.customer_email}
                            </a>
                          </div>
                        )}
                        {customer.customer_phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                            <a href={`tel:${customer.customer_phone}`} className="text-blue-600 hover:underline">
                              {customer.customer_phone}
                            </a>
                          </div>
                        )}
                        {customer.customer_address && (
                          <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                            <MapPin className="w-4 h-4" />
                            {customer.customer_address}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span style={{ color: 'var(--md-text-secondary)' }}>Total Spent:</span>
                      <span className="font-bold">${customer.total_spent || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: 'var(--md-text-secondary)' }}>Jobs Completed:</span>
                      <span className="font-bold">{customer.jobs_completed || 0}</span>
                    </div>
                  </div>

                  {pendingTransaction && !pendingTransaction.provider_confirmed && (
                    <Button
                      onClick={() => setShowConfirmCompletion(pendingTransaction.id)}
                      className="w-full mb-2"
                      style={{ backgroundColor: '#4CAF50', color: 'white' }}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Job Completion
                    </Button>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Message
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Invoice
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg md-elevation-2 p-12 text-center">
            <Users className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
            <h3 className="text-xl font-medium mb-2">No {activeTab} customers</h3>
            <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
              {activeTab === 'active' ? 'Add customers manually or they will appear here when they request services' : ''}
            </p>
            <Button
              onClick={() => setShowAddCustomer(true)}
              style={{ backgroundColor: '#3F51B5', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer Manually
            </Button>
          </div>
        )}

        {/* Add Customer Modal */}
        {showAddCustomer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg md-elevation-8 p-6 max-w-md w-full">
              <h3 className="text-xl font-medium mb-4">Add New Customer</h3>
              <form onSubmit={handleAddCustomer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Customer Name *</label>
                  <Input
                    value={customerForm.customer_name}
                    onChange={(e) => setCustomerForm({ ...customerForm, customer_name: e.target.value })}
                    required
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    type="email"
                    value={customerForm.customer_email}
                    onChange={(e) => setCustomerForm({ ...customerForm, customer_email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <Input
                    type="tel"
                    value={customerForm.customer_phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, customer_phone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Address</label>
                  <Input
                    value={customerForm.customer_address}
                    onChange={(e) => setCustomerForm({ ...customerForm, customer_address: e.target.value })}
                    placeholder="123 Main St, City, State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Notes</label>
                  <Textarea
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                    placeholder="Additional notes about the customer"
                    className="h-20"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={addCustomerMutation.isPending}
                    className="flex-1"
                    style={{ backgroundColor: '#3F51B5', color: 'white' }}
                  >
                    {addCustomerMutation.isPending ? 'Adding...' : 'Add Customer'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddCustomer(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Confirm Completion Modal */}
        {showConfirmCompletion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg md-elevation-8 p-6 max-w-md w-full">
              <h3 className="text-xl font-medium mb-4">Confirm Job Completion</h3>
              <p className="mb-6" style={{ color: 'var(--md-text-secondary)' }}>
                Are you sure the job is complete? Once both you and the customer confirm, payment will be processed.
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => handleConfirmCompletion(showConfirmCompletion)}
                  disabled={confirmCompletionMutation.isPending}
                  className="flex-1"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  {confirmCompletionMutation.isPending ? 'Confirming...' : 'Confirm'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowConfirmCompletion(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}