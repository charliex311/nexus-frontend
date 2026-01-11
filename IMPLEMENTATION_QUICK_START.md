# Backend Integration - Quick Start Guide

**Date:** January 9, 2026  
**Purpose:** Fast reference for implementing backend integration  
**For:** Complete analysis see [BACKEND_INTEGRATION_ANALYSIS.md](BACKEND_INTEGRATION_ANALYSIS.md)

---

## 🎯 What You Have

### ✅ Ready to Use

1. **Complete API Infrastructure**
   - Axios client: [src/utils/api.js](src/utils/api.js)
   - Auth service: [src/services/auth.js](src/services/auth.js)
   - File upload service: [src/services/integrations.js](src/services/integrations.js)
   - Entity exports: [src/api/entities.js](src/api/entities.js)

2. **Complete Documentation**
   - 88 API endpoints documented
   - Laravel backend setup guide
   - Entity schemas (16 entities)
   - Authentication flow
   - Payment integration specs

3. **React Setup**
   - Auth context ready
   - Environment variables configured
   - Error handling in place
   - CORS configuration ready

### ❌ What's Missing

1. **Laravel Backend** (needs to be built)
   - Database & migrations
   - API controllers
   - Authentication setup
   - File storage config

2. **Frontend Migration** (60+ pages using mock data)
   - Replace `localBase44.jsx` imports
   - Connect to real API endpoints
   - Handle loading & errors

---

## 🚀 Quick Start Steps

### Step 1: Backend Setup (30 minutes)

```bash
# Create Laravel project
composer create-project laravel/laravel go-local-api
cd go-local-api

# Install packages
composer require laravel/sanctum
composer require intervention/image
composer require stripe/stripe-php

# Configure database
# Edit .env file with your database credentials

# Run migrations
php artisan migrate
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

# Start server
php artisan serve
```

**Detailed guide:** [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md)

### Step 2: Configure Environment (5 minutes)

**Frontend (.env):**
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_API_URL=http://localhost:8000/api
```

**Backend (.env):**
```env
DB_DATABASE=go_local
SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173
```

### Step 3: Test Authentication (10 minutes)

```bash
# Start frontend
npm run dev

# Test login endpoint
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

---

## 📊 Implementation Priority

### Week 1-2: Foundation
```
Backend:
  ✓ User authentication (register, login, logout, me)
  ✓ Listing entity (CRUD operations)
  ✓ File upload integration

Frontend:
  ✓ Test auth flow
  ✓ Migrate Directory page
  ✓ Migrate ListingDetail page
```

### Week 3-4: Core Features
```
Backend:
  ✓ Lead entity (service requests)
  ✓ Message entity (contact forms)
  ✓ Review entity (business reviews)
  ✓ Favorite entity (saved businesses)
  ✓ Stripe integration (basic)

Frontend:
  ✓ Migrate RequestService page
  ✓ Migrate Messages page
  ✓ Migrate Reviews functionality
  ✓ Migrate Favorites page
```

### Week 5-6: Content System
```
Backend:
  ✓ BlogPost entity
  ✓ Job entity
  ✓ Coupon entity

Frontend:
  ✓ Migrate BlogPost pages
  ✓ Migrate Jobs pages
  ✓ Migrate Coupons page
```

### Week 7-8: Marketplace
```
Backend:
  ✓ UserProject entity
  ✓ ProjectBid entity
  ✓ Transaction entity
  ✓ Payment processing (full)

Frontend:
  ✓ Migrate Projects pages
  ✓ Migrate bidding system
  ✓ Migrate CRM features
```

---

## 🔑 Key Endpoints Reference

### Authentication
```javascript
POST   /api/auth/register           // Create account
POST   /api/auth/login              // Login
POST   /api/auth/logout             // Logout
GET    /api/auth/me                 // Get user
PUT    /api/auth/me                 // Update profile
POST   /api/auth/profile-picture    // Upload profile pic
```

### Listing (Business Directory)
```javascript
GET    /api/entities/listing                    // List all
POST   /api/entities/listing/filter             // Filter by criteria
GET    /api/entities/listing/{id}               // Get one
POST   /api/entities/listing                    // Create
PUT    /api/entities/listing/{id}               // Update
DELETE /api/entities/listing/{id}               // Delete
```

### File Upload
```javascript
POST   /api/integrations/core/upload-file               // Public file
POST   /api/integrations/core/upload-private-file       // Private file
POST   /api/integrations/core/create-file-signed-url    // Get signed URL
```

### Lead (Service Request)
```javascript
POST   /api/entities/lead/filter     // Get leads
POST   /api/entities/lead            // Create lead
PUT    /api/entities/lead/{id}       // Update lead status
```

**Complete list:** [API_REQUIREMENTS.md](API_REQUIREMENTS.md) (1122 lines)

---

## 💻 Code Examples

### Frontend: Fetch Data
```javascript
import { Listing } from '@/api/entities';

const fetchListings = async () => {
  try {
    const response = await Listing.filter({
      query: { 
        directory_type: 'business',
        state: 'CA'
      },
      sort: '-created_date',
      limit: 20
    });
    setListings(response.data);
  } catch (error) {
    console.error('Failed to fetch:', error);
  }
};
```

