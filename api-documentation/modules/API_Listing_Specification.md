# Listing Module - API Specification

> **Version:** 1.0  
> **Last Updated:** January 11, 2026  
> **Status:** Implementation Ready

---

## 1. API Overview

### Purpose

The Listing API layer provides complete CRUD operations for managing business, AI, and help directory listings. It serves as the central data source for directory browsing, search, and listing management functionality.

### General Data Flow

```
Frontend Request → API Endpoint → Validation → Business Logic → Database → Response
```

1. Frontend sends JSON request to API endpoint
2. Backend validates request structure and data
3. Business logic processes the request
4. Database operations execute within transactions
5. Structured JSON response returns to frontend

### Entity-Based Organization

The Listing module is organized around a **parent-child entity structure**:

| Entity | Type | Description |
|--------|------|-------------|
| `listings` | Parent | Main listing record |
| `listing_images` | Child | Gallery images |
| `listing_videos` | Child | Video content |
| `listing_services` | Child | Services offered |
| `listing_team_members` | Child | Team/staff members |
| `listing_social_media` | Child | Social media links (1:1) |
| `listing_service_counties` | Child | Service area by county |
| `listing_service_cities` | Child | Service area by city |
| `listing_locations` | Child | Physical locations |
| `listing_business_details` | Child | Additional business info |

---

## 2. Common API Conventions

### Base URL

```
/api/entities/listing
```

### Request Format

All requests must use:
- **Content-Type:** `application/json`
- **Accept:** `application/json`

### Success Response Structure

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Success Response Structure (Collection)

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 150,
    "last_page": 8,
    "from": 1,
    "to": 20
  }
}
```

### Error Response Structure

```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "field_name": [
      "Validation error message 1",
      "Validation error message 2"
    ]
  }
}
```

### Pagination Response Structure

| Field | Type | Description |
|-------|------|-------------|
| `current_page` | integer | Current page number (1-indexed) |
| `per_page` | integer | Items per page |
| `total` | integer | Total number of records |
| `last_page` | integer | Last available page number |
| `from` | integer | Starting record number on current page |
| `to` | integer | Ending record number on current page |

### Validation Error Response Format

**HTTP Status:** `422 Unprocessable Entity`

```json
{
  "success": false,
  "message": "The given data was invalid.",
  "errors": {
    "company_name": ["The company name field is required."],
    "directory_type": ["The selected directory type is invalid."],
    "images.0.image_url": ["The images.0.image_url must be a valid URL."]
  }
}
```

---

## 3. API Specifications

---

### 3.1 List Listings (Paginated)

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing` |
| **Method** | `GET` |
| **Authentication** | Not Required |
| **Purpose** | Retrieve paginated list of all listings with basic sorting |

#### Request Specification

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Accept` | `application/json` | Yes |

**Query Parameters:**

| Parameter | Type | Required | Default | Validation Rules |
|-----------|------|----------|---------|------------------|
| `sort` | string | No | `-created_at` | Valid sort field with optional `-` prefix for descending |
| `limit` | integer | No | `20` | Min: 1, Max: 100 |
| `page` | integer | No | `1` | Min: 1 |

**Valid Sort Fields:**
- `created_at` / `-created_at`
- `updated_at` / `-updated_at`
- `company_name` / `-company_name`
- `city` / `-city`
- `state` / `-state`
- `verified` / `-verified`

#### Response Specification

**HTTP Status:** `200 OK`

**Response Body:**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 5,
      "company_name": "ABC Plumbing",
      "directory_type": "business",
      "business_type": "Home Services",
      "category": "Plumbing",
      "description": "Professional plumbing services...",
      "country": "USA",
      "state": "CA",
      "city": "Los Angeles",
      "address": "123 Main St",
      "phone": "(555) 123-4567",
      "email": "info@abcplumbing.com",
      "website": "https://abcplumbing.com",
      "logo_url": "https://example.com/logo.jpg",
      "hours": "Mon-Fri 8AM-6PM",
      "service_area": "regional",
      "service_radius": "50 miles",
      "service_notes": "Emergency services available 24/7",
      "pricing_info": "Free estimates",
      "verified": true,
      "is_service_provider": true,
      "ein": null,
      "certified_provider": false,
      "images": [...],
      "videos": [...],
      "services": [...],
      "team_members": [...],
      "social_media": {...},
      "service_counties": [...],
      "service_cities": [...],
      "locations": [...],
      "business_details": [...],
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 150,
    "last_page": 8,
    "from": 1,
    "to": 20
  }
}
```

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `422` | Invalid query parameters | Validation error response |
| `500` | Server error | `{"success": false, "message": "Server error"}` |

