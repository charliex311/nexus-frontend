# Backend Integration Analysis - Go Local Application

**Generated:** January 9, 2026  
**Status:** Ready for Implementation  
**Backend:** Laravel + MySQL  
**Frontend:** React + Vite  

---

## 📋 Executive Summary

This document provides a comprehensive analysis of the backend API integration for the Go Local application. The app is currently using mock data stored in `localStorage` and needs to be connected to a Laravel backend API.

### Key Findings

- **Total API Endpoints Required:** ~88 endpoints
- **Entity Collections:** 16 entities
- **Pages to Migrate:** 60+ pages
- **Current Status:** Infrastructure is ready, needs implementation
- **Implementation Time:** 8-10 weeks

---

## 🎯 Current State Analysis

### ✅ What's Already Setup

1. **API Client Infrastructure**
   - ✅ Axios-based API client with interceptors ([src/utils/api.js](src/utils/api.js))
   - ✅ Authentication token management
   - ✅ Error handling and response interceptors
   - ✅ Request/response logging

2. **Authentication System**
   - ✅ Auth service implementation ([src/services/auth.js](src/services/auth.js))
   - ✅ Auth context with React hooks ([src/contexts/AuthContext.jsx](src/contexts/AuthContext.jsx))
   - ✅ Token storage and refresh mechanism
   - ✅ Protected route handling

3. **Integration Services**
   - ✅ File upload service ([src/services/integrations.js](src/services/integrations.js))
   - ✅ Email service integration
   - ✅ Public/private file handling
   - ✅ Signed URL generation

4. **Entity Exports**
   - ✅ Entity definitions ([src/api/entities.js](src/api/entities.js))
   - ✅ Base44 SDK client ([src/api/base44Client.js](src/api/base44Client.js))
   - ✅ Integration wrappers ([src/api/integrations.js](src/api/integrations.js))

5. **Configuration**
   - ✅ Environment variables setup
   - ✅ API constants defined ([src/constants/index.js](src/constants/index.js))
   - ✅ CORS-ready configuration

### ❌ What Needs Implementation

1. **Backend API Development**
   - ❌ Laravel backend setup (see [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md))
   - ❌ Database migrations for all 16 entities
   - ❌ API controllers and routes
   - ❌ Authentication middleware
   - ❌ File storage configuration

2. **Frontend Migration**
   - ❌ Replace `localBase44.jsx` mock data with real API calls
   - ❌ Update 60+ pages to use real backend
   - ❌ Implement proper error handling in components
   - ❌ Add loading states and optimistic updates

3. **Payment Integration**
   - ❌ Stripe integration setup
   - ❌ Payment processing endpoints
   - ❌ Webhook handlers
   - ❌ Refund logic

---

## 📚 API Documentation Structure

### Core Documentation Files

| File | Purpose | Status |
|------|---------|--------|
| [API_REQUIREMENTS.md](API_REQUIREMENTS.md) | Complete endpoint specifications (1122 lines) | ✅ Complete |
| [API_SUMMARY.md](API_SUMMARY.md) | High-level overview (397 lines) | ✅ Complete |
| [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md) | Backend setup guide (756 lines) | ✅ Complete |
| [api-documentation/auth.md](api-documentation/auth.md) | Authentication API specs (729 lines) | ✅ Complete |
| [api-documentation/API_INTEGRATION_3.md](api-documentation/API_INTEGRATION_3.md) | Integration APIs (668 lines) | ✅ Complete |
| [api-documentation/FRONTEND_INTEGRATION.md](api-documentation/FRONTEND_INTEGRATION.md) | Frontend code examples (958 lines) | ✅ Complete |

---

## 🔐 Authentication Flow

### Endpoints Overview

| Endpoint | Method | Purpose | Status |
|----------|--------|---------|--------|
| `/api/auth/register` | POST | Create new user account | 📝 Documented |
| `/api/auth/login` | POST | Authenticate user | 📝 Documented |
| `/api/auth/logout` | POST | Invalidate current token | 📝 Documented |
| `/api/auth/logout-all` | POST | Invalidate all user tokens | 📝 Documented |
| `/api/auth/me` | GET | Get current user profile | 📝 Documented |
| `/api/auth/me` | PUT | Update user profile | 📝 Documented |
| `/api/auth/profile-picture` | POST | Upload profile picture | 📝 Documented |
| `/api/auth/profile-picture` | DELETE | Delete profile picture | 📝 Documented |
| `/api/auth/forgot-password` | POST | Send password reset email | 📝 Documented |
| `/api/auth/reset-password` | POST | Reset password with token | 📝 Documented |
| `/api/auth/is-authenticated` | GET | Check auth status | 📝 Documented |

