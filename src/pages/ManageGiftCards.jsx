import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  Tag, 
  Loader2, 
  Plus,
  DollarSign,
  CheckCircle,
  Edit,
  Trash2,
  Gift,
  CreditCard,
  Mail,
  Upload
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageGiftCards() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [giftCards, setGiftCards] = useState([]);
  const [showGiftCardForm, setShowGiftCardForm] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [cardForm, setCardForm] = useState({
    name: "",
    description: "",
    type: "digital", // digital or physical
    denominations: [],
    custom_amount: false,
    min_amount: 10,
    max_amount: 500,
    design_image_url: "",
    active: true,
    terms: ""
  });

  const [newDenomination, setNewDenomination] = useState("");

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
      if (found?.business_details?.gift_cards) {
        setGiftCards(found.business_details.gift_cards || []);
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
      setTimeout(() => setShowSuccessMessage(false), 3000);
    },
  });

  const handleAddDenomination = () => {
    const amount = parseFloat(newDenomination);
    if (isNaN(amount) || amount <= 0) return;
    
    if (!cardForm.denominations.includes(amount)) {
      setCardForm({
        ...cardForm,
        denominations: [...cardForm.denominations, amount].sort((a, b) => a - b)
      });
    }
    setNewDenomination("");
  };

  const handleRemoveDenomination = (amount) => {
    setCardForm({
      ...cardForm,
      denominations: cardForm.denominations.filter(d => d !== amount)
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPublic(file);
      setCardForm({ ...cardForm, design_image_url: result.file_url });
    } catch (error) {
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveGiftCard = () => {
    if (!cardForm.name.trim()) {
      alert('Please enter a gift card name.');
      return;
    }

    if (!cardForm.custom_amount && cardForm.denominations.length === 0) {
      alert('Please add at least one denomination or enable custom amounts.');
      return;
    }

    const cardToSave = {
      ...cardForm,
      id: editingCard?.id || `card-${Date.now()}`,
      created_date: editingCard?.created_date || new Date().toISOString(),
      sales_count: editingCard?.sales_count || 0,
      total_sales: editingCard?.total_sales || 0
    };

    let updatedCards;
    if (editingCard) {
      updatedCards = giftCards.map(c => c.id === editingCard.id ? cardToSave : c);
    } else {
      updatedCards = [...giftCards, cardToSave];
    }

    setGiftCards(updatedCards);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        gift_cards: updatedCards
      }
    });

    resetForm();
  };

  const resetForm = () => {
    setCardForm({
      name: "",
      description: "",
      type: "digital",
      denominations: [],
      custom_amount: false,
      min_amount: 10,
      max_amount: 500,
      design_image_url: "",
      active: true,
      terms: ""
    });
    setShowGiftCardForm(false);
    setEditingCard(null);
  };

  const handleEditCard = (card) => {
    setEditingCard(card);
    setCardForm(card);
    setShowGiftCardForm(true);
  };

  const handleDeleteCard = (cardId) => {
    if (!window.confirm('Are you sure you want to delete this gift card?')) return;

    const updatedCards = giftCards.filter(c => c.id !== cardId);
    setGiftCards(updatedCards);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        gift_cards: updatedCards
      }
    });
  };

  const handleToggleActive = (cardId) => {
    const updatedCards = giftCards.map(c => 
      c.id === cardId ? { ...c, active: !c.active } : c
    );
    setGiftCards(updatedCards);
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        gift_cards: updatedCards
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
              <h3 className="font-medium text-green-900">Gift Card Saved Successfully!</h3>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div 
                className="w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#D32F2F20' }}
              >
                <Tag className="w-8 h-8" style={{ color: '#D32F2F' }} />
              </div>
              <div>
                <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                  Gift Cards
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
            </div>

            <Button
              onClick={() => {
                setShowGiftCardForm(!showGiftCardForm);
                setEditingCard(null);
                resetForm();
              }}
              className="md-ripple"
              style={{ backgroundColor: '#D32F2F', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Gift Card
            </Button>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">Gift Card Options</h3>
            <div className="space-y-1 text-sm text-blue-800">
              <p>• <strong>Digital:</strong> Instant delivery via email after purchase</p>
              <p>• <strong>Physical:</strong> Printed cards mailed to customer's address</p>
              <p>• Set fixed denominations or allow custom amounts</p>
              <p>• Track sales and redemptions in real-time</p>
            </div>
          </div>
        </div>

        {showGiftCardForm && (
          <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
            <h2 className="text-2xl font-medium mb-6">
              {editingCard ? 'Edit Gift Card' : 'Create New Gift Card'}
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Gift Card Name *</label>
                <Input
                  value={cardForm.name}
                  onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                  placeholder="e.g., General Gift Card, Spa Package Card"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <Textarea
                  value={cardForm.description}
                  onChange={(e) => setCardForm({ ...cardForm, description: e.target.value })}
                  placeholder="Describe what this gift card can be used for..."
                  className="h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Card Type</label>
                <div className="grid md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setCardForm({ ...cardForm, type: 'digital' })}
                    className={`p-4 border-2 rounded-lg flex items-center gap-3 md-transition ${
                      cardForm.type === 'digital' ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard className="w-6 h-6" style={{ color: '#D32F2F' }} />
                    <div className="text-left">
                      <div className="font-medium">Digital Card</div>
                      <div className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        Email delivery
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCardForm({ ...cardForm, type: 'physical' })}
                    className={`p-4 border-2 rounded-lg flex items-center gap-3 md-transition ${
                      cardForm.type === 'physical' ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Mail className="w-6 h-6" style={{ color: '#D32F2F' }} />
                    <div className="text-left">
                      <div className="font-medium">Physical Card</div>
                      <div className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        Mailed to customer
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Card Design Image</label>
                {cardForm.design_image_url ? (
                  <div className="flex items-center gap-4">
                    <img 
                      src={cardForm.design_image_url} 
                      alt="Card design"
                      className="w-32 h-20 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCardForm({ ...cardForm, design_image_url: '' })}
                    >
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                      id="design-upload"
                    />
                    <label htmlFor="design-upload">
                      <Button
                        as="span"
                        variant="outline"
                        disabled={uploading}
                        className="cursor-pointer"
                      >
                        {uploading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Design
                          </>
                        )}
                      </Button>
                    </label>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="checkbox"
                    checked={cardForm.custom_amount}
                    onChange={(e) => setCardForm({ ...cardForm, custom_amount: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label className="text-sm font-medium">Allow Custom Amounts</label>
                </div>

                {cardForm.custom_amount && (
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Minimum Amount ($)</label>
                      <Input
                        type="number"
                        min="1"
                        value={cardForm.min_amount}
                        onChange={(e) => setCardForm({ ...cardForm, min_amount: parseFloat(e.target.value) || 10 })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Maximum Amount ($)</label>
                      <Input
                        type="number"
                        min="1"
                        value={cardForm.max_amount}
                        onChange={(e) => setCardForm({ ...cardForm, max_amount: parseFloat(e.target.value) || 500 })}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-2">Fixed Denominations</label>
                  <div className="flex gap-2 mb-3">
                    <Input
                      type="number"
                      min="1"
                      value={newDenomination}
                      onChange={(e) => setNewDenomination(e.target.value)}
                      placeholder="Enter amount"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDenomination();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      onClick={handleAddDenomination}
                      variant="outline"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>

                  {cardForm.denominations.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {cardForm.denominations.map((amount) => (
                        <div 
                          key={amount}
                          className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg"
                        >
                          <DollarSign className="w-4 h-4" />
                          <span className="font-medium">{amount.toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDenomination(amount)}
                            className="text-red-600 hover:text-red-700 ml-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Terms & Conditions</label>
                <Textarea
                  value={cardForm.terms}
                  onChange={(e) => setCardForm({ ...cardForm, terms: e.target.value })}
                  placeholder="Enter terms and conditions for this gift card..."
                  className="h-24"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={handleSaveGiftCard}
                  disabled={!cardForm.name.trim() || updateListingMutation.isPending}
                  style={{ backgroundColor: '#D32F2F', color: 'white' }}
                >
                  {updateListingMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      {editingCard ? 'Update Gift Card' : 'Create Gift Card'}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <h2 className="text-2xl font-medium mb-6">Your Gift Cards</h2>

          {giftCards.length > 0 ? (
            <div className="space-y-4">
              {giftCards.map((card) => (
                <div key={card.id} className="border rounded-lg p-6 hover:md-elevation-2 md-transition">
                  <div className="flex items-start gap-6">
                    {card.design_image_url ? (
                      <img 
                        src={card.design_image_url} 
                        alt={card.name}
                        className="w-32 h-20 object-cover rounded-lg flex-shrink-0"
                      />
                    ) : (
                      <div 
                        className="w-32 h-20 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: '#D32F2F20' }}
                      >
                        <Gift className="w-10 h-10" style={{ color: '#D32F2F' }} />
                      </div>
                    )}

                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-medium">{card.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          card.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {card.active ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          card.type === 'digital' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {card.type === 'digital' ? 'Digital' : 'Physical'}
                        </span>
                      </div>

                      {card.description && (
                        <p className="text-sm mb-3" style={{ color: 'var(--md-text-secondary)' }}>
                          {card.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-4 text-sm mb-3">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          {card.custom_amount ? (
                            <span>${card.min_amount} - ${card.max_amount}</span>
                          ) : (
                            <span>{card.denominations.length} denominations</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4" />
                          <span>{card.sales_count || 0} sold</span>
                        </div>
                      </div>

                      {card.denominations.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {card.denominations.map((amount) => (
                            <span key={amount} className="px-2 py-1 bg-gray-100 rounded text-xs font-medium">
                              ${amount.toFixed(2)}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                        Created {format(new Date(card.created_date), 'MMM d, yyyy')}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(card.id)}
                      >
                        {card.active ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditCard(card)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCard(card.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Gift className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-medium mb-2">No Gift Cards Yet</h3>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                Click "Create Gift Card" to start selling gift cards
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}