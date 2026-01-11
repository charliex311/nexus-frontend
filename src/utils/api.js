/**
 * API Client for Laravel Backend
 * Handles all HTTP requests with authentication
 */

import axios from 'axios';
import { API_URL, API_TIMEOUT, STORAGE_KEYS, ERROR_MESSAGES } from '@/constants';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    // Laravel typically returns data in response.data
    return response.data;
  },
  (error) => {
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER_DATA);
          window.location.href = '/login';
          break;

        case 403:
          console.error('Forbidden:', data.message || ERROR_MESSAGES.UNAUTHORIZED);
          break;

        case 404:
          console.error('Not Found:', data.message || ERROR_MESSAGES.NOT_FOUND);
          break;

        case 422:
          // Validation error
          console.error('Validation Error:', data.errors || data.message);
          break;

        case 500:
          console.error('Server Error:', ERROR_MESSAGES.SERVER_ERROR);
          break;

        default:
          console.error('Error:', data.message || 'An error occurred');
      }

      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', ERROR_MESSAGES.NETWORK_ERROR);
      return Promise.reject({ message: ERROR_MESSAGES.NETWORK_ERROR });
    } else {
      // Something else happened
      console.error('Error:', error.message);
      return Promise.reject({ message: error.message });
    }
  }
);

/**
 * API Methods
 */
export const api = {
  // GET request
  get: (url, config = {}) => {
    return apiClient.get(url, config);
  },

  // POST request
  post: (url, data = {}, config = {}) => {
    return apiClient.post(url, data, config);
  },

  // PUT request
  put: (url, data = {}, config = {}) => {
    return apiClient.put(url, data, config);
  },

  // PATCH request
  patch: (url, data = {}, config = {}) => {
    return apiClient.patch(url, data, config);
  },

  // DELETE request
  delete: (url, config = {}) => {
    return apiClient.delete(url, config);
  },

  // Upload file (multipart/form-data)
  upload: (url, formData, onUploadProgress = null) => {
    return apiClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
  },
};

/**
 * Authentication API
 */