### Token Management

**Technology:** Laravel Sanctum  
**Token Type:** Bearer Token  
**Storage:** localStorage (`auth_token`)  
**Expiration:** Configurable in Laravel (default: no expiration)

**Implementation Details:**
```javascript
// Token is automatically attached to requests via axios interceptor
// See: src/utils/api.js lines 19-31

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### User Data Caching

**Strategy:** Store user data in localStorage + React Context  
**Cache Key:** `user_data`  
**Update Mechanism:** Custom events (`user-updated`)  
**Invalidation:** On logout or 401 errors

---

## 📦 Entity API Structure

### Standard CRUD Operations

All 16 entities follow this pattern:

| Operation | Method | Endpoint | Description |
|-----------|--------|----------|-------------|
| List | GET | `/api/entities/{entity}` | Get all records (with pagination) |
| Filter | POST | `/api/entities/{entity}/filter` | Filter records by criteria |
| Get One | GET | `/api/entities/{entity}/{id}` | Get single record by ID |
| Create | POST | `/api/entities/{entity}` | Create new record |
| Update | PUT | `/api/entities/{entity}/{id}` | Update existing record |
| Delete | DELETE | `/api/entities/{entity}/{id}` | Delete record |

### Entity List (Priority Order)

#### 🔴 Critical Priority

1. **Listing** (Main Business Directory)
   - Schema: [entities/Lsting.json](entities/Lsting.json) (224 lines)
   - Used in: 40+ pages
   - Key Fields: `company_name`, `directory_type`, `category`, `state`, `city`
   - Special Features: Multi-step form, media gallery, hours, pricing, team

2. **BlogPost** (Content Marketing)
   - Schema: [entities/BlogPost.json](entities/BlogPost.json)
   - Used in: 10+ pages
   - Key Fields: `title`, `content`, `author_company`, `published`
   - Special Features: Rich text editor, categories, featured images

3. **Lead** (Service Requests)
   - Schema: [entities/Lead.json](entities/Lead.json) (134 lines)
   - Used in: 8 pages
   - Key Fields: `customer_email`, `listing_id`, `status`, `project_description`
   - Special Features: Provider selection, payment processing, status workflow

#### 🟠 High Priority

4. **Message** (Contact Forms)
   - Schema: [entities/Message.json](entities/Message.json)
   - Used in: 5 pages
   - Key Fields: `listing_id`, `sender_email`, `message`, `read`

5. **Review** (Business Reviews)
   - Schema: [entities/Review.json](entities/Review.json)
   - Used in: 3 pages
   - Key Fields: `listing_id`, `rating`, `review_text`, `reviewer_name`

6. **Favorite** (Saved Businesses)
   - Schema: [entities/Favourite.json](entities/Favourite.json)
   - Used in: 5 pages
   - Key Fields: `created_by`, `listing_id`, `company_name`

#### 🟡 Medium Priority

7. **Job** (Job Postings)
   - Schema: [entities/Job.json](entities/Job.json)
   - Used in: 6 pages
   - Key Fields: `listing_id`, `job_title`, `job_type`, `active`

8. **Coupon** (Deals & Offers)
   - Schema: [entities/Coupon.json](entities/Coupon.json)
   - Used in: 4 pages
   - Key Fields: `listing_id`, `code`, `discount`, `expires_date`

9. **UserProject** (Customer Projects)
   - Schema: [entities/UserProject.json](entities/UserProject.json) (110 lines)
   - Used in: 7 pages
   - Key Fields: `customer_email`, `project_type`, `posted_to_local`

10. **ProjectBid** (Contractor Bids)
    - Schema: [entities/ProjectBid.json](entities/ProjectBid.json)
    - Used in: 3 pages
    - Key Fields: `user_project_id`, `provider_email`, `bid_amount`

#### 🟢 Low Priority

11. **Transaction** (Payment Records)
    - Schema: [entities/Treansaction.json](entities/Treansaction.json) (117 lines)
    - Used in: 4 pages
    - Key Fields: `listing_id`, `customer_email`, `amount`, `status`

12. **Customer** (CRM System)
    - Schema: [entities/Customer.json](entities/Customer.json)
    - Used in: 2 pages
    - Key Fields: `listing_id`, `customer_name`, `customer_email`

13. **Project** (Templates)
    - Schema: [entities/Project.json](entities/Project.json)
    - Used in: 3 pages
    - Key Fields: `name`, `category`, `template_data`

14. **Franchise** (Franchising)
    - Schema: [entities/Franchise.json](entities/Franchise.json)
    - Used in: 3 pages
    - Key Fields: `listing_id`, `investment_required`, `active`

15. **ServiceCard** (Real-time Jobs)
    - Schema: [entities/ServiceCard.json](entities/ServiceCard.json)
    - Used in: 1 page
    - Key Fields: `job_title`, `location`, `posted_by`

---

## 🔌 Integration APIs

### File Upload System

#### Public File Upload
**Endpoint:** `POST /api/integrations/core/upload-file`  
**Authentication:** Not required  
**Use Cases:** Logos, listing images, blog images, team photos

**Supported File Types:**
- **Images:** PNG, JPG, JPEG, GIF, WebP, SVG (max 5MB)
- **Videos:** MP4, MOV, AVI, WebM (max 50MB)
- **Documents:** PDF, DOC, DOCX, XLS, XLSX (max 10MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "file_url": "http://localhost:8000/storage/uploads/images/2025/12/24/abc123.jpg",
    "file_name": "2025/12/24/abc123.jpg",
    "file_size": 245678,
    "file_type": "image",
    "mime_type": "image/jpeg"
  }
}
```

