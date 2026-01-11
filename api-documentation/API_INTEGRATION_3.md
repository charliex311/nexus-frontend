# Integration APIs Documentation

Base URL: `/api/integrations/core`

## Overview

This module provides file upload and email integration services for the Go Local application. It includes:
- Public file uploads (images, videos, documents)
- Private file uploads with secure signed URLs
- Email sending with template support

---

## File Upload APIs

### 1. Upload Public File

Uploads a file to public storage, making it accessible via a CDN URL. Ideal for listing images, logos, blog images, etc.

**Endpoint:** `POST /api/integrations/core/upload-file`

**Authentication:** Not required (public endpoint)

**Request Headers:**
```
Content-Type: multipart/form-data
Accept: application/json
```

**Request Body (Form Data):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | Yes | The file to upload |

**Supported File Types:**

| Type | Extensions | Max Size |
|------|------------|----------|
| Images | PNG, JPG, JPEG, GIF, WebP, SVG | 5MB |
| Videos | MP4, MOV, AVI, WebM | 50MB |
| Documents | PDF, DOC, DOCX, XLS, XLSX, TXT, CSV | 10MB |

**Example Request (cURL):**
```bash
curl -X POST \
  http://localhost:8000/api/integrations/core/upload-file \
  -H 'Accept: application/json' \
  -F 'file=@/path/to/image.jpg'
```

**Example Request (JavaScript):**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('/api/integrations/core/upload-file', {
  method: 'POST',
  body: formData,
});

const result = await response.json();
console.log(result.data.file_url); // URL to access the file
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "file_url": "http://localhost:8000/storage/uploads/images/2025/12/24/abc123-uuid.jpg",
    "file_name": "2025/12/24/abc123-uuid.jpg",
    "file_size": 245678,
    "file_type": "image",
    "mime_type": "image/jpeg"
  }
}
```

**Error Response (422 Unprocessable Entity):**
```json
{
  "success": false,
  "message": "File type not allowed. Allowed types: png, jpg, jpeg, gif, webp, svg, mp4, mov, avi, webm, pdf, doc, docx, xls, xlsx, txt, csv"
}
```

**Error Response (422 - File too large):**
```json
{
  "success": false,
  "message": "File too large. Maximum size for image files is 5MB."
}
```

---

### 2. Upload Private File

Uploads a file to private storage. Files are only accessible via signed URLs with expiration. Ideal for business documents, notes, customer files.

**Endpoint:** `POST /api/integrations/core/upload-private-file`

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Content-Type: multipart/form-data
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Request Body (Form Data):**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file` | File | Yes | The file to upload |

**Example Request:**
```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('/api/integrations/core/upload-private-file', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
  body: formData,
});

const result = await response.json();
console.log(result.data.file_id); // Use this ID to create signed URLs
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Private file uploaded successfully",
  "data": {
    "file_id": "550e8400-e29b-41d4-a716-446655440000",
    "file_name": "2025/12/24/abc123-uuid.pdf",
    "file_size": 1245678,
    "file_type": "document",
    "mime_type": "application/pdf"
  }
}
```

---

### 3. Create File Signed URL

Generates a temporary signed URL for accessing a private file. The URL expires after the specified time.

**Endpoint:** `POST /api/integrations/core/create-file-signed-url`

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `file_id` | string (UUID) | Yes | The ID of the private file |
| `expires_in` | integer | No | Expiration time in seconds (60-86400, default: 3600) |

**Example Request:**
```json
{
  "file_id": "550e8400-e29b-41d4-a716-446655440000",
  "expires_in": 7200
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "signed_url": "http://localhost:8000/api/private-file/download/550e8400-e29b-41d4-a716-446655440000?expires=1703462400&signature=abc123...",
    "expires_in": 7200,
    "file_name": "document.pdf"
  }
}
```

**Error Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Unauthorized to access this file"
}
```

**Error Response (422 Validation Error):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "file_id": ["The selected file_id is invalid."]
  }
}
```

---

### 4. List Private Files

Returns a paginated list of the authenticated user's private files.

**Endpoint:** `GET /api/integrations/core/private-files`

**Authentication:** Required (Bearer Token)

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `per_page` | integer | No | Items per page (default: 20) |
| `page` | integer | No | Page number (default: 1) |

