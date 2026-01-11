/**
 * Authentication Service
 * Handles all authentication operations with the Laravel backend
 * Based on /api-documentation/auth.md
 */

import { api, setAuthToken, clearAuthToken, getAuthToken } from '@/utils/api';
import { STORAGE_KEYS } from '@/constants';

/**
 * Helper function to update cached user and dispatch event
 */
const updateCachedUser = (userData) => {
  localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
  // Dispatch custom event to notify Layout and other components
  window.dispatchEvent(new CustomEvent('user-updated', { detail: userData }));
};

/**
 * Authentication Service
 */
export const authService = {
  /**
   * Register a new user
   * POST /api/auth/register
   * 
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User's full name
   * @param {string} userData.email - User's email address
   * @param {string} userData.password - Password (min: 8 characters)
   * @param {string} userData.password_confirmation - Must match password
   * @param {string} [userData.role] - 'user' or 'business_owner' (default: 'user')
   * @param {string} [userData.phone] - Phone number
   * @param {string} [userData.address] - Street address
   * @param {string} [userData.city] - City
   * @param {string} [userData.state] - State
   * @param {string} [userData.zip] - ZIP/Postal code
   * @returns {Promise<Object>} Response with user data and token
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    
    if (response.success && response.data?.token) {
      // Store the token
      setAuthToken(response.data.token);
      // Store user data and notify components
      updateCachedUser(response.data.user);
    }
    
    return response;
  },

  /**
   * Login user
   * POST /api/auth/login
   * 
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User's email address
   * @param {string} credentials.password - User's password
   * @returns {Promise<Object>} Response with user data and token
   */
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    
    if (response.success && response.data?.token) {
      // Store the token
      setAuthToken(response.data.token);
      // Store user data and notify components
      updateCachedUser(response.data.user);
    }
    
    return response;
  },

  /**
   * Logout current session
   * POST /api/auth/logout
   * 
   * @returns {Promise<Object>} Response
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Even if the API call fails, clear local storage
      console.error('Logout API error:', error);
    } finally {
      clearAuthToken();
    }
    return { success: true };
  },

  /**
   * Logout from all devices
   * POST /api/auth/logout-all
   * 
   * @returns {Promise<Object>} Response
   */
  logoutAll: async () => {
    try {
      await api.post('/auth/logout-all');
    } catch (error) {
      console.error('Logout all API error:', error);
    } finally {
      clearAuthToken();
    }
    return { success: true };
  },

  /**
   * Get current authenticated user
   * GET /api/auth/me
   * 
   * @returns {Promise<Object>} User data
   */
  me: async () => {
    const response = await api.get('/auth/me');
    
    if (response.success && response.data) {
      // Update cached user data and notify components
      updateCachedUser(response.data);
      return response.data;
    }
    
    return response;
  },

  /**
   * Update current user profile
   * PUT /api/auth/me
   * 
   * @param {Object} data - Profile data to update
   * @param {string} [data.name] - User's full name
   * @param {string} [data.phone] - Phone number
   * @param {string} [data.address] - Street address
   * @param {string} [data.city] - City
   * @param {string} [data.state] - State
   * @param {string} [data.zip] - ZIP/Postal code
   * @param {string} [data.profile_picture] - URL to profile picture
   * @returns {Promise<Object>} Updated user data
   */
  updateMe: async (data) => {
    const response = await api.put('/auth/me', data);
    
    if (response.success && response.data) {
      // Update cached user data and notify components
      updateCachedUser(response.data);
    }
    
    return response;
  },

  /**
   * Send forgot password email
   * POST /api/auth/forgot-password
   * 
   * @param {string} email - User's email address
   * @returns {Promise<Object>} Response
   */
  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email });
  },

  /**
   * Reset password with token
   * POST /api/auth/reset-password
   * 
   * @param {Object} data - Reset data
   * @param {string} data.token - Reset token from email
   * @param {string} data.email - User's email address
   * @param {string} data.password - New password
   * @param {string} data.password_confirmation - Confirm new password
   * @returns {Promise<Object>} Response
   */
  resetPassword: async (data) => {
    return api.post('/auth/reset-password', data);
  },

  /**
   * Change password (authenticated)
   * POST /api/auth/change-password
   * 
   * @param {Object} data - Password change data
   * @param {string} data.current_password - Current password
   * @param {string} data.password - New password
   * @param {string} data.password_confirmation - Confirm new password
   * @returns {Promise<Object>} Response
   */
  changePassword: async (data) => {
    return api.post('/auth/change-password', data);
  },

  /**
   * Check if user is authenticated
   * GET /api/auth/is-authenticated
   * 
   * @returns {Promise<boolean>} Whether user is authenticated
   */
  isAuthenticated: async () => {
    // First check if we have a token
    const token = getAuthToken();
    if (!token) {
      return false;
    }
    
    try {
      const response = await api.get('/auth/is-authenticated');
      return response.authenticated === true;
    } catch (error) {
      return false;
    }
  },

  /**
   * Check if user is authenticated (local check only)
   * Does not make API call, just checks if token exists
   * 
   * @returns {boolean} Whether token exists
   */
  isAuthenticatedLocal: () => {
    return !!getAuthToken();
  },

  /**
   * Get cached user data from localStorage
   * Does not make API call
   * 
   * @returns {Object|null} User data or null
   */
  getCachedUser: () => {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Verify email
   * POST /api/auth/verify-email
   * 
   * @returns {Promise<Object>} Response
   */
  verifyEmail: async () => {
    return api.post('/auth/verify-email');
  },

  /**
   * Resend verification email
   * POST /api/auth/resend-verification
   * 
   * @returns {Promise<Object>} Response
   */
  resendVerification: async () => {
    return api.post('/auth/resend-verification');
  },

  /**
   * Delete account
   * DELETE /api/auth/account
   * 
   * @param {string} password - Current password for confirmation
   * @returns {Promise<Object>} Response
   */
  deleteAccount: async (password) => {
    const response = await api.delete('/auth/account', { data: { password } });
    
    if (response.success) {
      clearAuthToken();
    }
    
    return response;
  },

  /**
   * Upload profile picture
   * POST /api/auth/profile-picture
   * 
   * Uploads a new profile picture for the authenticated user.
   * Automatically deletes the old profile picture if one exists.
   * 
   * @param {File} file - Image file (PNG, JPG, JPEG, GIF, WebP, max 5MB)
   * @param {Function} [onProgress] - Optional upload progress callback
   * @returns {Promise<Object>} Response with profile_picture URL and updated user
   */
  uploadProfilePicture: async (file, onProgress = null) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    
    const response = await api.upload('/auth/profile-picture', formData, onProgress);
    
    if (response.success && response.data?.user) {
      // Update cached user data and notify components
      updateCachedUser(response.data.user);
    }
    
    return response;
  },

  /**
   * Delete profile picture
   * DELETE /api/auth/profile-picture
   * 
   * Removes the authenticated user's profile picture.
   * 
   * @returns {Promise<Object>} Response with updated user data (profile_picture: null)
   */
  deleteProfilePicture: async () => {
    const response = await api.delete('/auth/profile-picture');
    
    if (response.success && response.data) {
      // Update cached user data and notify components
      updateCachedUser(response.data);
    }
    
    return response;
  },

  /**
   * Redirect to login page
   */
  redirectToLogin: () => {
    window.location.href = '/Login';
  },
};

export default authService;
