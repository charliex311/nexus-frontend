/**
 * Integrations Service
 * Handles file uploads, private files, and email integrations
 * Based on /api-documentation/API_INTEGRATION_3.md
 */

import { api } from '@/utils/api';

const INTEGRATION_BASE = '/integrations/core';

/**
 * File Upload Service
 * Handles public and private file uploads
 */
export const fileUploadService = {
  /**
   * Upload a public file
   * POST /api/integrations/core/upload-file
   * 
   * Supported file types:
   * - Images: PNG, JPG, JPEG, GIF, WebP, SVG (max 5MB)
   * - Videos: MP4, MOV, AVI, WebM (max 50MB)
   * - Documents: PDF, DOC, DOCX, XLS, XLSX, TXT, CSV (max 10MB)
   * 
   * @param {File} file - The file to upload
   * @param {Function} onProgress - Progress callback (optional)
   * @returns {Promise<Object>} Response with file_url
   */
  uploadPublic: async (file, onProgress = null) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.upload(`${INTEGRATION_BASE}/upload-file`, formData, onProgress);
    
    if (!response.success) {
      throw new Error(response.message || 'File upload failed');
    }
    
    return response.data;
  },

  /**
   * Upload a private file (requires authentication)
   * POST /api/integrations/core/upload-private-file
   * 
   * @param {File} file - The file to upload
   * @param {Function} onProgress - Progress callback (optional)
   * @returns {Promise<Object>} Response with file_id
   */
  uploadPrivate: async (file, onProgress = null) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.upload(`${INTEGRATION_BASE}/upload-private-file`, formData, onProgress);
    
    if (!response.success) {
      throw new Error(response.message || 'Private file upload failed');
    }
    
    return response.data;
  },

  /**
   * Create a signed URL for a private file
   * POST /api/integrations/core/create-file-signed-url
   * 
   * @param {string} fileId - The UUID of the private file
   * @param {number} expiresIn - Expiration time in seconds (60-86400, default: 3600)
   * @returns {Promise<Object>} Response with signed_url
   */
  createSignedUrl: async (fileId, expiresIn = 3600) => {
    const response = await api.post(`${INTEGRATION_BASE}/create-file-signed-url`, {
      file_id: fileId,
      expires_in: expiresIn,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to create signed URL');
    }
    
    return response.data;
  },

  /**
   * List authenticated user's private files
   * GET /api/integrations/core/private-files
   * 
   * @param {Object} params - Query parameters
   * @param {number} params.page - Page number (default: 1)
   * @param {number} params.per_page - Items per page (default: 20)
   * @returns {Promise<Object>} Response with files array and meta
   */
  listPrivateFiles: async (params = {}) => {
    const response = await api.get(`${INTEGRATION_BASE}/private-files`, { params });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to list private files');
    }
    
    return {
      data: response.data,
      meta: response.meta,
    };
  },

  /**
   * Delete a private file
   * DELETE /api/integrations/core/private-file/{id}
   * 
   * @param {string} fileId - The UUID of the file to delete
   * @returns {Promise<Object>} Response
   */
  deletePrivateFile: async (fileId) => {
    const response = await api.delete(`${INTEGRATION_BASE}/private-file/${fileId}`);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete file');
    }
    
    return response;
  },

  /**
   * Download a private file by opening the signed URL
   * 
   * @param {string} fileId - The UUID of the file to download
   * @param {number} expiresIn - Expiration time in seconds (default: 300)
   */
  downloadPrivateFile: async (fileId, expiresIn = 300) => {
    const result = await fileUploadService.createSignedUrl(fileId, expiresIn);
    window.open(result.signed_url, '_blank');
  },
};

/**
 * Email Service
 * Handles sending custom and templated emails
 */
