# Backend Integration - Architecture Overview

**Visual Guide to System Architecture**

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React + Vite)                  │
│                         Port: 5173                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐                 │
│  │   Pages    │  │ Components │  │  Contexts  │                 │
│  │  (60+)     │  │            │  │            │                 │
│  │            │  │            │  │ AuthContext│                 │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘                 │
│        │               │               │                         │
│        └───────────────┴───────────────┘                         │
│                        │                                         │
│  ┌─────────────────────▼──────────────────────┐                 │
│  │         API Layer (src/api/)               │                 │
│  ├────────────────────────────────────────────┤                 │
│  │  • entities.js     (Entity exports)        │                 │
│  │  • integrations.js (File upload, email)    │                 │
│  │  • base44Client.js (Legacy SDK)            │                 │
│  └─────────────────────┬──────────────────────┘                 │
│                        │                                         │
│  ┌─────────────────────▼──────────────────────┐                 │
│  │       Services Layer (src/services/)       │                 │
│  ├────────────────────────────────────────────┤                 │
│  │  • auth.js         (Auth operations)       │                 │
│  │  • integrations.js (Upload, email)         │                 │
│  └─────────────────────┬──────────────────────┘                 │
│                        │                                         │
│  ┌─────────────────────▼──────────────────────┐                 │
│  │       HTTP Client (src/utils/api.js)       │                 │
│  ├────────────────────────────────────────────┤                 │
│  │  • Axios instance with interceptors        │                 │
│  │  • Auto token attachment                   │                 │
│  │  • Error handling (401, 422, 500)          │                 │
│  │  • Response transformation                 │                 │
│  └─────────────────────┬──────────────────────┘                 │
│                        │                                         │
└────────────────────────┼─────────────────────────────────────────┘
                         │ HTTP/HTTPS
                         │ Bearer Token Auth
                         │