**Example Request:**
```
GET /api/integrations/core/private-files?per_page=10&page=1
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": 1,
      "filename": "2025/12/24/abc123-uuid.pdf",
      "original_name": "contract.pdf",
      "path": "private/1/2025/12/24/abc123-uuid.pdf",
      "size": 1245678,
      "mime_type": "application/pdf",
      "file_type": "document",
      "created_at": "2025-12-24T10:00:00.000000Z",
      "updated_at": "2025-12-24T10:00:00.000000Z"
    }
  ],
  "meta": {
    "total": 25,
    "page": 1,
    "per_page": 10,
    "last_page": 3
  }
}
```

---

### 5. Delete Private File

Permanently deletes a private file from storage and database.

**Endpoint:** `DELETE /api/integrations/core/private-file/{id}`

**Authentication:** Required (Bearer Token)

**URL Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | The ID of the file to delete |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

**Error Response (403 Forbidden):**
```json
{
  "success": false,
  "message": "Unauthorized to delete this file"
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "File not found"
}
```

---

## Email APIs

### 6. Send Email

Sends an email with custom content. Supports HTML body, CC, BCC, and attachments.

**Endpoint:** `POST /api/integrations/core/send-email`

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `to` | string \| string[] | Yes | Recipient email(s) |
| `subject` | string | Yes | Email subject (max: 255 chars) |
| `body` | string | Yes | Email body (HTML supported) |
| `from` | string | No | Sender email (default: system email) |
| `from_name` | string | No | Sender name |
| `cc` | string[] | No | CC recipients |
| `bcc` | string[] | No | BCC recipients |
| `reply_to` | string | No | Reply-to email address |
| `attachments` | array | No | File attachments |
| `attachments.*.url` | string | Yes* | URL of attachment |
| `attachments.*.name` | string | Yes* | Filename for attachment |

**Example Request:**
```json
{
  "to": ["customer@example.com"],
  "subject": "Your Service Request Confirmation",
  "body": "<h1>Thank you!</h1><p>Your service request has been received.</p>",
  "cc": ["manager@company.com"],
  "reply_to": "support@golocal.com"
}
```

**Example Request (Multiple Recipients):**
```json
{
  "to": ["user1@example.com", "user2@example.com"],
  "subject": "Team Update",
  "body": "<p>This is a team update message.</p>",
  "from_name": "Go Local Team"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "data": {
    "message_id": "550e8400-e29b-41d4-a716-446655440000",
    "recipients_count": 2
  }
}
```

**Error Response (422 Validation Error):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "to": ["The to field is required."],
    "subject": ["The subject field is required."]
  }
}
```

**Error Response (500 Server Error):**
```json
{
  "success": false,
  "message": "Failed to send email",
  "error": "SMTP connection failed"
}
```

---

### 7. Send Templated Email

Sends an email using a predefined template. Simplifies sending common email types.

**Endpoint:** `POST /api/integrations/core/send-templated-email`

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer <your-access-token>
```

**Request Body:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `template` | string | Yes | Template name (see available templates) |
| `to` | string \| string[] | Yes | Recipient email(s) |
| `data` | object | Yes | Template variables |

**Available Templates:**

| Template | Description | Required Data Fields |
|----------|-------------|---------------------|
| `contact_form` | Contact form submission | `name`, `email`, `phone`, `message_subject`, `message` |
| `lead_notification` | New lead for business | `customer_name`, `customer_email`, `customer_phone`, `service_type`, `timeline`, `budget_range`, `project_description`, `dashboard_url` |
| `service_request_confirmation` | Confirmation to customer | `customer_name`, `service_type`, `company_name`, `timeline`, `budget_range` |
| `bid_notification` | New bid on project | `project_title`, `company_name`, `bid_amount`, `estimated_timeline`, `proposal`, `project_url` |
| `review_notification` | New review received | `reviewer_name`, `rating`, `review_text`, `listing_url` |
| `welcome` | Welcome email for new users | `name`, `dashboard_url` |
| `password_reset` | Password reset link | `reset_url` |

**Example Request - Contact Form:**
```json
{
  "template": "contact_form",
  "to": "admin@golocal.com",
  "data": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1-555-123-4567",
    "message_subject": "Question about services",
    "message": "I would like to know more about your services."
  }
}
```