export const authAPI = {
  login: (credentials) => {
    return api.post('/auth/login', credentials);
  },

  register: (userData) => {
    return api.post('/auth/register', userData);
  },

  logout: () => {
    return api.post('/auth/logout');
  },

  me: () => {
    return api.get('/auth/me');
  },

  updateMe: (data) => {
    return api.put('/auth/me', data);
  },

  forgotPassword: (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  resetPassword: (data) => {
    return api.post('/auth/reset-password', data);
  },
};

/**
 * Entity CRUD operations
 * Each entity follows standard REST conventions
 */
export const createEntityAPI = (endpoint) => ({
  // List all with optional filters
  list: (params = {}) => {
    return api.get(endpoint, { params });
  },

  // Filter with query
  filter: (filters = {}, sort = null, limit = null) => {
    const params = { ...filters };
    if (sort) params.sort = sort;
    if (limit) params.limit = limit;
    return api.get(endpoint, { params });
  },

  // Get single item by ID
  get: (id) => {
    return api.get(`${endpoint}/${id}`);
  },

  // Create new item
  create: (data) => {
    return api.post(endpoint, data);
  },

  // Update existing item
  update: (id, data) => {
    return api.put(`${endpoint}/${id}`, data);
  },

  // Partial update
  patch: (id, data) => {
    return api.patch(`${endpoint}/${id}`, data);
  },

  // Delete item
  delete: (id) => {
    return api.delete(`${endpoint}/${id}`);
  },
});

/**
 * Entity APIs
 */
export const listingAPI = createEntityAPI('/entities/listing');
export const blogPostAPI = createEntityAPI('/blog-posts');
export const reviewAPI = createEntityAPI('/reviews');
export const favoriteAPI = createEntityAPI('/favorites');
export const couponAPI = createEntityAPI('/coupons');
export const messageAPI = createEntityAPI('/messages');
export const jobAPI = createEntityAPI('/jobs');
export const franchiseAPI = createEntityAPI('/franchises');
export const leadAPI = createEntityAPI('/leads');
export const customerAPI = createEntityAPI('/customers');
export const transactionAPI = createEntityAPI('/transactions');
export const projectAPI = createEntityAPI('/projects');
export const userProjectAPI = createEntityAPI('/user-projects');
export const projectBidAPI = createEntityAPI('/project-bids');
export const serviceCardAPI = createEntityAPI('/service-cards');

/**
 * File Upload API
 * Based on /api-documentation/API_INTEGRATION_3.md
 */
export const uploadAPI = {
  /**
   * Upload a public file
   * POST /api/integrations/core/upload-file
   */
  file: (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload('/integrations/core/upload-file', formData, onProgress);
  },

  /**
   * Upload a private file (requires auth)
   * POST /api/integrations/core/upload-private-file
   */
  privateFile: (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.upload('/integrations/core/upload-private-file', formData, onProgress);
  },

  /**
   * Create a signed URL for a private file
   * POST /api/integrations/core/create-file-signed-url
   */
  createSignedUrl: (fileId, expiresIn = 3600) => {
    return api.post('/integrations/core/create-file-signed-url', {
      file_id: fileId,
      expires_in: expiresIn,
    });
  },

  /**
   * List user's private files
   * GET /api/integrations/core/private-files
   */
  listPrivateFiles: (params = {}) => {
    return api.get('/integrations/core/private-files', { params });
  },

  /**
   * Delete a private file
   * DELETE /api/integrations/core/private-file/{id}
   */
  deletePrivateFile: (fileId) => {
    return api.delete(`/integrations/core/private-file/${fileId}`);
  },

  // Legacy methods for backward compatibility
  image: (file, onProgress) => uploadAPI.file(file, onProgress),
  video: (file, onProgress) => uploadAPI.file(file, onProgress),
  document: (file, onProgress) => uploadAPI.file(file, onProgress),
  multiple: (files, onProgress) => {
    // Upload files one by one and return all results
    return Promise.all(files.map(file => uploadAPI.file(file, onProgress)));
  },
};

/**
 * Email API
 * Based on /api-documentation/API_INTEGRATION_3.md
 */
export const emailAPI = {
  /**
   * Send a custom email
   * POST /api/integrations/core/send-email
   */
  send: (emailData) => {
    return api.post('/integrations/core/send-email', emailData);
  },

  /**
   * Send a templated email
   * POST /api/integrations/core/send-templated-email
   * 
   * Available templates:
   * - contact_form
   * - lead_notification
   * - service_request_confirmation
   * - bid_notification
   * - review_notification
   * - welcome
   * - password_reset
   */
  sendTemplated: ({ template, to, data }) => {
    return api.post('/integrations/core/send-templated-email', {
      template,
      to,
      data,
    });
  },

  // Convenience method for contact form
  contact: (contactData) => {
    return emailAPI.sendTemplated({
      template: 'contact_form',
      to: 'admin@golocal.com',
      data: {
        name: contactData.name,
        email: contactData.email,
        phone: contactData.phone || '',
        message_subject: contactData.subject,
        message: contactData.message,
      },
    });
  },
};

/**
 * Payment API
 */
export const paymentAPI = {
  chargeLeadFee: (leadId) => {
    return api.post('/payments/lead-fee', { lead_id: leadId });
  },

  chargeProviderLeadFee: (leadId, providerId) => {
    return api.post('/payments/provider-lead-fee', { 
      lead_id: leadId, 
      provider_id: providerId 
    });
  },

  refundLeadFee: (leadId, reason) => {
    return api.post('/payments/refund-lead-fee', { 
      lead_id: leadId, 
      reason 
    });
  },

  chargeBidFee: (bidId) => {
    return api.post('/payments/bid-fee', { bid_id: bidId });
  },

  processTransaction: (transactionData) => {
    return api.post('/payments/transaction', transactionData);
  },

  createPaymentIntent: (amount, metadata = {}) => {
    return api.post('/payments/intent', { amount, metadata });
  },

  getPaymentMethods: (customerId) => {
    return api.get(`/payments/methods/${customerId}`);
  },
};

/**
 * Helper to set auth token
 */
export const setAuthToken = (token) => {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
};

/**
 * Helper to clear auth token
 */
export const clearAuthToken = () => {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER_DATA);
};

/**
 * Helper to get auth token
 */
export const getAuthToken = () => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Helper to check if user is authenticated
 */
export const isAuthenticated = () => {
  return !!getAuthToken();
};

export default api;
