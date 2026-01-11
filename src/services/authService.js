/**
 * Authentication Service
 * Handles all authentication-related operations
 */

import { api } from '@/utils/api';
import { API_ENDPOINTS, STORAGE_KEYS } from '@/constants';

/**
 * Auth Service - Centralized authentication logic
 */
export const authService = {
  /**
   * Login user with email and password
   * @param {Object} credentials - { email, password }
   * @returns {Promise<Object>} - User data with token
   */
  login: async (credentials) => {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
      email: credentials.email,
      password: credentials.password,
    });

    if (response.success && response.data) {
      // Store token and user data
      authService.setSession(response.data.token, response.data.user);
    }

    return response;
  },

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} - User data with token
   */
  register: async (userData) => {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, {
      name: userData.full_name,
      email: userData.email,
      password: userData.password,
      password_confirmation: userData.confirmPassword,
      phone: userData.phone || null,
      role: userData.role || 'user',
      address: userData.address || null,
      city: userData.city || null,
      state: userData.state || null,
      zip: userData.zip || null,
    });

    if (response.success && response.data) {
      // Store token and user data
      authService.setSession(response.data.token, response.data.user);
    }

    return response;
  },

  /**
   * Logout current user
   * @returns {Promise<Object>}
   */
  logout: async () => {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      // Even if API call fails, clear local session
      console.error('Logout API error:', error);
    } finally {
      authService.clearSession();
    }
  },

  /**
   * Logout from all devices
   * @returns {Promise<Object>}
   */
  logoutAll: async () => {
    try {
      await api.post('/auth/logout-all');
    } catch (error) {
      console.error('Logout all API error:', error);
    } finally {
      authService.clearSession();
    }
  },

  /**
   * Get current authenticated user
   * @returns {Promise<Object>} - User data
   */
  me: async () => {
    const response = await api.get(API_ENDPOINTS.AUTH.ME);
    
    if (response.success && response.data) {
      // Update stored user data
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
    }
    
    return response;
  },

  /**
   * Update current user's profile
   * @param {Object} data - Profile data to update
   * @returns {Promise<Object>}
   */
  updateMe: async (data) => {
    const response = await api.put(API_ENDPOINTS.AUTH.UPDATE_ME, {
      name: data.full_name || data.name,
      phone: data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      zip: data.zip,
      profile_picture: data.profile_picture,
    });

    if (response.success && response.data) {
      // Update stored user data
      localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
    }

    return response;
  },

  /**
   * Request password reset email
   * @param {string} email - User's email
   * @returns {Promise<Object>}
   */
  forgotPassword: async (email) => {
    return await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  /**
   * Reset password with token
   * @param {Object} data - { token, email, password, password_confirmation }
   * @returns {Promise<Object>}
   */
  resetPassword: async (data) => {
    return await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data);
  },

  /**
   * Change password (when logged in)
   * @param {Object} data - { current_password, password, password_confirmation }
   * @returns {Promise<Object>}
   */
  changePassword: async (data) => {
    return await api.post('/auth/change-password', data);
  },

  /**
   * Check if user is authenticated
   * @returns {Promise<boolean>}
   */
  isAuthenticated: async () => {
    try {
      const response = await api.get('/auth/is-authenticated');
      return response.success && response.authenticated;
    } catch {
      return false;
    }
  },

  /**
   * Verify email
   * @returns {Promise<Object>}
   */
  verifyEmail: async () => {
    return await api.post('/auth/verify-email');
  },

  /**
   * Resend verification email
   * @returns {Promise<Object>}
   */
  resendVerification: async () => {
    return await api.post('/auth/resend-verification');
  },

  /**
   * Delete user account
   * @param {string} password - Current password for confirmation
   * @returns {Promise<Object>}
   */
  deleteAccount: async (password) => {
    const response = await api.delete('/auth/account', { 
      data: { password } 
    });
    
    if (response.success) {
      authService.clearSession();
    }
    
    return response;
  },

  // ============================================================================
  // Session Management Helpers
  // ============================================================================

  /**
   * Set user session (token + user data)
   * @param {string} token - Auth token
   * @param {Object} user - User data
   */
  setSession: (token, user) => {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  },

  /**
   * Clear user session
   */
  clearSession: () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
  },

  /**
   * Get stored auth token
   * @returns {string|null}
   */
  getToken: () => {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Get stored user data
   * @returns {Object|null}
   */
  getUser: () => {
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  },

  /**
   * Check if there's a stored token
   * @returns {boolean}
   */
  hasToken: () => {
    return !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Redirect to login page
   */
  redirectToLogin: () => {
    window.location.href = '/Login';
  },
};

export default authService;