---

### 3.2 Filter Listings (Advanced Search)

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing/filter` |
| **Method** | `POST` |
| **Authentication** | Not Required |
| **Purpose** | Advanced filtering with multiple criteria and full-text search |

#### Request Specification

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Content-Type` | `application/json` | Yes |
| `Accept` | `application/json` | Yes |

**Request Body:**

| Field | Type | Required | Default | Validation Rules |
|-------|------|----------|---------|------------------|
| `query` | object | No | `{}` | Object containing filter criteria |
| `query.directory_type` | string | No | - | Enum: `business`, `ai`, `help` |
| `query.category` | string | No | - | Max: 255 characters |
| `query.business_type` | string | No | - | Max: 255 characters |
| `query.state` | string | No | - | Max: 255 characters |
| `query.city` | string | No | - | Max: 255 characters |
| `query.verified` | boolean | No | - | `true` or `false` |
| `query.is_service_provider` | boolean | No | - | `true` or `false` |
| `query.created_by` | integer | No | - | Valid user ID |
| `query.search` | string | No | - | Max: 255 characters |
| `sort` | string | No | `-created_at` | Valid sort field |
| `limit` | integer | No | `20` | Min: 1, Max: 100 |
| `page` | integer | No | `1` | Min: 1 |

**Search Behavior:**

The `query.search` field performs a **case-insensitive partial match** across:
- `company_name`
- `description`
- `category`
- `business_type`

**Example Request Body:**

```json
{
  "query": {
    "directory_type": "business",
    "category": "Plumbing",
    "state": "CA",
    "verified": true,
    "search": "emergency repair"
  },
  "sort": "-verified",
  "limit": 20,
  "page": 1
}
```

#### Response Specification

**HTTP Status:** `200 OK`

Same structure as List Listings response with filtered results.

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `422` | Invalid filter values | Validation error response |
| `500` | Server error | `{"success": false, "message": "Server error"}` |

---

### 3.3 Get Single Listing

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing/{id}` |
| **Method** | `GET` |
| **Authentication** | Not Required |
| **Purpose** | Retrieve complete listing details with all relationships |

#### Request Specification

**Path Parameters:**

| Parameter | Type | Required | Validation Rules |
|-----------|------|----------|------------------|
| `id` | integer | Yes | Must exist in `listings` table |

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Accept` | `application/json` | Yes |

#### Response Specification

**HTTP Status:** `200 OK`