**Used in Pages:**
- ManageMedia (listing images/videos)
- ManageBlog (blog images)
- ManageCoupons (coupon images)
- ManageTeam (employee photos)
- CreateBlogPost, EditBlogPost
- And 10+ other pages

#### Private File Upload
**Endpoint:** `POST /api/integrations/core/upload-private-file`  
**Authentication:** Required  
**Use Cases:** Business documents, customer files, confidential data

**Response:**
```json
{
  "success": true,
  "data": {
    "file_id": "550e8400-e29b-41d4-a716-446655440000",
    "file_name": "document.pdf",
    "file_size": 1245678,
    "file_type": "document"
  }
}
```

**Access Control:** Files can only be accessed via signed URLs

#### Signed URL Generation
**Endpoint:** `POST /api/integrations/core/create-file-signed-url`  
**Authentication:** Required

**Request:**
```json
{
  "file_id": "550e8400-e29b-41d4-a716-446655440000",
  "expires_in": 3600
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "signed_url": "http://localhost:8000/api/private-file/download/...",
    "expires_in": 3600,
    "file_name": "document.pdf"
  }
}
```

### Email System

#### Send Email
**Endpoint:** `POST /api/integrations/core/send-email`  
**Authentication:** Required

**Request:**
```json
{
  "to": ["user@example.com"],
  "subject": "Welcome to Go Local",
  "body": "<p>Email content here</p>",
  "from_name": "Go Local",
  "reply_to": "support@golocal.com"
}
```

**Used in Pages:**
- ContactUs (contact form emails)
- Lead notifications
- Review notifications

#### Send Templated Email
**Endpoint:** `POST /api/integrations/core/send-templated-email`  
**Authentication:** Required

**Request:**
```json
{
  "template": "lead_notification",
  "to": ["business@example.com"],
  "data": {
    "customer_name": "John Doe",
    "service_type": "Plumbing",
    "project_description": "Fix kitchen sink"
  }
}
```

---

## 💳 Payment Integration

### Payment Flow Overview

**Payment Processor:** Stripe  
**Required:** Stripe SDK + Laravel Cashier

### Payment Endpoints

