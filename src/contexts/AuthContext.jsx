/**
 * Authentication Context
 * Provides global authentication state management
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '@/services/auth';

// Create the context
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 * Wraps the app and provides authentication state
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if we have a token
        if (authService.isAuthenticatedLocal()) {
          // Try to get cached user first
          let userData = authService.getCachedUser();
          
          if (userData) {
            setUser(userData);
            setIsAuthenticated(true);
          }
          
          // Verify with server and get fresh data
          try {
            userData = await authService.me();
            setUser(userData);
            setIsAuthenticated(true);
          } catch (error) {
            // Token might be invalid, clear it
            console.error('Auth verification failed:', error);
            await authService.logout();
            setUser(null);
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login function
   */
  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    
    if (response.success && response.data) {
      setUser(response.data.user);
      setIsAuthenticated(true);
    }
    
    return response;
  }, []);

  /**
   * Register function
   */
  const register = useCallback(async (userData) => {
    const response = await authService.register(userData);
    
    if (response.success && response.data) {
      setUser(response.data.user);
      setIsAuthenticated(true);
    }
    
    return response;
  }, []);

  /**
   * Logout function
   */
  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  /**
   * Update user profile
   */
  const updateProfile = useCallback(async (data) => {
    const response = await authService.updateMe(data);
    
    if (response.success && response.data) {
      setUser(response.data);
    }
    
    return response;
  }, []);

  /**
   * Refresh user data from server
   */
  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.me();
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Failed to refresh user:', error);
      throw error;
    }
  }, []);

  // Context value
  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

/**
 * Higher-order component for protected routes
 */
export function withAuth(Component) {
  return function AuthenticatedComponent(props) {
    const { isAuthenticated, isLoading } = useAuth();
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      window.location.href = '/Login';
      return null;
    }
    
    return <Component {...props} />;
  };
}

export default AuthContext;