**Response Body:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 5,
    "company_name": "ABC Plumbing",
    "directory_type": "business",
    "business_type": "Home Services",
    "category": "Plumbing",
    "description": "Professional plumbing services with over 20 years of experience...",
    "country": "USA",
    "state": "CA",
    "city": "Los Angeles",
    "address": "123 Main St, Suite 100",
    "phone": "(555) 123-4567",
    "email": "info@abcplumbing.com",
    "website": "https://abcplumbing.com",
    "logo_url": "https://example.com/logo.jpg",
    "hours": "Mon-Fri 8AM-6PM, Sat 9AM-3PM",
    "service_area": "regional",
    "service_radius": "50 miles",
    "service_notes": "Emergency services available 24/7",
    "pricing_info": "Free estimates, financing available",
    "verified": true,
    "is_service_provider": true,
    "ein": null,
    "certified_provider": false,
    "images": [
      {
        "id": 1,
        "image_url": "https://example.com/image1.jpg",
        "caption": "Our team at work",
        "sort_order": 0,
        "is_primary": true
      },
      {
        "id": 2,
        "image_url": "https://example.com/image2.jpg",
        "caption": "Recent project",
        "sort_order": 1,
        "is_primary": false
      }
    ],
    "videos": [
      {
        "id": 1,
        "video_url": "https://youtube.com/watch?v=abc123",
        "title": "Company Introduction",
        "duration": "2:30",
        "sort_order": 0
      }
    ],
    "services": [
      {
        "id": 1,
        "name": "Drain Cleaning",
        "description": "Professional drain cleaning using hydro-jetting",
        "price": 150.00
      },
      {
        "id": 2,
        "name": "Leak Repair",
        "description": "Fast leak detection and repair",
        "price": 200.00
      }
    ],
    "team_members": [
      {
        "id": 1,
        "name": "John Smith",
        "role": "Owner & Lead Plumber",
        "bio": "20+ years experience in residential and commercial plumbing",
        "image_url": "https://example.com/john.jpg",
        "sort_order": 0
      }
    ],
    "social_media": {
      "facebook": "https://facebook.com/abcplumbing",
      "instagram": "https://instagram.com/abcplumbing",
      "twitter": null,
      "linkedin": "https://linkedin.com/company/abcplumbing",
      "youtube": "https://youtube.com/abcplumbing",
      "tiktok": null,
      "pinterest": null,
      "yelp": "https://yelp.com/biz/abc-plumbing"
    },
    "service_counties": [
      {
        "id": 1,
        "county": "Los Angeles",
        "state": "CA"
      },
      {
        "id": 2,
        "county": "Orange",
        "state": "CA"
      }
    ],
    "service_cities": [
      {
        "id": 1,
        "city": "Los Angeles",
        "state": "CA"
      },
      {
        "id": 2,
        "city": "Santa Monica",
        "state": "CA"
      }
    ],
    "locations": [
      {
        "id": 1,
        "location_name": "Main Office",
        "address": "123 Main St, Suite 100",
        "city": "Los Angeles",
        "state": "CA",
        "country": "USA",
        "phone": "(555) 123-4567"
      }
    ],
    "business_details": [
      {
        "id": 1,
        "detail_type": "license",
        "detail_value": "CA-PLB-123456"
      },
      {
        "id": 2,
        "detail_type": "insurance",
        "detail_value": "Fully insured up to $1M"
      }
    ],
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  }
}
```

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `404` | Listing not found | `{"success": false, "message": "Listing not found"}` |
| `500` | Server error | `{"success": false, "message": "Server error"}` |

---

### 3.4 Create Listing

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing` |
| **Method** | `POST` |
| **Authentication** | Required |
| **Purpose** | Create new listing with optional nested data |

