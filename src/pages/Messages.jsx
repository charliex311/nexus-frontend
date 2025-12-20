import React, { useState, useEffect } from "react";
import { base44 } from "@/components/localBase44";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Mail, MailOpen, Loader2, Phone, User as UserIcon, Calendar, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Messages() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [listing, setListing] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listingData, isLoading: listingLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      const found = listings.find(l => l.id === listingId);
      setListing(found);
      return found;
    },
    enabled: !!listingId,
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', listingId],
    queryFn: async () => {
      if (!listingId) return [];
      return await base44.entities.Message.filter({ listing_id: listingId }, '-created_date');
    },
    enabled: !!listingId,
    initialData: [],
  });

  const markAsReadMutation = useMutation({
    mutationFn: ({ messageId }) => base44.entities.Message.update(messageId, { read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: (messageId) => base44.entities.Message.delete(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      setDeleteDialogOpen(false);
      setMessageToDelete(null);
      if (selectedMessage?.id === messageToDelete?.id) {
        setSelectedMessage(null);
      }
    },
  });

  const handleSelectMessage = (message) => {
    setSelectedMessage(message);
    if (!message.read) {
      markAsReadMutation.mutate({ messageId: message.id });
    }
  };

  const handleDeleteClick = (message) => {
    setMessageToDelete(message);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (messageToDelete) {
      deleteMessageMutation.mutate(messageToDelete.id);
    }
  };

  const unreadCount = messages.filter(m => !m.read).length;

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

        <div className="bg-white rounded-lg md-elevation-4 overflow-hidden">
          <div className="p-6 border-b">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                  Messages
                </h1>
                <p style={{ color: 'var(--md-text-secondary)' }}>
                  {listing?.company_name}
                </p>
              </div>
              {unreadCount > 0 && (
                <div 
                  className="px-4 py-2 rounded-full font-medium"
                  style={{ backgroundColor: '#E91E6320', color: '#E91E63' }}
                >
                  {unreadCount} unread
                </div>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 h-[calc(100vh-300px)]">
            {/* Message List */}
            <div className="border-r overflow-y-auto">
              {messagesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'var(--md-primary)' }} />
                </div>
              ) : messages.length > 0 ? (
                <div>
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      onClick={() => handleSelectMessage(message)}
                      className={`p-4 border-b cursor-pointer hover:bg-gray-50 md-transition ${
                        selectedMessage?.id === message.id ? 'bg-blue-50' : ''
                      } ${!message.read ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {!message.read ? (
                              <Mail className="w-4 h-4" style={{ color: '#E91E63' }} />
                            ) : (
                              <MailOpen className="w-4 h-4" style={{ color: 'var(--md-text-secondary)' }} />
                            )}
                            <span className={`font-medium ${!message.read ? 'text-gray-900' : 'text-gray-600'}`}>
                              {message.sender_name}
                            </span>
                          </div>
                          {message.subject && (
                            <p className={`text-sm mb-1 ${!message.read ? 'font-medium' : ''}`}>
                              {message.subject}
                            </p>
                          )}
                          <p className="text-xs line-clamp-2" style={{ color: 'var(--md-text-secondary)' }}>
                            {message.message}
                          </p>
                          <p className="text-xs mt-1" style={{ color: 'var(--md-text-secondary)' }}>
                            {format(new Date(message.created_date), 'MMM d, yyyy h:mm a')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 px-4">
                  <div 
                    className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                    style={{ backgroundColor: 'var(--md-primary-light)' }}
                  >
                    <Mail className="w-8 h-8" style={{ color: 'var(--md-primary)' }} />
                  </div>
                  <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                    No messages yet
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                    Messages from customers will appear here
                  </p>
                </div>
              )}
            </div>

            {/* Message Detail */}
            <div className="md:col-span-2 overflow-y-auto">
              {selectedMessage ? (
                <div className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-medium mb-2" style={{ color: 'var(--md-text-primary)' }}>
                        {selectedMessage.subject || 'No Subject'}
                      </h2>
                      <div className="flex items-center gap-4 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(selectedMessage.created_date), 'MMMM d, yyyy h:mm a')}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteClick(selectedMessage)}
                      className="text-red-600 hover:text-red-700 hover:border-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <div className="flex items-start gap-4">
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: 'var(--md-primary-light)' }}
                      >
                        <UserIcon className="w-6 h-6" style={{ color: 'var(--md-primary)' }} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium mb-1" style={{ color: 'var(--md-text-primary)' }}>
                          {selectedMessage.sender_name}
                        </h3>
                        <div className="space-y-1 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            <a href={`mailto:${selectedMessage.sender_email}`} className="hover:underline">
                              {selectedMessage.sender_email}
                            </a>
                          </div>
                          {selectedMessage.sender_phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4" />
                              <a href={`tel:${selectedMessage.sender_phone}`} className="hover:underline">
                                {selectedMessage.sender_phone}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="prose max-w-none">
                    <p className="text-base leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--md-text-primary)' }}>
                      {selectedMessage.message}
                    </p>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <Button
                      onClick={() => window.location.href = `mailto:${selectedMessage.sender_email}?subject=Re: ${selectedMessage.subject || 'Your message'}`}
                      className="md-ripple"
                      style={{ backgroundColor: 'var(--md-primary)', color: 'white' }}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Reply via Email
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Mail className="w-16 h-16 mx-auto mb-4" style={{ color: 'var(--md-text-secondary)' }} />
                    <p className="text-lg" style={{ color: 'var(--md-text-secondary)' }}>
                      Select a message to view
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Message?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this message from {messageToDelete?.sender_name}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteMessageMutation.isPending}
            >
              {deleteMessageMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}