export const emailService = {
  /**
   * Send a custom email
   * POST /api/integrations/core/send-email
   * 
   * @param {Object} emailData - Email data
   * @param {string|string[]} emailData.to - Recipient email(s)
   * @param {string} emailData.subject - Email subject
   * @param {string} emailData.body - Email body (HTML supported)
   * @param {string} [emailData.from] - Sender email
   * @param {string} [emailData.from_name] - Sender name
   * @param {string[]} [emailData.cc] - CC recipients
   * @param {string[]} [emailData.bcc] - BCC recipients
   * @param {string} [emailData.reply_to] - Reply-to email
   * @param {Array} [emailData.attachments] - File attachments [{url, name}]
   * @returns {Promise<Object>} Response with message_id
   */
  send: async (emailData) => {
    const response = await api.post(`${INTEGRATION_BASE}/send-email`, emailData);
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to send email');
    }
    
    return response.data;
  },

  /**
   * Send a templated email
   * POST /api/integrations/core/send-templated-email
   * 
   * Available templates:
   * - contact_form: Contact form submission
   * - lead_notification: New lead for business
   * - service_request_confirmation: Confirmation to customer
   * - bid_notification: New bid on project
   * - review_notification: New review received
   * - welcome: Welcome email for new users
   * - password_reset: Password reset link
   * 
   * @param {Object} params - Template params
   * @param {string} params.template - Template name
   * @param {string|string[]} params.to - Recipient email(s)
   * @param {Object} params.data - Template variables
   * @returns {Promise<Object>} Response with message_id
   */
  sendTemplated: async ({ template, to, data }) => {
    const response = await api.post(`${INTEGRATION_BASE}/send-templated-email`, {
      template,
      to,
      data,
    });
    
    if (!response.success) {
      throw new Error(response.message || 'Failed to send templated email');
    }
    
    return response.data;
  },

  // Convenience methods for common email templates

  /**
   * Send contact form email
   * 
   * @param {Object} data - Contact form data
   * @param {string} data.name - Sender name
   * @param {string} data.email - Sender email
   * @param {string} data.phone - Sender phone (optional)
   * @param {string} data.subject - Message subject
   * @param {string} data.message - Message content
   * @param {string} [recipientEmail] - Admin email to receive the form
   */
  sendContactForm: async (data, recipientEmail = 'admin@golocal.com') => {
    return emailService.sendTemplated({
      template: 'contact_form',
      to: recipientEmail,
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        message_subject: data.subject,
        message: data.message,
      },
    });
  },

  /**
   * Send lead notification to business
   * 
   * @param {string} businessEmail - Business email
   * @param {Object} leadData - Lead details
   */
  sendLeadNotification: async (businessEmail, leadData) => {
    return emailService.sendTemplated({
      template: 'lead_notification',
      to: businessEmail,
      data: {
        customer_name: leadData.customer_name,
        customer_email: leadData.customer_email,
        customer_phone: leadData.customer_phone,
        service_type: leadData.service_type,
        timeline: leadData.timeline,
        budget_range: leadData.budget_range,
        project_description: leadData.project_description,
        dashboard_url: leadData.dashboard_url || `${window.location.origin}/ManageLeads`,
      },
    });
  },

  /**
   * Send service request confirmation to customer
   * 
   * @param {string} customerEmail - Customer email
   * @param {Object} data - Request details
   */
  sendServiceRequestConfirmation: async (customerEmail, data) => {
    return emailService.sendTemplated({
      template: 'service_request_confirmation',
      to: customerEmail,
      data: {
        customer_name: data.customer_name,
        service_type: data.service_type,
        company_name: data.company_name,
        timeline: data.timeline,
        budget_range: data.budget_range,
      },
    });
  },

  /**
   * Send bid notification to project owner
   * 
   * @param {string} ownerEmail - Project owner email
   * @param {Object} bidData - Bid details
   */
  sendBidNotification: async (ownerEmail, bidData) => {
    return emailService.sendTemplated({
      template: 'bid_notification',
      to: ownerEmail,
      data: {
        project_title: bidData.project_title,
        company_name: bidData.company_name,
        bid_amount: bidData.bid_amount,
        estimated_timeline: bidData.estimated_timeline,
        proposal: bidData.proposal,
        project_url: bidData.project_url || `${window.location.origin}/ProjectDetail?id=${bidData.project_id}`,
      },
    });
  },

  /**
   * Send review notification to business
   * 
   * @param {string} businessEmail - Business email
   * @param {Object} reviewData - Review details
   */
  sendReviewNotification: async (businessEmail, reviewData) => {
    return emailService.sendTemplated({
      template: 'review_notification',
      to: businessEmail,
      data: {
        reviewer_name: reviewData.reviewer_name,
        rating: reviewData.rating,
        review_text: reviewData.review_text,
        listing_url: reviewData.listing_url || `${window.location.origin}/ListingDetail?id=${reviewData.listing_id}`,
      },
    });
  },

  /**
   * Send welcome email to new user
   * 
   * @param {string} userEmail - New user email
   * @param {string} userName - User's name
   */
  sendWelcomeEmail: async (userEmail, userName) => {
    return emailService.sendTemplated({
      template: 'welcome',
      to: userEmail,
      data: {
        name: userName,
        dashboard_url: `${window.location.origin}/Directory`,
      },
    });
  },

  /**
   * Send password reset email
   * 
   * @param {string} userEmail - User email
   * @param {string} resetUrl - Password reset URL
   */
  sendPasswordResetEmail: async (userEmail, resetUrl) => {
    return emailService.sendTemplated({
      template: 'password_reset',
      to: userEmail,
      data: {
        reset_url: resetUrl,
      },
    });
  },
};

/**
 * Combined integrations export
 * Maintains compatibility with existing code patterns
 */
export const integrationsService = {
  Core: {
    // File Upload methods
    UploadFile: async ({ file, onProgress }) => {
      const result = await fileUploadService.uploadPublic(file, onProgress);
      return { file_url: result.file_url };
    },
    
    UploadPrivateFile: async ({ file, onProgress }) => {
      const result = await fileUploadService.uploadPrivate(file, onProgress);
      return { file_id: result.file_id };
    },
    
    CreateFileSignedUrl: async ({ file_id, expires_in }) => {
      return fileUploadService.createSignedUrl(file_id, expires_in);
    },
    
    ListPrivateFiles: async (params) => {
      return fileUploadService.listPrivateFiles(params);
    },
    
    DeletePrivateFile: async ({ file_id }) => {
      return fileUploadService.deletePrivateFile(file_id);
    },
    
    // Email methods
    SendEmail: async (emailData) => {
      return emailService.send(emailData);
    },
    
    SendTemplatedEmail: async (params) => {
      return emailService.sendTemplated(params);
    },
  },
};

export default integrationsService;