#### Request Specification

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Content-Type` | `application/json` | Yes |
| `Accept` | `application/json` | Yes |
| `Authorization` | `Bearer {token}` | Yes |

**Request Body - Main Fields:**

| Field | Type | Required | Default | Validation Rules |
|-------|------|----------|---------|------------------|
| `company_name` | string | **Yes** | - | Max: 255 characters |
| `directory_type` | string | **Yes** | - | Enum: `business`, `ai`, `help` |
| `category` | string | **Yes** | - | Max: 255 characters |
| `business_type` | string | No | `null` | Max: 255 characters |
| `description` | string | No | `null` | Max: 10000 characters |
| `country` | string | No | `USA` | Max: 255 characters |
| `state` | string | No | `null` | Max: 255 characters |
| `city` | string | No | `null` | Max: 255 characters |
| `address` | string | No | `null` | Max: 500 characters |
| `phone` | string | No | `null` | Max: 50 characters |
| `email` | string | No | `null` | Valid email format, Max: 255 characters |
| `website` | string | No | `null` | Valid URL format, Max: 500 characters |
| `logo_url` | string | No | `null` | Valid URL format, Max: 500 characters |
| `hours` | string | No | `null` | Max: 500 characters |
| `service_area` | string | No | `local` | Enum: `local`, `regional`, `national` |
| `service_radius` | string | No | `null` | Max: 100 characters |
| `service_notes` | string | No | `null` | Max: 1000 characters |
| `pricing_info` | string | No | `null` | Max: 1000 characters |
| `is_service_provider` | boolean | No | `false` | `true` or `false` |
| `ein` | string | No | `null` | Max: 50 characters |

**Request Body - Nested: images (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `image_url` | string | **Yes** | Valid URL, Max: 500 characters |
| `caption` | string | No | Max: 255 characters |
| `is_primary` | boolean | No | Default: `false` |

**Constraint:** Maximum 10 images per listing.

**Request Body - Nested: videos (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `video_url` | string | **Yes** | Valid URL, Max: 500 characters |
| `title` | string | No | Max: 255 characters |
| `duration` | string | No | Max: 20 characters |

**Constraint:** Maximum 5 videos per listing.

**Request Body - Nested: services (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `name` | string | **Yes** | Max: 255 characters |
| `description` | string | No | Max: 1000 characters |
| `price` | numeric | No | Min: 0, Max: 999999.99 |

**Request Body - Nested: team_members (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `name` | string | **Yes** | Max: 255 characters |
| `role` | string | No | Max: 255 characters |
| `bio` | string | No | Max: 1000 characters |
| `image_url` | string | No | Valid URL, Max: 500 characters |

**Request Body - Nested: social_media (object)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `facebook` | string | No | Valid URL, Max: 500 characters |
| `instagram` | string | No | Valid URL, Max: 500 characters |
| `twitter` | string | No | Valid URL, Max: 500 characters |
| `linkedin` | string | No | Valid URL, Max: 500 characters |
| `youtube` | string | No | Valid URL, Max: 500 characters |
| `tiktok` | string | No | Valid URL, Max: 500 characters |
| `pinterest` | string | No | Valid URL, Max: 500 characters |
| `yelp` | string | No | Valid URL, Max: 500 characters |

**Request Body - Nested: service_counties (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `county` | string | **Yes** | Max: 255 characters |
| `state` | string | **Yes** | Max: 255 characters |

**Request Body - Nested: service_cities (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `city` | string | **Yes** | Max: 255 characters |
| `state` | string | **Yes** | Max: 255 characters |

**Request Body - Nested: locations (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `location_name` | string | **Yes** | Max: 255 characters |
| `address` | string | No | Max: 500 characters |
| `city` | string | No | Max: 255 characters |
| `state` | string | No | Max: 255 characters |
| `country` | string | No | Max: 255 characters |
| `phone` | string | No | Max: 50 characters |

**Request Body - Nested: business_details (array)**

| Field | Type | Required | Validation Rules |
|-------|------|----------|------------------|
| `detail_type` | string | **Yes** | Max: 255 characters |
| `detail_value` | string | **Yes** | Max: 1000 characters |

**Complete Example Request:**

```json
{
  "company_name": "ABC Plumbing",
  "directory_type": "business",
  "category": "Plumbing",
  "business_type": "Home Services",
  "description": "Professional plumbing services with over 20 years of experience serving Los Angeles and surrounding areas.",
  "state": "CA",
  "city": "Los Angeles",
  "address": "123 Main St, Suite 100",
  "phone": "(555) 123-4567",
  "email": "info@abcplumbing.com",
  "website": "https://abcplumbing.com",
  "logo_url": "https://example.com/logo.jpg",
  "hours": "Mon-Fri 8AM-6PM, Sat 9AM-3PM",
  "service_area": "regional",
  "service_radius": "50 miles",
  "service_notes": "Emergency services available 24/7",
  "pricing_info": "Free estimates, financing available",
  "is_service_provider": true,
  "images": [
    {
      "image_url": "https://example.com/team.jpg",
      "caption": "Our experienced team",
      "is_primary": true
    },
    {
      "image_url": "https://example.com/project.jpg",
      "caption": "Recent bathroom renovation"
    }
  ],
  "videos": [
    {
      "video_url": "https://youtube.com/watch?v=abc123",
      "title": "Company Introduction",
      "duration": "2:30"
    }
  ],
  "services": [
    {
      "name": "Drain Cleaning",
      "description": "Professional drain cleaning using hydro-jetting technology",
      "price": 150.00
    },
    {
      "name": "Leak Repair",
      "description": "Fast leak detection and repair",
      "price": 200.00
    }
  ],
  "team_members": [
    {
      "name": "John Smith",
      "role": "Owner & Lead Plumber",
      "bio": "20+ years experience in residential and commercial plumbing",
      "image_url": "https://example.com/john.jpg"
    }
  ],
  "social_media": {
    "facebook": "https://facebook.com/abcplumbing",
    "instagram": "https://instagram.com/abcplumbing",
    "linkedin": "https://linkedin.com/company/abcplumbing",
    "yelp": "https://yelp.com/biz/abc-plumbing"
  },
  "service_counties": [
    { "county": "Los Angeles", "state": "CA" },
    { "county": "Orange", "state": "CA" }
  ],
  "service_cities": [
    { "city": "Los Angeles", "state": "CA" },
    { "city": "Santa Monica", "state": "CA" },
    { "city": "Beverly Hills", "state": "CA" }
  ],
  "locations": [
    {
      "location_name": "Main Office",
      "address": "123 Main St, Suite 100",
      "city": "Los Angeles",
      "state": "CA",
      "country": "USA",
      "phone": "(555) 123-4567"
    }
  ],
  "business_details": [
    { "detail_type": "license", "detail_value": "CA-PLB-123456" },
    { "detail_type": "insurance", "detail_value": "Fully insured up to $1M" },
    { "detail_type": "year_established", "detail_value": "2005" }
  ]
}
```

#### Response Specification

**HTTP Status:** `201 Created`

**Response Body:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 5,
    "company_name": "ABC Plumbing",
    ... // Complete listing object with all relationships
  },
  "message": "Listing created successfully"
}
```

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `401` | Not authenticated | `{"success": false, "message": "Unauthenticated"}` |
| `422` | Validation failed | Validation error response with field-specific errors |
| `500` | Server error / Transaction failed | `{"success": false, "message": "Server error"}` |

