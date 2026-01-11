# Authentication API Documentation

Base URL: `/api/auth`

## Overview

This API uses Laravel Sanctum for token-based authentication. Protected endpoints require a Bearer token in the Authorization header.

---

## Public Endpoints

### 1. Register User

Creates a new user account and returns an authentication token.

**Endpoint:** `POST /api/auth/register`

**Authentication:** Not required

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | User's full name (max: 255 characters) |
| `email` | string | Yes | User's email address (must be unique) |
| `password` | string | Yes | Password (min: 8 characters) |
| `password_confirmation` | string | Yes | Must match password |
| `role` | string | No | User role: `user` or `business_owner` (default: `user`) |
| `phone` | string | No | Phone number (max: 20 characters) |
| `address` | string | No | Street address (max: 255 characters) |
| `city` | string | No | City (max: 100 characters) |
| `state` | string | No | State (max: 100 characters) |
| `zip` | string | No | ZIP/Postal code (max: 20 characters) |

**Example Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "password_confirmation": "securePassword123",
  "role": "user",
  "phone": "+1-555-123-4567",
  "city": "New York",
  "state": "NY",
  "zip": "10001"
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "full_name": "John Doe",
      "role": "user",
      "profile_picture": null,
      "phone": "+1-555-123-4567",
      "address": null,
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "email_verified_at": null,
      "created_at": "2025-12-24T10:00:00.000000Z",
      "updated_at": "2025-12-24T10:00:00.000000Z"
    },
    "token": "1|abc123xyz789...",
    "token_type": "Bearer"
  }
}
```

**Error Response (422 Unprocessable Entity):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["The email has already been taken."],
    "password": ["The password field confirmation does not match."]
  }
}
```

---

### 2. Login

Authenticates a user and returns an access token.

**Endpoint:** `POST /api/auth/login`

**Authentication:** Not required

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | Yes | User's email address |
| `password` | string | Yes | User's password |

**Example Request:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "john@example.com",
      "full_name": "John Doe",
      "role": "user",
      "profile_picture": null,
      "phone": "+1-555-123-4567",
      "address": null,
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "email_verified_at": null,
      "created_at": "2025-12-24T10:00:00.000000Z",
      "updated_at": "2025-12-24T10:00:00.000000Z"
    },
    "token": "2|def456abc123...",
    "token_type": "Bearer"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### 3. Forgot Password

Sends a password reset link to the user's email.

**Endpoint:** `POST /api/auth/forgot-password`

**Authentication:** Not required

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | Yes | User's registered email address |

**Example Request:**
```json
{
  "email": "john@example.com"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset link sent to your email"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "We can't find a user with that email address."
}
```

---

### 4. Reset Password

Resets the user's password using a token from the reset email.

**Endpoint:** `POST /api/auth/reset-password`

**Authentication:** Not required

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `token` | string | Yes | Reset token from email |
| `email` | string | Yes | User's email address |
| `password` | string | Yes | New password (min: 8 characters) |
| `password_confirmation` | string | Yes | Must match password |

**Example Request:**
```json
{
  "token": "abc123resettoken...",
  "email": "john@example.com",
  "password": "newSecurePassword456",
  "password_confirmation": "newSecurePassword456"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "This password reset token is invalid."
}
```

---

### 5. Check Authentication Status

Checks if the current request has a valid authentication token.

**Endpoint:** `GET /api/auth/is-authenticated`

**Authentication:** Not required (but checks if authenticated)

**Request Headers:**
```
Accept: application/json
Authorization: Bearer <token>  (optional)
```

**Success Response (200 OK) - Authenticated:**
```json
{
  "success": true,
  "authenticated": true
}
```

**Success Response (200 OK) - Not Authenticated:**
```json
{
  "success": true,
  "authenticated": false
}
```

---

## Protected Endpoints

> **Note:** All protected endpoints require the `Authorization` header with a valid Bearer token.

**Required Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer <your-access-token>
```

---

### 6. Get Current User

Returns the authenticated user's profile information.

**Endpoint:** `GET /api/auth/me`

**Authentication:** Required

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "user",
    "profile_picture": null,
    "phone": "+1-555-123-4567",
    "address": null,
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "email_verified_at": null,
    "created_at": "2025-12-24T10:00:00.000000Z",
    "updated_at": "2025-12-24T10:00:00.000000Z"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "message": "Unauthenticated."
}
```

---

### 7. Update Profile

Updates the authenticated user's profile information.

**Endpoint:** `PUT /api/auth/me`

**Authentication:** Required

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | User's full name (max: 255 characters) |
| `phone` | string | No | Phone number (max: 20 characters) |
| `address` | string | No | Street address (max: 255 characters) |
| `city` | string | No | City (max: 100 characters) |
| `state` | string | No | State (max: 100 characters) |
| `zip` | string | No | ZIP/Postal code (max: 20 characters) |
| `profile_picture` | string | No | URL to profile picture (max: 500 characters) |