| Endpoint | Purpose | Amount | Trigger |
|----------|---------|--------|---------|
| `/api/payments/charge-lead-fee` | Customer lead submission | $5 | User submits service request |
| `/api/payments/charge-provider-lead-fee` | Provider accepts lead | $5 | Provider accepts to work on lead |
| `/api/payments/refund-lead-fee` | Refund if declined | $5 refund | Provider declines lead |
| `/api/payments/charge-bid-fee` | Project bidding | $10 | Contractor submits bid |
| `/api/payments/process-transaction` | Main service payment | Variable | Customer pays for service |

### Payment Business Logic

#### Lead Fee Flow
```
1. Customer submits service request
   → Charge customer $5 lead fee
   → Create Lead entity with status="pending"

2. System shows lead to 3-10 providers
   → Providers can view lead details

3. Provider accepts lead
   → Charge provider $5 acceptance fee
   → Update lead status="accepted"
   → Send notification to customer

4. Provider declines lead
   → Refund customer $5
   → Update lead status="declined"
   → Offer lead to next provider
```

#### Transaction Flow
```
1. Customer requests service
2. Provider quotes price
3. Customer approves quote
4. Payment processing:
   - Full payment upfront, OR
   - 2 installments (50% + 50%), OR
   - 3 installments (40% + 30% + 30%)
5. Platform fee: 3% for transactions ≥ $500
```

### Required Stripe Configuration

**Environment Variables:**
```bash
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Laravel Packages:**
```bash
composer require stripe/stripe-php
composer require laravel/cashier
```

---

## 📊 Database Design

### Required Tables/Collections

All entities will be stored in MySQL tables:

1. **users** - User accounts (Laravel default + extended fields)
2. **listings** - Business listings
3. **blog_posts** - Blog content
4. **reviews** - Business reviews
5. **messages** - Contact messages
6. **favorites** - Saved businesses
7. **jobs** - Job postings
8. **coupons** - Deals and offers
9. **leads** - Service requests
10. **customers** - CRM data
11. **transactions** - Payment records
12. **projects** - Project templates
13. **user_projects** - Customer projects
14. **project_bids** - Contractor bids
15. **franchises** - Franchise opportunities
16. **service_cards** - Real-time job updates
17. **private_files** - Private file metadata

### Key Database Indexes

**Performance-Critical Indexes:**
```sql
-- Listings
CREATE INDEX idx_listings_created_by ON listings(created_by);
CREATE INDEX idx_listings_directory_type ON listings(directory_type);
CREATE INDEX idx_listings_location ON listings(state, city);
CREATE INDEX idx_listings_category ON listings(category);

-- Reviews
CREATE INDEX idx_reviews_listing ON reviews(listing_id);
CREATE INDEX idx_reviews_date ON reviews(created_date);

-- Leads
CREATE INDEX idx_leads_listing ON leads(listing_id);
CREATE INDEX idx_leads_customer ON leads(customer_email);
CREATE INDEX idx_leads_status ON leads(status);

-- Messages
CREATE INDEX idx_messages_listing ON messages(listing_id);
CREATE INDEX idx_messages_read ON messages(read);

-- Favorites
CREATE INDEX idx_favorites_user ON favorites(created_by);

-- Blog Posts
CREATE INDEX idx_blogposts_author ON blog_posts(author_company);
CREATE INDEX idx_blogposts_published ON blog_posts(published, published_date);

-- Jobs
CREATE INDEX idx_jobs_listing ON jobs(listing_id);
CREATE INDEX idx_jobs_active ON jobs(active);

-- User Projects
CREATE INDEX idx_userprojects_customer ON user_projects(customer_email);
CREATE INDEX idx_userprojects_posted ON user_projects(posted_to_local);