---

### 3.5 Update Listing

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing/{id}` |
| **Method** | `PUT` |
| **Authentication** | Required |
| **Authorization** | Listing owner OR Admin |
| **Purpose** | Update existing listing with partial or full data |

#### Request Specification

**Path Parameters:**

| Parameter | Type | Required | Validation Rules |
|-----------|------|----------|------------------|
| `id` | integer | Yes | Must exist in `listings` table |

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Content-Type` | `application/json` | Yes |
| `Accept` | `application/json` | Yes |
| `Authorization` | `Bearer {token}` | Yes |

**Request Body:**

Same fields as Create Listing, but **all fields are optional**.

**Partial Update Behavior:**
- Only provided fields are updated
- Omitted fields retain their current values
- Null values explicitly set fields to null

**Nested Array Update Behavior:**

> ⚠️ **Important:** When updating nested arrays (images, services, etc.), the **entire array is replaced**. To keep existing items, include them in the request.

**Example - Partial Update:**

```json
{
  "description": "Updated company description",
  "phone": "(555) 999-8888",
  "services": [
    {
      "name": "Drain Cleaning",
      "description": "Updated description",
      "price": 175.00
    },
    {
      "name": "New Service",
      "description": "Newly added service",
      "price": 250.00
    }
  ]
}
```

#### Response Specification

**HTTP Status:** `200 OK`