┌────────────────────────▼─────────────────────────────────────────┐
│                   BACKEND (Laravel + Sanctum)                     │
│                   Port: 8000                                      │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │              API Routes (routes/api.php)                 │    │
│  ├──────────────────────────────────────────────────────────┤    │
│  │  Public:                                                 │    │
│  │  • POST /auth/register                                   │    │
│  │  • POST /auth/login                                      │    │
│  │  • POST /integrations/core/upload-file                   │    │
│  │                                                          │    │
│  │  Protected (auth:sanctum middleware):                   │    │
│  │  • GET  /auth/me                                        │    │
│  │  • POST /auth/logout                                    │    │
│  │  • CRUD /entities/{entity}                              │    │
│  │  • POST /integrations/core/upload-private-file          │    │
│  │  • POST /payments/*                                     │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                         │                                        │
│  ┌──────────────────────▼───────────────────────────────────┐    │
│  │       Controllers (app/Http/Controllers/)               │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │  • AuthController      (Register, Login, Profile)       │    │
│  │  • ListingController   (CRUD for Listings)             │    │
│  │  • LeadController      (Service requests)              │    │
│  │  • FileController      (Upload handling)               │    │
│  │  • PaymentController   (Stripe integration)            │    │
│  │  • + 11 more entity controllers                        │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                         │                                        │
│  ┌──────────────────────▼───────────────────────────────────┐    │
│  │          Models (app/Models/)                           │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │  • User                                                 │    │
│  │  • Listing         (Business directory)                │    │
│  │  • Lead            (Service requests)                  │    │
│  │  • BlogPost        (Blog content)                      │    │
│  │  • Review, Message, Job, Coupon, etc.                 │    │
│  └──────────────────────┬───────────────────────────────────┘    │
│                         │                                        │
│  ┌──────────────────────▼───────────────────────────────────┐    │
│  │          Database (MySQL)                               │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │  Tables:                                                │    │
│  │  • users                                                │    │
│  │  • listings                                             │    │
│  │  • leads                                                │    │
│  │  • blog_posts                                           │    │
│  │  • reviews, messages, jobs, coupons                     │    │
│  │  • user_projects, project_bids                          │    │
│  │  • transactions, customers                              │    │
│  │  • franchises, service_cards                            │    │
│  │  • private_files                                        │    │
│  │  • personal_access_tokens (Sanctum)                     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                               │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Stripe    │  │ Email Service│  │File Storage │              │
│  │  (Payments) │  │ (SendGrid)   │  │(S3/Local)   │              │
│  │             │  │              │  │             │              │
│  │ • Charges   │  │ • Lead notif │  │ • Public    │              │
│  │ • Refunds   │  │ • Welcome    │  │ • Private   │              │
│  │ • Webhooks  │  │ • Reset pwd  │  │ • Signed URL│              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Examples

### Example 1: User Registration

```
1. User fills registration form
   └─> Pages/Login.jsx

2. Submit form data
   └─> AuthContext.register()
       └─> authService.register()
           └─> api.post('/auth/register', userData)
               └─> Axios interceptor adds headers
                   
3. Laravel receives request
   └─> Route: POST /api/auth/register
       └─> AuthController@register
           ├─> Validate input
           ├─> Hash password
           ├─> Create user in DB
           ├─> Generate Sanctum token
           └─> Return user + token

4. Frontend receives response
   └─> Store token in localStorage
   └─> Store user in AuthContext
   └─> Redirect to dashboard
```

### Example 2: Fetch Business Listings

```
1. User visits Directory page
   └─> Pages/Directory.jsx

2. useEffect fetches data
   └─> Listing.filter({ query: { state: 'CA' } })
       └─> api.post('/entities/listing/filter')
           └─> Axios adds Bearer token
           
3. Laravel processes request
   └─> Route: POST /api/entities/listing/filter
       └─> Sanctum middleware verifies token
           └─> ListingController@filter
               ├─> Build query from request
               ├─> Apply filters (state, city, etc)
               ├─> Paginate results
               └─> Return listings array

4. Frontend receives data
   └─> Update state: setListings(response.data)
   └─> Render listing cards
```

### Example 3: Upload Image

```
1. User selects image file
   └─> ManageMedia.jsx

2. Upload file
   └─> fileUploadService.uploadPublic(file)
       └─> Create FormData
       └─> api.upload('/integrations/core/upload-file')
           
3. Laravel handles upload
   └─> Route: POST /api/integrations/core/upload-file
       └─> FileController@uploadPublic
           ├─> Validate file (type, size)
           ├─> Generate unique filename
           ├─> Store in storage/uploads/
           ├─> Generate public URL
           └─> Return file_url

4. Frontend receives URL
   └─> Add URL to form data
   └─> Display image preview
```

### Example 4: Service Request (Lead)

```
1. Customer fills service request form
   └─> Pages/RequestService.jsx

2. Submit request
   └─> Lead.create(formData)
       └─> api.post('/entities/lead', formData)
           
3. Laravel processes lead
   └─> LeadController@create
       ├─> Validate data
       ├─> Charge customer $5 (Stripe)
       ├─> Create lead record
       ├─> Find 3-10 matching providers
       ├─> Send email notifications
       └─> Return created lead

4. Send notifications
   ├─> Email to customer (confirmation)
   ├─> Email to providers (new lead alert)
   └─> SMS to providers (optional)

5. Provider accepts lead
   └─> Lead.update(id, { status: 'accepted' })
       └─> LeadController@update
           ├─> Charge provider $5
           ├─> Update lead status
           ├─> Notify customer
           └─> Return updated lead
```

---

## 🔐 Authentication Flow

```
┌──────────────┐
│ User enters  │
│ credentials  │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ POST /auth/login     │
│ {email, password}    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Laravel Sanctum              │
│ 1. Validate credentials      │
│ 2. Generate token            │
│ 3. Store in DB              │
│ 4. Return token + user       │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Frontend                     │
│ 1. Save token to localStorage│
│ 2. Save user to Context      │
│ 3. Redirect to dashboard     │
└──────────────────────────────┘

┌──────────────────────────────┐
│ Subsequent Requests          │
│                              │
│ Authorization: Bearer {token}│
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│ Laravel Middleware           │
│ 1. Extract token             │
│ 2. Verify in DB              │
│ 3. Load user                 │
│ 4. Continue to controller    │
└──────────────────────────────┘
```

---

## 📦 Entity Relationship Diagram

```
┌─────────────┐
│    User     │
│             │
│ • id        │
│ • email     │
│ • name      │
│ • role      │
└──────┬──────┘
       │ created_by
       │
       ├──────────────────┬──────────────────┬─────────────────┐
       │                  │                  │                 │
       ▼                  ▼                  ▼                 ▼
┌─────────────┐    ┌─────────────┐   ┌─────────────┐  ┌─────────────┐
│   Listing   │    │  BlogPost   │   │  Favorite   │  │UserProject  │
│             │    │             │   │             │  │             │
│ • company   │    │ • title     │   │ • listing_id│  │ • type      │
│ • category  │    │ • content   │   │ • user_id   │  │ • budget    │
│ • state     │    │ • author    │   └─────────────┘  │ • status    │
│ • city      │    └─────────────┘                    └──────┬──────┘
└──────┬──────┘                                              │
       │                                                     │
       ├──────────────┬──────────────┬──────────────┐       │
       │              │              │              │       │
       ▼              ▼              ▼              ▼       │
┌─────────────┐┌─────────────┐┌─────────────┐┌─────────────┐│
│   Review    ││   Message   ││    Lead     ││    Job      ││
│             ││             ││             ││             ││
│ • rating    ││ • sender    ││ • customer  ││ • title     ││
│ • text      ││ • subject   ││ • service   ││ • type      ││
│ • listing_id││ • listing_id││ • listing_id││ • listing_id││
└─────────────┘└─────────────┘└──────┬──────┘└─────────────┘│
                                     │                       │
                                     │                       │
                              ┌──────▼──────┐         ┌──────▼──────┐
                              │Transaction  │         │ProjectBid   │
                              │             │         │             │
                              │ • amount    │         │ • bid_amount│
                              │ • status    │         │ • project_id│
                              │ • lead_id   │         │ • provider  │
                              └─────────────┘         └─────────────┘
```

---

## 🔄 Payment Flow

```
┌────────────────────────────────────────────────────────────────┐
│                    LEAD FEE PAYMENT FLOW                        │
└────────────────────────────────────────────────────────────────┘

Customer submits service request
        │
        ▼
┌────────────────────┐
│ Charge $5 to      │
│ customer (Stripe) │
└────────┬───────────┘
         │
         ▼
┌────────────────────┐
│ Create Lead record │
│ status: pending    │
└────────┬───────────┘
         │
         ▼
┌────────────────────────┐
│ Find 3-10 providers    │
│ matching criteria      │
└────────┬───────────────┘
         │
         ▼
┌────────────────────────┐
│ Send notifications to  │
│ all matching providers │
└────────┬───────────────┘
         │
         ├─────────────┬─────────────┐
         ▼             ▼             ▼
    Provider 1    Provider 2    Provider 3
    (accepts)     (declines)    (ignores)
         │             │
         ▼             ▼
┌─────────────┐ ┌──────────────┐
│ Charge $5   │ │ Refund $5 to │
│ to provider │ │ customer     │
└─────┬───────┘ └──────────────┘
      │
      ▼
┌─────────────────┐
│ Update lead:    │
│ status=accepted │
│ provider_id=X   │
└─────────────────┘
      │
      ▼
┌─────────────────┐
│ Notify customer │
│ provider chosen │
└─────────────────┘
```

---

## 📁 File Structure Mapping

```
FRONTEND                              BACKEND
────────────────────────────────     ────────────────────────────────

src/api/entities.js                  app/Http/Controllers/
├─ Listing ─────────────────────────> ListingController.php
├─ BlogPost ────────────────────────> BlogPostController.php
├─ Lead ────────────────────────────> LeadController.php
├─ Review ──────────────────────────> ReviewController.php
└─ Message ─────────────────────────> MessageController.php

src/services/auth.js                 app/Http/Controllers/
├─ login() ─────────────────────────> AuthController@login
├─ register() ──────────────────────> AuthController@register
├─ me() ────────────────────────────> AuthController@me
└─ logout() ────────────────────────> AuthController@logout

src/services/integrations.js         app/Http/Controllers/
├─ uploadPublic() ──────────────────> FileController@uploadPublic
├─ uploadPrivate() ─────────────────> FileController@uploadPrivate
└─ sendEmail() ─────────────────────> EmailController@send

entities/*.json                      database/migrations/
├─ Lsting.json ─────────────────────> create_listings_table.php
├─ Lead.json ───────────────────────> create_leads_table.php
└─ BlogPost.json ───────────────────> create_blog_posts_table.php
```

---

## 🎯 Critical Integration Points

### 1. Token Management
```
Frontend: localStorage.setItem('auth_token', token)
         ↓
Axios:    config.headers.Authorization = `Bearer ${token}`
         ↓
Laravel:  auth:sanctum middleware
         ↓
User:     Auth::user()
```

### 2. Error Handling
```
Laravel:  return response()->json(['message' => '...'], 422)
         ↓
Axios:    interceptor catches error
         ↓
Frontend: if (error.response.data.errors) { ... }
         ↓
UI:       Display error messages
```

### 3. File Upload
```
Frontend: FormData + file
         ↓
Axios:    Content-Type: multipart/form-data
         ↓
Laravel:  $request->file('file')
         ↓
Storage:  Storage::put('uploads/', $file)
         ↓
Response: file_url
```

---

## 📊 API Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "id": 1,
    "name": "Example",
    "...": "..."
  }
}
```

### Error Response (Validation)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["The email field is required"],
    "password": ["The password must be at least 8 characters"]
  }
}
```

### Error Response (Unauthorized)
```json
{
  "message": "Unauthenticated."
}
```

---

## 🔍 Database Indexes Strategy

```sql
-- Most Important Indexes

-- Listings (high read volume)
CREATE INDEX idx_listings_state_city ON listings(state, city);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_created_by ON listings(created_by);

-- Leads (critical for matching)
CREATE INDEX idx_leads_listing ON leads(listing_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_customer ON leads(customer_email);

-- Messages (real-time access)
CREATE INDEX idx_messages_listing_read ON messages(listing_id, read);

-- Reviews (public display)
CREATE INDEX idx_reviews_listing_date ON reviews(listing_id, created_date);

-- Favorites (user-specific)
CREATE INDEX idx_favorites_user ON favorites(created_by);
```

---

## 🚀 Performance Optimization Points

### Database
- Use indexes on foreign keys and filter columns
- Implement pagination (20-50 items per page)
- Cache frequently accessed data (listings)
- Use eager loading for relationships

### API
- Compress responses (gzip)
- Implement API rate limiting
- Use field selection (partial responses)
- Cache static data (categories, states)

### Frontend
- Debounce search inputs (300ms)
- Implement infinite scroll
- Cache API responses (React Query)
- Lazy load images

---

**For detailed implementation steps, see:**
- [IMPLEMENTATION_QUICK_START.md](IMPLEMENTATION_QUICK_START.md)
- [BACKEND_INTEGRATION_ANALYSIS.md](BACKEND_INTEGRATION_ANALYSIS.md)
