# Frontend Integration Guide

This guide provides code examples and best practices for integrating with the Go Local backend API.

---

## Table of Contents

1. [Setup & Configuration](#setup--configuration)
2. [Authentication](#authentication)
3. [Profile Picture Upload](#profile-picture-upload)
4. [File Uploads](#file-uploads)
5. [API Client Setup](#api-client-setup)
6. [Error Handling](#error-handling)
7. [React/Next.js Examples](#reactnextjs-examples)

---

## Setup & Configuration

### Environment Variables

```env
# .env.local (Next.js) or .env (React)
NEXT_PUBLIC_API_URL=http://localhost:8000/api
# or for React
REACT_APP_API_URL=http://localhost:8000/api
```

### Base API URL

```javascript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
```

---

## Authentication

### Token Storage

```javascript
// utils/auth.js

// Store token after login/register
export const setToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
  }
};

// Get stored token
export const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
};

// Remove token on logout
export const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getToken();
};
```

### Login Example

```javascript
// services/authService.js

export const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Login failed');
  }

  // Store token
  setToken(data.data.token);

  return data.data;
};
```

### Register Example

```javascript
export const register = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      password_confirmation: userData.passwordConfirmation,
      role: userData.role || 'user',
      phone: userData.phone,
      city: userData.city,
      state: userData.state,
      zip: userData.zip,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  // Store token
  setToken(data.data.token);

  return data.data;
};
```

### Get Current User

```javascript
export const getCurrentUser = async () => {
  const token = getToken();

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    if (response.status === 401) {
      removeToken();
      throw new Error('Session expired');
    }
    throw new Error(data.message || 'Failed to get user');
  }

  return data.data;
};
```

### Logout

```javascript
export const logout = async () => {
  const token = getToken();

  if (token) {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Logout API error:', error);
    }
  }

  removeToken();
};
```

---

## Profile Picture Upload

### Upload Profile Picture

```javascript
// services/profileService.js

export const uploadProfilePicture = async (file) => {
  const token = getToken();

  if (!token) {
    throw new Error('Not authenticated');
  }

  // Validate file before upload
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Allowed: PNG, JPG, GIF, WebP');
  }

  if (file.size > maxSize) {
    throw new Error('File too large. Maximum size is 5MB');
  }

  const formData = new FormData();
  formData.append('profile_picture', file);

  const response = await fetch(`${API_BASE_URL}/auth/profile-picture`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to upload profile picture');
  }

  return data.data;
};
```

### Delete Profile Picture

```javascript
export const deleteProfilePicture = async () => {
  const token = getToken();

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/auth/profile-picture`, {
    method: 'DELETE',
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to delete profile picture');
  }

  return data.data;
};
```

### React Component Example

```jsx
// components/ProfilePictureUpload.jsx
import React, { useState, useRef } from 'react';
import { uploadProfilePicture, deleteProfilePicture } from '../services/profileService';

const ProfilePictureUpload = ({ currentPicture, onUpdate }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(currentPicture);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    // Show preview immediately
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);

    try {
      const result = await uploadProfilePicture(file);
      setPreview(result.profile_picture);
      onUpdate?.(result.user);
    } catch (err) {
      setError(err.message);
      setPreview(currentPicture); // Revert preview on error
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!currentPicture) return;

    setError(null);
    setIsUploading(true);

    try {
      const result = await deleteProfilePicture();
      setPreview(null);
      onUpdate?.(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="profile-picture-upload">
      <div className="avatar-container">
        {preview ? (
          <img 
            src={preview} 
            alt="Profile" 
            className="avatar"
            style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : (
          <div 
            className="avatar-placeholder"
            style={{ 
              width: 120, 
              height: 120, 
              borderRadius: '50%', 
              backgroundColor: '#e0e0e0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
              color: '#888'
            }}
          >
            👤
          </div>
        )}
      </div>

      {error && (
        <div className="error-message" style={{ color: 'red', marginTop: 8 }}>
          {error}
        </div>
      )}

      <div className="button-group" style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          style={{
            padding: '8px 16px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: isUploading ? 'not-allowed' : 'pointer',
            opacity: isUploading ? 0.7 : 1,
          }}
        >
          {isUploading ? 'Uploading...' : 'Change Photo'}
        </button>

        {currentPicture && (
          <button
            onClick={handleDelete}
            disabled={isUploading}
            style={{
              padding: '8px 16px',
              backgroundColor: '#EF4444',
              color: 'white',
              border: 'none',
              borderRadius: 6,
              cursor: isUploading ? 'not-allowed' : 'pointer',
              opacity: isUploading ? 0.7 : 1,
            }}
          >
            Remove
          </button>
        )}
      </div>

      <p style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
        Allowed: PNG, JPG, GIF, WebP. Max size: 5MB
      </p>
    </div>
  );
};

export default ProfilePictureUpload;
```

---

## File Uploads

### Upload Public File

```javascript
// services/fileService.js

export const uploadFile = async (file, requireAuth = false) => {
  const headers = {
    'Accept': 'application/json',
  };

  if (requireAuth) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');
    headers['Authorization'] = `Bearer ${token}`;
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/integrations/core/upload-file`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Upload failed');
  }

  return data.data;
};
```

### Upload Private File

```javascript
export const uploadPrivateFile = async (file) => {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/integrations/core/upload-private-file`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Upload failed');
  }

  return data.data;
};
```

### Get Private File Download URL

```javascript
export const getPrivateFileUrl = async (fileId, expiresIn = 3600) => {
  const token = getToken();
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/integrations/core/create-file-signed-url`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ file_id: fileId, expires_in: expiresIn }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to get download URL');
  }

  return data.data.signed_url;
};
```

---

## API Client Setup

### Axios Setup (Recommended)

```javascript
// lib/apiClient.js
import axios from 'axios';
import { getToken, removeToken } from '../utils/auth';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### Using the API Client

```javascript
import apiClient from '../lib/apiClient';

// Get current user
const getUser = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data;
};

// Update profile
const updateProfile = async (profileData) => {
  const { data } = await apiClient.put('/auth/me', profileData);
  return data.data;
};

// Upload profile picture
const uploadProfilePicture = async (file) => {
  const formData = new FormData();
  formData.append('profile_picture', file);
  
  const { data } = await apiClient.post('/auth/profile-picture', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};
```

---

## Error Handling

### Error Types

```javascript
// utils/errorHandler.js

export const handleApiError = (error) => {
  // Axios error
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return { type: 'BAD_REQUEST', message: data.message || 'Invalid request' };
      case 401:
        return { type: 'UNAUTHORIZED', message: 'Please log in to continue' };
      case 403:
        return { type: 'FORBIDDEN', message: 'You do not have permission' };
      case 404:
        return { type: 'NOT_FOUND', message: 'Resource not found' };
      case 422:
        return { 
          type: 'VALIDATION_ERROR', 
          message: data.message || 'Validation failed',
          errors: data.errors || {} 
        };
      case 500:
        return { type: 'SERVER_ERROR', message: 'Server error. Please try again later.' };
      default:
        return { type: 'UNKNOWN', message: data.message || 'An error occurred' };
    }
  }
  
  // Network error
  if (error.request) {
    return { type: 'NETWORK_ERROR', message: 'Network error. Check your connection.' };
  }
  
  // Other error
  return { type: 'UNKNOWN', message: error.message || 'An unexpected error occurred' };
};
```

### Display Validation Errors

```jsx
// components/FormErrors.jsx
const FormErrors = ({ errors }) => {
  if (!errors || Object.keys(errors).length === 0) {
    return null;
  }

  return (
    <div className="form-errors" style={{ 
      backgroundColor: '#FEE2E2', 
      padding: 16, 
      borderRadius: 8,
      marginBottom: 16 
    }}>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {Object.entries(errors).map(([field, messages]) => (
          <li key={field} style={{ color: '#DC2626' }}>
            <strong>{field}:</strong> {Array.isArray(messages) ? messages.join(', ') : messages}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FormErrors;
```

---

## React/Next.js Examples

### Auth Context

```jsx
// contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getToken, setToken, removeToken } from '../utils/auth';
import apiClient from '../lib/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          const { data } = await apiClient.get('/auth/me');
          setUser(data.data);
        } catch (error) {
          removeToken();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    setToken(data.data.token);
    setUser(data.data.user);
    return data.data;
  };

  const register = async (userData) => {
    const { data } = await apiClient.post('/auth/register', userData);
    setToken(data.data.token);
    setUser(data.data.user);
    return data.data;
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    removeToken();
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

### Profile Page Example

```jsx
// pages/profile.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ProfilePictureUpload from '../components/ProfilePictureUpload';
import apiClient from '../lib/apiClient';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zip: user?.zip || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const { data } = await apiClient.put('/auth/me', formData);
      updateUser(data.data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update profile' 
      });
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePictureUpdate = (userData) => {
    updateUser(userData);
    setMessage({ type: 'success', text: 'Profile picture updated!' });
  };

  return (
    <div className="profile-page" style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h1>My Profile</h1>

      {/* Profile Picture Section */}
      <div style={{ marginBottom: 32 }}>
        <h2>Profile Picture</h2>
        <ProfilePictureUpload
          currentPicture={user?.profile_picture}
          onUpdate={handleProfilePictureUpdate}
        />
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit}>
        <h2>Personal Information</h2>

        {message && (
          <div style={{
            padding: 12,
            borderRadius: 6,
            marginBottom: 16,
            backgroundColor: message.type === 'success' ? '#D1FAE5' : '#FEE2E2',
            color: message.type === 'success' ? '#065F46' : '#DC2626',
          }}>
            {message.text}
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 4 }}>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 4 }}>Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 4 }}>Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4 }}>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4 }}>State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4 }}>ZIP</label>
            <input
              type="text"
              name="zip"
              value={formData.zip}
              onChange={handleChange}
              style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ddd' }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '12px 24px',
            backgroundColor: '#4F46E5',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
```

---

## Summary of Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/me` | Update profile |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/profile-picture` | Upload profile picture |
| DELETE | `/api/auth/profile-picture` | Delete profile picture |

### File Uploads

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/integrations/core/upload-file` | Upload public file |
| POST | `/api/integrations/core/upload-private-file` | Upload private file |
| POST | `/api/integrations/core/create-file-signed-url` | Get download URL |

---

## Quick Start Checklist

- [ ] Set up environment variables (`NEXT_PUBLIC_API_URL`)
- [ ] Create `utils/auth.js` for token management
- [ ] Create `lib/apiClient.js` with Axios interceptors
- [ ] Set up `AuthContext` for state management
- [ ] Implement login/register forms
- [ ] Add profile picture upload component
- [ ] Handle API errors gracefully
- [ ] Test all authentication flows