**Response Body:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    ... // Complete updated listing object
  },
  "message": "Listing updated successfully"
}
```

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `401` | Not authenticated | `{"success": false, "message": "Unauthenticated"}` |
| `403` | Not authorized (not owner or admin) | `{"success": false, "message": "This action is unauthorized"}` |
| `404` | Listing not found | `{"success": false, "message": "Listing not found"}` |
| `422` | Validation failed | Validation error response |
| `500` | Server error | `{"success": false, "message": "Server error"}` |

---

### 3.6 Delete Listing

#### Endpoint Summary

| Property | Value |
|----------|-------|
| **Path** | `/api/entities/listing/{id}` |
| **Method** | `DELETE` |
| **Authentication** | Required |
| **Authorization** | Listing owner OR Admin |
| **Purpose** | Permanently delete listing and all related data |

#### Request Specification

**Path Parameters:**

| Parameter | Type | Required | Validation Rules |
|-----------|------|----------|------------------|
| `id` | integer | Yes | Must exist in `listings` table |

**Headers:**
| Header | Value | Required |
|--------|-------|----------|
| `Accept` | `application/json` | Yes |
| `Authorization` | `Bearer {token}` | Yes |

#### Response Specification

**HTTP Status:** `200 OK`

**Response Body:**

```json
{
  "success": true,
  "message": "Listing deleted successfully"
}
```

#### Cascade Deletion Behavior

When a listing is deleted, the following related records are **automatically deleted**:

| Related Entity | Deletion |
|----------------|----------|
| `listing_images` | Cascade delete |
| `listing_videos` | Cascade delete |
| `listing_services` | Cascade delete |
| `listing_team_members` | Cascade delete |
| `listing_social_media` | Cascade delete |
| `listing_service_counties` | Cascade delete |
| `listing_service_cities` | Cascade delete |
| `listing_locations` | Cascade delete |
| `listing_business_details` | Cascade delete |

#### Error Responses

| Status | Condition | Response |
|--------|-----------|----------|
| `401` | Not authenticated | `{"success": false, "message": "Unauthenticated"}` |
| `403` | Not authorized | `{"success": false, "message": "This action is unauthorized"}` |
| `404` | Listing not found | `{"success": false, "message": "Listing not found"}` |
| `500` | Server error | `{"success": false, "message": "Server error"}` |

---

## 4. Listing APIs (Detailed Knowledge)

### Filtering Capabilities

The filter endpoint supports the following criteria:

| Filter | Field | Behavior |
|--------|-------|----------|
| Directory Type | `directory_type` | Exact match |
| Category | `category` | Exact match (case-sensitive) |
| Business Type | `business_type` | Exact match (case-sensitive) |
| State | `state` | Exact match |
| City | `city` | Exact match |
| Verified | `verified` | Boolean match |
| Service Provider | `is_service_provider` | Boolean match |
| Created By | `created_by` | Exact match on `user_id` |
| Search | `search` | Partial match (LIKE) on multiple fields |

### Sorting Rules

| Sort Value | Behavior |
|------------|----------|
| `field_name` | Ascending order |
| `-field_name` | Descending order (prefix with `-`) |

**Sortable Fields:**
- `created_at`
- `updated_at`
- `company_name`
- `city`
- `state`
- `verified`

**Default Sort:** `-created_at` (newest first)

### Pagination Behavior

| Parameter | Default | Minimum | Maximum |
|-----------|---------|---------|---------|
| `page` | 1 | 1 | No limit |
| `limit` | 20 | 1 | 100 |

### Edge Cases

| Scenario | Behavior |
|----------|----------|
| Empty results | Returns empty `data` array with `total: 0` |
| Page exceeds total | Returns empty `data` array |
| Invalid sort field | Defaults to `-created_at` |
| Limit > 100 | Capped at 100 |
| Limit < 1 | Defaults to 20 |

---

## 5. Detail APIs

### Single Record Fetching

- Records are fetched by **integer ID** only
- No slug-based retrieval supported
- All relationships are **eager loaded** in single query

### Identifier Usage

| Field | Type | Format |
|-------|------|--------|
| `id` | integer | Auto-increment primary key |

### Handling Missing Records

| Scenario | HTTP Status | Response |
|----------|-------------|----------|
| ID does not exist | 404 | `{"success": false, "message": "Listing not found"}` |
| ID is invalid format | 404 | `{"success": false, "message": "Listing not found"}` |

### Related Entity References

All related entities include their own `id` for reference:

```json
{
  "images": [
    { "id": 1, "image_url": "..." },
    { "id": 2, "image_url": "..." }
  ],
  "services": [
    { "id": 1, "name": "..." }
  ]
}
```

---

## 6. Create & Update APIs

### Payload Expectations

#### Create (POST)
- **Required fields must be present**
- Nested arrays can be empty or omitted
- Transaction wraps entire operation

#### Update (PUT)
- **All fields are optional**
- Only provided fields are updated
- Nested arrays **replace entirely** (not merge)

### Required vs Optional Fields

| Operation | Required Fields |
|-----------|-----------------|
| Create | `company_name`, `directory_type`, `category` |
| Update | None (all optional) |

### Partial vs Full Updates

The Update endpoint supports **partial updates**:

```json
// Only updates description
{ "description": "New description" }

