import React, { useState, useEffect } from "react";
import { fileUploadService } from "@/services/integrations";
import { listingAPI } from "@/utils/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  ArrowLeft, 
  FileText, 
  Upload, 
  Loader2, 
  Save, 
  Trash2, 
  File, 
  Download,
  Plus,
  X,
  CheckCircle,
  HardDrive
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

export default function ManageNotesFiles() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [listingId, setListingId] = useState(null);
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [storageUsed, setStorageUsed] = useState(0); // in GB

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    setListingId(id);
  }, []);

  const { data: listing, isLoading } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: async () => {
      const response = await listingAPI.get(listingId);
      const found = response.data || response;
      if (found?.business_details) {
        setNotes(found.business_details.notes || []);
        setFiles(found.business_details.files || []);
        setStorageUsed(found.business_details.storage_used || 0);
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

  const handleAddNote = () => {
    if (!newNote.title.trim() || !newNote.content.trim()) return;
    
    const noteToAdd = {
      id: `note-${Date.now()}`,
      title: newNote.title,
      content: newNote.content,
      created_date: new Date().toISOString()
    };
    
    const updatedNotes = [...notes, noteToAdd];
    setNotes(updatedNotes);
    
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        notes: updatedNotes
      }
    });
    
    setNewNote({ title: "", content: "" });
    setShowNoteForm(false);
  };

  const handleDeleteNote = (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    
    const updatedNotes = notes.filter(note => note.id !== noteId);
    setNotes(updatedNotes);
    
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        notes: updatedNotes
      }
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (in GB)
    const fileSizeGB = file.size / (1024 * 1024 * 1024);
    const newStorageTotal = storageUsed + fileSizeGB;

    if (newStorageTotal > 15) {
      alert('Storage limit exceeded! You need to upgrade your storage plan.');
      return;
    }

    setUploading(true);
    try {
      const result = await fileUploadService.uploadPrivate(file);
      
      const fileToAdd = {
        id: result.file_id || `file-${Date.now()}`,
        name: file.name,
        size: file.size,
        size_gb: fileSizeGB,
        file_id: result.file_id,
        uploaded_date: new Date().toISOString()
      };
      
      const updatedFiles = [...files, fileToAdd];
      const updatedStorage = newStorageTotal;
      
      setFiles(updatedFiles);
      setStorageUsed(updatedStorage);
      
      await updateListingMutation.mutateAsync({
        business_details: {
          ...listing.business_details,
          files: updatedFiles,
          storage_used: updatedStorage
        }
      });
    } catch (error) {
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    
    const fileToDelete = files.find(f => f.id === fileId);
    
    // Delete from server if it has a file_id
    if (fileToDelete?.file_id) {
      try {
        await fileUploadService.deletePrivateFile(fileToDelete.file_id);
      } catch (error) {
        console.error('Failed to delete file from server:', error);
      }
    }
    
    const updatedFiles = files.filter(file => file.id !== fileId);
    const updatedStorage = Math.max(0, storageUsed - (fileToDelete?.size_gb || 0));
    
    setFiles(updatedFiles);
    setStorageUsed(updatedStorage);
    
    updateListingMutation.mutate({
      business_details: {
        ...listing.business_details,
        files: updatedFiles,
        storage_used: updatedStorage
      }
    });
  };

  const handleDownloadFile = async (file) => {
    try {
      // Use file_id for the new API
      const fileId = file.file_id || file.id;
      await fileUploadService.downloadPrivateFile(fileId, 3600);
    } catch (error) {
      alert('Failed to download file. Please try again.');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const storagePercentage = (storageUsed / 15) * 100;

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
              <h3 className="font-medium text-green-900">Changes Saved Successfully!</h3>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#FF6F0020' }}
            >
              <FileText className="w-8 h-8" style={{ color: '#FF6F00' }} />
            </div>
            <div>
              <h1 className="text-3xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
                Notes & Files
              </h1>
              <p style={{ color: 'var(--md-text-secondary)' }}>
                {listing?.company_name}
              </p>
            </div>
          </div>

          {/* Storage Usage */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <HardDrive className="w-5 h-5" style={{ color: '#FF6F00' }} />
                <h3 className="font-medium">Storage Usage</h3>
              </div>
              <span className="text-sm font-medium">
                {storageUsed.toFixed(2)} GB / 15 GB Free
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div 
                className="h-3 rounded-full transition-all"
                style={{ 
                  width: `${Math.min(storagePercentage, 100)}%`,
                  backgroundColor: storagePercentage > 80 ? '#E91E63' : '#FF6F00'
                }}
              />
            </div>
            <div className="space-y-2 text-sm" style={{ color: 'var(--md-text-secondary)' }}>
              <p>• 15 GB included free</p>
              <p>• Upgrade: $1.99/100GB, $2.99/200GB, $9.99/2TB</p>
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-white rounded-lg md-elevation-4 p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Notes
            </h2>
            <Button
              onClick={() => setShowNoteForm(!showNoteForm)}
              className="md-ripple"
              style={{ backgroundColor: '#FF6F00', color: 'white' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Note
            </Button>
          </div>

          {showNoteForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-medium mb-4">New Note</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <Input
                    value={newNote.title}
                    onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                    placeholder="Note title..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Content</label>
                  <Textarea
                    value={newNote.content}
                    onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                    placeholder="Write your note here..."
                    className="h-32"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddNote}
                    disabled={!newNote.title.trim() || !newNote.content.trim() || updateListingMutation.isPending}
                    style={{ backgroundColor: '#FF6F00', color: 'white' }}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Note
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowNoteForm(false);
                      setNewNote({ title: "", content: "" });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {notes.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {notes.map((note) => (
                <div key={note.id} className="border rounded-lg p-6 hover:md-elevation-2 md-transition">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-medium text-lg">{note.title}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm mb-3 whitespace-pre-wrap" style={{ color: 'var(--md-text-secondary)' }}>
                    {note.content}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--md-text-secondary)' }}>
                    {format(new Date(note.created_date), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p style={{ color: 'var(--md-text-secondary)' }}>No notes yet. Click "Add Note" to create one.</p>
            </div>
          )}
        </div>

        {/* Files Section */}
        <div className="bg-white rounded-lg md-elevation-4 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-medium" style={{ color: 'var(--md-text-primary)' }}>
              Files
            </h2>
            <div>
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button
                  as="span"
                  disabled={uploading}
                  className="md-ripple cursor-pointer"
                  style={{ backgroundColor: '#FF6F00', color: 'white' }}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload File
                    </>
                  )}
                </Button>
              </label>
            </div>
          </div>

          {files.length > 0 ? (
            <div className="space-y-3">
              {files.map((file) => (
                <div key={file.id} className="border rounded-lg p-4 flex items-center justify-between hover:bg-gray-50 md-transition">
                  <div className="flex items-center gap-4">
                    <File className="w-8 h-8" style={{ color: '#FF6F00' }} />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm" style={{ color: 'var(--md-text-secondary)' }}>
                        {formatFileSize(file.size)} • {format(new Date(file.uploaded_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadFile(file)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <File className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p style={{ color: 'var(--md-text-secondary)' }}>No files uploaded yet. Click "Upload File" to add one.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}