**Example Request:**
```json
{
  "name": "John Smith",
  "phone": "+1-555-987-6543",
  "city": "Los Angeles",
  "state": "CA",
  "zip": "90001"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Smith",
    "role": "user",
    "profile_picture": null,
    "phone": "+1-555-987-6543",
    "address": null,
    "city": "Los Angeles",
    "state": "CA",
    "zip": "90001",
    "email_verified_at": null,
    "created_at": "2025-12-24T10:00:00.000000Z",
    "updated_at": "2025-12-24T11:00:00.000000Z"
  }
}
```

---

### 8. Logout (Current Device)

Revokes the current access token, logging out from the current device only.

**Endpoint:** `POST /api/auth/logout`

**Authentication:** Required

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 9. Logout All Devices

Revokes all access tokens, logging out from all devices.

**Endpoint:** `POST /api/auth/logout-all`

**Authentication:** Required

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out from all devices successfully"
}
```

---

### 10. Change Password

Changes the authenticated user's password.

**Endpoint:** `POST /api/auth/change-password`

**Authentication:** Required

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `current_password` | string | Yes | User's current password |
| `password` | string | Yes | New password (min: 8 characters) |
| `password_confirmation` | string | Yes | Must match new password |

**Example Request:**
```json
{
  "current_password": "oldPassword123",
  "password": "newSecurePassword456",
  "password_confirmation": "newSecurePassword456"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Current password is incorrect"
}
```

---

### 11. Verify Email

Marks the authenticated user's email as verified.

**Endpoint:** `POST /api/auth/verify-email`

**Authentication:** Required

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Already Verified Response (200 OK):**
```json
{
  "success": true,
  "message": "Email already verified"
}
```

---

### 12. Resend Verification Email

Sends a new verification email to the authenticated user.

**Endpoint:** `POST /api/auth/resend-verification`

**Authentication:** Required

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Verification email sent"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Email already verified"
}
```

---

### 13. Delete Account

Permanently deletes the authenticated user's account.

**Endpoint:** `DELETE /api/auth/account`

**Authentication:** Required

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `password` | string | Yes | User's current password for confirmation |

**Example Request:**
```json
{
  "password": "currentPassword123"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Password is incorrect"
}
```

---

### 14. Upload Profile Picture

Uploads a new profile picture for the authenticated user. Automatically deletes the old profile picture if one exists.

**Endpoint:** `POST /api/auth/profile-picture`

**Authentication:** Required

**Request Headers:**
```
Content-Type: multipart/form-data
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Request Body (Form Data):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `profile_picture` | File | Yes | Image file (PNG, JPG, JPEG, GIF, WebP) |

**File Constraints:**
- **Max Size:** 5MB
- **Allowed Types:** PNG, JPG, JPEG, GIF, WebP

**Example Request (cURL):**
```bash
curl -X POST \
  http://localhost:8000/api/auth/profile-picture \
  -H 'Accept: application/json' \
  -H 'Authorization: Bearer your-token-here' \
  -F 'profile_picture=@/path/to/image.jpg'
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile picture updated successfully",
  "data": {
    "profile_picture": "http://localhost:8000/storage/uploads/images/2025/12/25/abc123-uuid.jpg",
    "user": {
      "id": 1,
      "email": "john@example.com",
      "full_name": "John Doe",
      "role": "user",
      "profile_picture": "http://localhost:8000/storage/uploads/images/2025/12/25/abc123-uuid.jpg",
      "phone": "+1-555-123-4567",
      "address": null,
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "email_verified_at": null,
      "created_at": "2025-12-24T10:00:00.000000Z",
      "updated_at": "2025-12-25T10:00:00.000000Z"
    }
  }
}
```

**Error Response (422 Validation Error):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "profile_picture": ["The profile picture must be an image."]
  }
}
```

**Error Response (422 Invalid Type):**
```json
{
  "success": false,
  "message": "Invalid file type. Allowed types: png, jpg, jpeg, gif, webp"
}
```

---

### 15. Delete Profile Picture

Removes the authenticated user's profile picture.

**Endpoint:** `DELETE /api/auth/profile-picture`

**Authentication:** Required

**Request Headers:**
```
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile picture deleted successfully",
  "data": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe",
    "role": "user",
    "profile_picture": null,
    "phone": "+1-555-123-4567",
    "address": null,
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "email_verified_at": null,
    "created_at": "2025-12-24T10:00:00.000000Z",
    "updated_at": "2025-12-25T10:00:00.000000Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "No profile picture to delete"
}
```

---

## Error Codes Reference

| HTTP Code | Description |
|-----------|-------------|
| 200 | Success |
| 201 | Created (successful registration) |
| 400 | Bad Request (invalid data or business logic error) |
| 401 | Unauthorized (invalid credentials or missing/invalid token) |
| 422 | Unprocessable Entity (validation errors) |
| 500 | Internal Server Error |

---

## Frontend Integration Notes

### Storing the Token
After successful login/registration, store the token securely:
- **Web:** Use `httpOnly` cookies or secure localStorage
- **Mobile:** Use secure storage (Keychain/Keystore)

### Making Authenticated Requests
Include the token in all protected endpoint requests:
```javascript
fetch('/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
})
```

### Token Expiration
- Tokens expire after **7 days** of inactivity
- Handle 401 responses by redirecting to login
- Implement token refresh logic if needed

### CORS Configuration
The API supports credentials from configured origins. Ensure your frontend domain is whitelisted in the backend CORS configuration.