-- Project Bids
CREATE INDEX idx_projectbids_project ON project_bids(user_project_id);
CREATE INDEX idx_projectbids_provider ON project_bids(provider_email);
```

---

## 🔒 Security Considerations

### Authentication & Authorization

1. **Token Security**
   - ✅ Tokens stored in localStorage (acceptable for SPAs)
   - ✅ Bearer token in Authorization header
   - ⚠️ Consider HttpOnly cookies for enhanced security (optional)
   - ✅ Auto-logout on 401 errors

2. **Row-Level Security**
   - Users can only read/update their own records
   - Listing owners can only manage their listings
   - Lead access: listing owner OR customer only
   - Message access: listing owner only

3. **API Rate Limiting**
   - Recommended: 100 requests/minute per user
   - File uploads: 10 uploads/minute
   - Email sending: 20 emails/hour

### File Upload Security

1. **File Validation**
   - ✅ File type checking (MIME type + extension)
   - ✅ File size limits enforced
   - ⚠️ Virus scanning recommended (ClamAV)
   - ✅ Filename sanitization

2. **Storage Security**
   - Public files: Served via CDN/public storage
   - Private files: Signed URLs with expiration
   - File permissions: 644 for files, 755 for directories

### Input Validation

**Laravel Validation Rules:**
```php
// Example for Listing creation
$validated = $request->validate([
    'company_name' => 'required|string|max:255',
    'directory_type' => 'required|in:business,ai,help',
    'category' => 'required|string|max:100',
    'email' => 'required|email|max:255',
    'phone' => 'nullable|string|max:20',
    'state' => 'required|string|max:100',
    'city' => 'required|string|max:100',
]);
```

---

## 🚀 Implementation Plan

### Phase 1: Foundation (Week 1-2)

**Backend:**
- [ ] Setup Laravel project with Sanctum
- [ ] Create User migration and model
- [ ] Implement authentication endpoints
- [ ] Setup CORS and API middleware
- [ ] Create Listing migration and model
- [ ] Implement Listing CRUD endpoints
- [ ] Setup file upload integration

**Frontend:**
- [ ] Configure environment variables
- [ ] Test authentication flow
- [ ] Migrate Directory page to real API
- [ ] Migrate ListingDetail page to real API
- [ ] Test file upload functionality

**Deliverables:**
- Working login/registration
- Business directory with real data
- File upload working

### Phase 2: Core Features (Week 3-4)

**Backend:**
- [ ] Create Lead, Message, Review, Favorite entities
- [ ] Implement email notification system
- [ ] Setup payment integration (Stripe)
- [ ] Implement lead fee processing

**Frontend:**
- [ ] Migrate RequestService/FindContractor pages
- [ ] Migrate Messages page
- [ ] Migrate Reviews functionality
- [ ] Migrate Favorites page
- [ ] Test payment flow

**Deliverables:**
- Service request system working
- Business-customer messaging
- Review system functional
- Payment processing live

### Phase 3: Content & Jobs (Week 5-6)

**Backend:**
- [ ] Create BlogPost, Job, Coupon entities
- [ ] Implement blog publishing workflow
- [ ] Job posting system

**Frontend:**
- [ ] Migrate BlogPost pages
- [ ] Migrate Jobs/JobSearch pages
- [ ] Migrate Coupons page
- [ ] Migrate all Manage* pages for these entities

**Deliverables:**
- Blog system operational
- Job board functional
- Coupon system working

### Phase 4: Marketplace (Week 7-8)

**Backend:**
- [ ] Create Project, UserProject, ProjectBid entities
- [ ] Implement bidding system
- [ ] Transaction processing
- [ ] Customer CRM features

**Frontend:**
- [ ] Migrate Projects/LocalProjects pages
- [ ] Migrate MyContractors/MyCustomers pages
- [ ] Migrate ManageUserProject page
- [ ] Test bidding workflow

**Deliverables:**
- Project marketplace operational
- Bidding system functional
- CRM features working

### Phase 5: Premium Features (Week 9-10)

**Backend:**
- [ ] Create Franchise, ServiceCard entities
- [ ] Implement remaining Listing sub-features
- [ ] Performance optimization
- [ ] Load testing and tuning

**Frontend:**
- [ ] Migrate all remaining pages
- [ ] Remove localBase44.jsx completely
- [ ] Optimize API calls (caching, debouncing)
- [ ] Final testing and bug fixes

**Deliverables:**
- All features migrated
- Performance optimized
- Production-ready

---

## 📝 Migration Checklist

### For Each Page Migration

- [ ] **Identify API Dependencies**
  - List all entities used on the page
  - Note required endpoints (list, filter, create, update, delete)
  - Check for file upload needs

- [ ] **Update Imports**
  ```javascript
  // OLD (mock data)
  import { base44 } from '@/components/localBase44';
  
  // NEW (real API)
  import { Listing, Lead, Message } from '@/api/entities';
  import { fileUploadService } from '@/services/integrations';
  ```

- [ ] **Add Loading States**
  ```javascript
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  ```

- [ ] **Implement Error Handling**
  ```javascript
  try {
    setIsLoading(true);
    const response = await Listing.filter({ query: { ... } });
    setData(response.data);
  } catch (err) {
    setError(err.message);
    // Show error toast/alert
  } finally {
    setIsLoading(false);
  }
  ```

- [ ] **Test All Features**
  - Create operations
  - Read/list operations
  - Update operations
  - Delete operations
  - File uploads
  - Error scenarios

### Code Pattern Examples

#### Fetching Data
```javascript
useEffect(() => {
  const fetchListings = async () => {
    try {
      setIsLoading(true);
      const response = await Listing.filter({
        query: {
          directory_type: 'business',
          state: selectedState,
          city: selectedCity,
        },
        sort: '-created_date',
        limit: 20,
      });
      setListings(response.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  fetchListings();
}, [selectedState, selectedCity]);
```

#### Creating Records
```javascript
const handleSubmit = async (formData) => {
  try {
    setIsSubmitting(true);
    const response = await Listing.create(formData);
    
    if (response.success) {
      toast.success('Listing created successfully');
      navigate(`/listing/${response.data.id}`);
    }
  } catch (error) {
    setError(error.message);
    toast.error('Failed to create listing');
  } finally {
    setIsSubmitting(false);
  }
};
```

#### Uploading Files
```javascript
const handleImageUpload = async (file) => {
  try {
    setUploading(true);
    
    const result = await fileUploadService.uploadPublic(file, (progress) => {
      setUploadProgress(progress);
    });
    
    // Add file URL to form data
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, result.file_url]
    }));
    
  } catch (error) {
    toast.error('Upload failed: ' + error.message);
  } finally {
    setUploading(false);
  }
};
```

---

## 🧪 Testing Strategy

### Backend Testing

1. **Unit Tests** (PHPUnit)
   ```bash
   php artisan test --filter=AuthTest
   php artisan test --filter=ListingTest
   ```

2. **API Tests** (Postman/Insomnia)
   - Test all endpoints with valid data
   - Test validation errors (422 responses)
   - Test authentication errors (401 responses)
   - Test authorization errors (403 responses)

3. **Load Testing** (Apache Bench)
   ```bash
   ab -n 1000 -c 10 http://localhost:8000/api/listings
   ```

### Frontend Testing

1. **Manual Testing**
   - Test each migrated page thoroughly
   - Test error scenarios (network failures, validation errors)
   - Test loading states
   - Test file uploads

2. **Integration Testing**
   - Test complete user flows
   - Service request flow
   - Business listing management flow
   - Payment flow

---

## 🔧 Environment Configuration

### Frontend (.env)
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000
VITE_API_URL=http://localhost:8000/api
VITE_API_TIMEOUT=30000

# File Upload
VITE_MAX_FILE_SIZE_MB=5
VITE_ALLOWED_IMAGE_TYPES=png,jpg,jpeg,gif,webp,svg

# Stripe (Frontend)
VITE_STRIPE_PUBLIC_KEY=pk_test_...

# Base44 (if still using for some features)
VITE_BASE44_APP_ID=68ff7f71642a955ea26a6e3c
```