**Example Request - Lead Notification:**
```json
{
  "template": "lead_notification",
  "to": "business@example.com",
  "data": {
    "customer_name": "Jane Smith",
    "customer_email": "jane@example.com",
    "customer_phone": "+1-555-987-6543",
    "service_type": "Home Renovation",
    "timeline": "Within 1 month",
    "budget_range": "$5,000 - $10,000",
    "project_description": "Looking to renovate my kitchen including new cabinets and countertops.",
    "dashboard_url": "https://golocal.com/dashboard/leads"
  }
}
```

**Example Request - Welcome Email:**
```json
{
  "template": "welcome",
  "to": "newuser@example.com",
  "data": {
    "name": "John",
    "dashboard_url": "https://golocal.com/dashboard"
  }
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "data": {
    "message_id": "550e8400-e29b-41d4-a716-446655440000",
    "template": "lead_notification"
  }
}
```

**Error Response (422 - Invalid Template):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "template": ["The selected template is invalid."]
  }
}
```

---

## Routes Summary

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/integrations/core/upload-file` | No | Upload public file |
| POST | `/api/integrations/core/upload-private-file` | Yes | Upload private file |
| POST | `/api/integrations/core/create-file-signed-url` | Yes | Generate signed URL |
| GET | `/api/integrations/core/private-files` | Yes | List user's private files |
| DELETE | `/api/integrations/core/private-file/{id}` | Yes | Delete private file |
| POST | `/api/integrations/core/send-email` | Yes | Send custom email |
| POST | `/api/integrations/core/send-templated-email` | Yes | Send templated email |

---

## Frontend Integration Guide

### File Upload Component Example

```javascript
// React/Next.js example
const uploadFile = async (file, isPrivate = false) => {
  const formData = new FormData();
  formData.append('file', file);

  const endpoint = isPrivate 
    ? '/api/integrations/core/upload-private-file'
    : '/api/integrations/core/upload-file';

  const headers = {
    'Accept': 'application/json',
  };

  if (isPrivate) {
    headers['Authorization'] = `Bearer ${getToken()}`;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: formData,
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.message);
  }

  return isPrivate ? result.data.file_id : result.data.file_url;
};
```

### Email Sending Example

```javascript
// Send contact form email
const sendContactEmail = async (formData) => {
  const response = await fetch('/api/integrations/core/send-templated-email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
    },
    body: JSON.stringify({
      template: 'contact_form',
      to: 'admin@golocal.com',
      data: {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message_subject: formData.subject,
        message: formData.message,
      },
    }),
  });

  return response.json();
};
```

### Downloading Private Files

```javascript
const downloadPrivateFile = async (fileId) => {
  // First, get a signed URL
  const response = await fetch('/api/integrations/core/create-file-signed-url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
    },
    body: JSON.stringify({
      file_id: fileId,
      expires_in: 300, // 5 minutes
    }),
  });

  const result = await response.json();

  if (result.success) {
    // Open the signed URL to download
    window.open(result.data.signed_url, '_blank');
  }
};
```

---

## Error Codes Reference

| HTTP Code | Description |
|-----------|-------------|
| 200 | Success |
| 201 | Created (successful upload) |
| 400 | Bad Request |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (not owner of resource) |
| 404 | Not Found |
| 422 | Validation Error |
| 500 | Server Error |

---

## Configuration Notes

### Storage Link
Run this command to create symbolic link for public storage:
```bash
php artisan storage:link
```

### Mail Configuration
Ensure `.env` has proper mail settings:
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@golocal.com
MAIL_FROM_NAME="Go Local"
```

### File Size Limits
Ensure `php.ini` allows large file uploads:
```ini
upload_max_filesize = 50M
post_max_size = 55M
```

---

## Pages Using These APIs

| Page | Endpoints Used |
|------|----------------|
| ManageMedia | upload-file |
| ManageCoupons | upload-file |
| ManageBlog | upload-file |
| CreateBlogPost | upload-file |
| EditBlogPost | upload-file |
| ManageTeam | upload-file |
| MyPersonalProfile | upload-file |
| ManageAutoDealers | upload-file |
| ManageRealEstate | upload-file |
| ManageBusinessDetails | upload-file |
| ManageFranchise | upload-file |
| CreateYardSale | upload-file |
| ManageShop | upload-file |
| ManageNotesFiles | upload-private-file, create-file-signed-url, private-files |
| ContactUs | send-email, send-templated-email |
| RequestService | send-templated-email (service_request_confirmation) |
| ManageLeads | send-templated-email (lead_notification) |
| ListingDetail | send-templated-email (review_notification) |