// Updates description AND replaces all services
{
  "description": "New description",
  "services": [...]
}
```

### Validation Failures and Rollback

- All create/update operations are **transactional**
- If any validation fails, **no changes are saved**
- If database operation fails, **entire transaction rolls back**
- Nested data validation happens **before** any database writes

**Validation Order:**
1. Main listing fields validated
2. Nested array fields validated
3. If all pass → Database transaction begins
4. If any step fails → Transaction rolls back

---

## 7. Delete / State-Change APIs

### Soft Delete vs Hard Delete

| Behavior | Type |
|----------|------|
| **Current Implementation** | Hard Delete |

- Deleted listings are **permanently removed**
- All related child records are **cascade deleted**
- No recovery possible after deletion

### Status Transitions

Currently, listings do not have a status workflow. The `verified` field is:
- **Read-only for regular users**
- **Managed by admin only**

### Constraints and Failure Cases

| Constraint | Failure Response |
|------------|------------------|
| User not authenticated | 401 Unauthorized |
| User not owner/admin | 403 Forbidden |
| Listing not found | 404 Not Found |

---

## 8. Data Integrity & Frontend Responsibilities

### Fields Frontend Must Never Compute

| Field | Reason |
|-------|--------|
| `id` | Auto-generated by database |
| `user_id` | Set by backend from authenticated user |
| `verified` | Admin-controlled field |
| `certified_provider` | Admin-controlled field |
| `created_at` | Auto-generated timestamp |
| `updated_at` | Auto-generated timestamp |

### Backend-Controlled Fields

| Field | Control |
|-------|---------|
| `id` | Auto-increment primary key |
| `user_id` | Set from authenticated user token |
| `verified` | Default `false`, admin-only update |
| `certified_provider` | Default `false`, admin-only update |
| `created_at` | Set on creation |
| `updated_at` | Set on every update |

### Read-Only Fields (Cannot Update via API)

| Field | Behavior |
|-------|----------|
| `id` | Immutable after creation |
| `user_id` | Immutable after creation |
| `created_at` | Immutable after creation |

### Derived Fields Treatment

| Field | Treatment |
|-------|-----------|
| Relationship counts | Not stored, compute on frontend if needed |
| Full address | Concatenate `address`, `city`, `state`, `country` on frontend |

### Frontend Validation Recommendations

**Before Submit:**
1. Validate required fields are non-empty
2. Validate email format
3. Validate URL formats
4. Validate enum values match expected options
5. Validate array lengths (images ≤ 10, videos ≤ 5)

**On Response:**
1. Check `success` field first
2. Handle `errors` object for field-specific messages
3. Display appropriate error states

---

## Appendix A: Field Reference

### Listing Main Fields

| Field | Type | Max Length | Nullable | Default |
|-------|------|------------|----------|---------|
| `id` | integer | - | No | Auto |
| `user_id` | integer | - | No | Auth user |
| `company_name` | string | 255 | No | - |
| `directory_type` | enum | - | No | - |
| `business_type` | string | 255 | Yes | null |
| `category` | string | 255 | No | - |
| `description` | text | 10000 | Yes | null |
| `country` | string | 255 | Yes | 'USA' |
| `state` | string | 255 | Yes | null |
| `city` | string | 255 | Yes | null |
| `address` | string | 500 | Yes | null |
| `phone` | string | 50 | Yes | null |
| `email` | string | 255 | Yes | null |
| `website` | string | 500 | Yes | null |
| `logo_url` | string | 500 | Yes | null |
| `hours` | string | 500 | Yes | null |
| `service_area` | enum | - | Yes | 'local' |
| `service_radius` | string | 100 | Yes | null |
| `service_notes` | string | 1000 | Yes | null |
| `pricing_info` | string | 1000 | Yes | null |
| `verified` | boolean | - | No | false |
| `is_service_provider` | boolean | - | No | false |
| `ein` | string | 50 | Yes | null |
| `certified_provider` | boolean | - | No | false |
| `created_at` | datetime | - | No | Auto |
| `updated_at` | datetime | - | No | Auto |

### Enum Values

**directory_type:**
- `business`
- `ai`
- `help`

**service_area:**
- `local`
- `regional`
- `national`

---

## Appendix B: HTTP Status Code Reference

| Status | Meaning | When Used |
|--------|---------|-----------|
| `200` | OK | Successful GET, PUT, DELETE |
| `201` | Created | Successful POST (create) |
| `401` | Unauthorized | Missing or invalid auth token |
| `403` | Forbidden | Valid auth but insufficient permissions |
| `404` | Not Found | Resource does not exist |
| `422` | Unprocessable Entity | Validation failed |
| `500` | Internal Server Error | Server-side error |

---

## Appendix C: Complete Nested Object Structures

### Image Object

```json
{
  "id": 1,
  "image_url": "https://example.com/image.jpg",
  "caption": "Image description",
  "sort_order": 0,
  "is_primary": true
}
```

### Video Object

```json
{
  "id": 1,
  "video_url": "https://youtube.com/watch?v=abc",
  "title": "Video title",
  "duration": "2:30",
  "sort_order": 0
}
```

### Service Object

```json
{
  "id": 1,
  "name": "Service Name",
  "description": "Service description",
  "price": 150.00
}
```

### Team Member Object

```json
{
  "id": 1,
  "name": "John Smith",
  "role": "Owner",
  "bio": "Biography text",
  "image_url": "https://example.com/photo.jpg",
  "sort_order": 0
}
```

### Social Media Object

```json
{
  "facebook": "https://facebook.com/page",
  "instagram": "https://instagram.com/page",
  "twitter": "https://twitter.com/page",
  "linkedin": "https://linkedin.com/company/page",
  "youtube": "https://youtube.com/channel",
  "tiktok": "https://tiktok.com/@page",
  "pinterest": "https://pinterest.com/page",
  "yelp": "https://yelp.com/biz/page"
}
```

### Service County Object

```json
{
  "id": 1,
  "county": "Los Angeles",
  "state": "CA"
}
```

### Service City Object

```json
{
  "id": 1,
  "city": "Los Angeles",
  "state": "CA"
}
```

### Location Object

```json
{
  "id": 1,
  "location_name": "Main Office",
  "address": "123 Main St",
  "city": "Los Angeles",
  "state": "CA",
  "country": "USA",
  "phone": "(555) 123-4567"
}
```

### Business Detail Object

```json
{
  "id": 1,
  "detail_type": "license",
  "detail_value": "CA-123456"
}
```

---

**End of API Specification**