### Frontend: Create Record
```javascript
import { Listing } from '@/api/entities';

const createListing = async (data) => {
  try {
    const response = await Listing.create(data);
    console.log('Created:', response.data);
  } catch (error) {
    console.error('Failed to create:', error);
  }
};
```

### Frontend: Upload File
```javascript
import { fileUploadService } from '@/services/integrations';

const uploadImage = async (file) => {
  try {
    const result = await fileUploadService.uploadPublic(file);
    console.log('File URL:', result.file_url);
    return result.file_url;
  } catch (error) {
    console.error('Upload failed:', error);
  }
};
```

### Backend: API Controller (Laravel)
```php
// app/Http/Controllers/ListingController.php

public function index(Request $request)
{
    $query = Listing::query();
    
    if ($request->has('state')) {
        $query->where('state', $request->state);
    }
    
    return response()->json([
        'success' => true,
        'data' => $query->paginate(20)
    ]);
}

public function store(Request $request)
{
    $validated = $request->validate([
        'company_name' => 'required|string|max:255',
        'directory_type' => 'required|in:business,ai,help',
        'state' => 'required|string',
        'city' => 'required|string',
    ]);
    
    $listing = Listing::create($validated);
    
    return response()->json([
        'success' => true,
        'data' => $listing
    ], 201);
}
```

---

## 🗺️ Project Structure

### Frontend
```
src/
├── api/
│   ├── base44Client.js          # Base44 SDK (legacy)
│   ├── entities.js              # Entity exports
│   └── integrations.js          # Integration exports
├── services/
│   ├── auth.js                  # Auth service ✅
│   ├── authService.js
│   └── integrations.js          # File upload, email ✅
├── utils/
│   └── api.js                   # Axios client ✅
├── contexts/
│   └── AuthContext.jsx          # Auth context ✅
├── constants/
│   └── index.js                 # API URLs, constants ✅
└── components/
    └── localBase44.jsx          # MOCK DATA ❌ Remove this
```

### Backend (To Create)
```
go-local-api/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       ├── AuthController.php
│   │       ├── ListingController.php
│   │       ├── LeadController.php
│   │       └── ...
│   └── Models/
│       ├── User.php
│       ├── Listing.php
│       ├── Lead.php
│       └── ...
├── database/
│   └── migrations/
│       ├── create_listings_table.php
│       ├── create_leads_table.php
│       └── ...
└── routes/
    └── api.php
```

---

## 📋 Migration Checklist

### For Each Page

- [ ] Identify entities used
- [ ] Update imports
  ```javascript
  // OLD
  import { base44 } from '@/components/localBase44';
  
  // NEW
  import { Listing, Lead } from '@/api/entities';
  ```
- [ ] Add loading state
- [ ] Add error handling
- [ ] Test CRUD operations
- [ ] Test file uploads (if applicable)
- [ ] Test with real backend

---

## 🧪 Testing Commands

### Backend
```bash
# Run tests
php artisan test

# Test specific endpoint
curl -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Frontend
```bash
# Start dev server
npm run dev

# Build for production
npm run build
```

---

## 🐛 Common Issues

### CORS Error
**Fix:** Update `config/cors.php` in Laravel
```php
'allowed_origins' => ['http://localhost:5173'],
'supports_credentials' => true,
```

### 401 Unauthorized
**Fix:** Check token is correct format
```javascript
Authorization: Bearer YOUR_TOKEN_HERE
```

### File Upload Size
**Fix:** Update `php.ini`
```ini
upload_max_filesize = 50M
post_max_size = 50M
```

---

## 📞 Resources

### Documentation
- **Complete Analysis:** [BACKEND_INTEGRATION_ANALYSIS.md](BACKEND_INTEGRATION_ANALYSIS.md)
- **API Specs:** [API_REQUIREMENTS.md](API_REQUIREMENTS.md)
- **Backend Setup:** [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md)
- **Auth API:** [api-documentation/auth.md](api-documentation/auth.md)
- **Integration API:** [api-documentation/API_INTEGRATION_3.md](api-documentation/API_INTEGRATION_3.md)
- **Frontend Examples:** [api-documentation/FRONTEND_INTEGRATION.md](api-documentation/FRONTEND_INTEGRATION.md)

### Entity Schemas
All in `entities/` folder:
- Listing (224 lines) - Main business directory
- Lead (134 lines) - Service requests
- Transaction (117 lines) - Payments
- UserProject (110 lines) - Customer projects
- Plus 12 more entities

---

## ✅ Success Criteria

**Phase 1 Complete When:**
- [ ] User can register and login
- [ ] Directory page shows real businesses
- [ ] Can view listing details
- [ ] Can create new listing
- [ ] Can upload images

**Full Migration Complete When:**
- [ ] All pages use real API
- [ ] `localBase44.jsx` deleted
- [ ] All 60+ pages tested
- [ ] Payment system working
- [ ] Production deployment successful

---

**Quick Tip:** Start with authentication first, then Listing entity, then branch out to other features.

**Next Step:** Review [LARAVEL_BACKEND_SETUP.md](LARAVEL_BACKEND_SETUP.md) and create the backend.