### Backend (.env)
```env
# App
APP_NAME="Go Local API"
APP_ENV=local
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=go_local
DB_USERNAME=root
DB_PASSWORD=

# Sanctum
SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173
SESSION_DRIVER=cookie

# Stripe
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=null
MAIL_PASSWORD=null

# File Storage
FILESYSTEM_DISK=public
AWS_BUCKET=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

---

## 📈 Performance Optimization

### Backend Optimizations

1. **Database Query Optimization**
   - Use indexes on frequently queried columns
   - Implement eager loading for relationships
   - Use pagination for large datasets

2. **Caching Strategy**
   ```php
   // Cache listing data for 1 hour
   $listings = Cache::remember('listings_' . $state, 3600, function() {
       return Listing::where('state', $state)->get();
   });
   ```

3. **API Response Optimization**
   - Use API resources for consistent formatting
   - Implement field selection (partial responses)
   - Compress responses (gzip)

### Frontend Optimizations

1. **Data Caching**
   - Use React Query for API data caching
   - Implement optimistic updates
   - Cache static data (categories, states)

2. **Code Splitting**
   - Lazy load page components
   - Dynamic imports for heavy features

3. **Request Optimization**
   - Debounce search inputs
   - Implement infinite scroll for lists
   - Batch similar API calls

---

## 🐛 Common Issues & Solutions

### Issue 1: CORS Errors
**Symptom:** Browser blocks API requests  
**Solution:**
```php
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
],
'supports_credentials' => true,
```

### Issue 2: 401 Unauthorized
**Symptom:** Valid token returns 401  
**Solution:**
- Check token is in Authorization header: `Bearer {token}`
- Verify Sanctum middleware is applied
- Check token hasn't expired
- Ensure SANCTUM_STATEFUL_DOMAINS is correct

### Issue 3: File Upload Fails
**Symptom:** Large files fail to upload  
**Solution:**
```ini
; php.ini
upload_max_filesize = 50M
post_max_size = 50M
max_execution_time = 300
```

### Issue 4: Validation Errors Not Showing
**Symptom:** API returns 422 but no error details  
**Solution:**
```javascript
// Check response.data.errors structure
catch (error) {
  if (error.response?.data?.errors) {
    const errors = error.response.data.errors;
    // errors is an object: { field: ["error message"] }
    Object.keys(errors).forEach(field => {
      toast.error(errors[field][0]);
    });
  }
}
```

---

## 📞 Next Steps

### Immediate Actions (This Week)

1. **Backend Setup**
   - [ ] Create Laravel project
   - [ ] Setup MySQL database
   - [ ] Install Sanctum
   - [ ] Create User migration
   - [ ] Implement auth endpoints

2. **Frontend Verification**
   - [ ] Verify environment variables
   - [ ] Test API client with auth endpoints
   - [ ] Confirm CORS configuration

3. **Documentation Review**
   - [ ] Review [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md) in detail
   - [ ] Study entity schemas in `entities/` folder
   - [ ] Understand payment flow requirements

### Questions to Answer

1. **Infrastructure**
   - Where will the backend be hosted? (AWS, DigitalOcean, Heroku?)
   - What domain will be used? (for CORS configuration)
   - Will you use AWS S3 for file storage or local storage?

2. **Payment Processing**
   - Do you have a Stripe account?
   - Are you starting with test mode?
   - What's your fee structure? (confirm 3% for $500+ transactions)

3. **Email Service**
   - Which email provider? (SendGrid, AWS SES, Mailtrap for dev?)
   - What email templates are needed?

4. **Development Team**
   - Who will develop the Laravel backend?
   - Timeline expectations?
   - Development vs Production environments?

---

## 📚 Additional Resources

### Documentation Links
- Laravel Sanctum: https://laravel.com/docs/sanctum
- Laravel Validation: https://laravel.com/docs/validation
- Stripe PHP: https://stripe.com/docs/api/php
- Axios: https://axios-http.com/docs/intro

### Internal Documentation
- [API_REQUIREMENTS.md](API_REQUIREMENTS.md) - Complete endpoint specs
- [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md) - Backend setup guide
- [api-documentation/auth.md](api-documentation/auth.md) - Auth API details
- [api-documentation/FRONTEND_INTEGRATION.md](api-documentation/FRONTEND_INTEGRATION.md) - Frontend code examples

### Entity Schemas
All schema files are in the `entities/` folder with complete field definitions and validation rules.

---

## ✅ Success Metrics

### Technical Metrics
- All 88 API endpoints implemented and tested
- Page load time < 2 seconds
- API response time < 200ms (average)
- Zero mock data remaining in frontend
- 100% test coverage for critical paths

### Business Metrics
- Users can register and login
- Businesses can create and manage listings
- Customers can request services
- Payments process successfully
- Email notifications work correctly

---

## 📝 Notes

- The app currently uses Base44 SDK for some features (ContactUs, ProjectDetail)
- Most pages still use mock data from `localBase44.jsx`
- Infrastructure is well-organized and ready for integration
- Priority should be given to authentication and Listing entity first
- Payment integration can be done in later phases

---

**Document Maintained By:** AI Assistant  
**Last Updated:** January 9, 2026  
**Version:** 1.0  
**Status:** Ready for Implementation  

For questions or clarifications, refer to the detailed API documentation files listed above.
