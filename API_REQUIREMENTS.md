# API Requirements for Go Local Application

## Overview
This document outlines all the API endpoints required to make the Go Local application fully functional. The app currently uses mock data stored in localStorage via `localBase44.jsx`. To make it production-ready, you need to implement these APIs using the Base44 platform or your custom backend.

---

## Table of Contents
1. [Authentication APIs](#authentication-apis)
2. [Entity CRUD APIs](#entity-crud-apis)
3. [Integration APIs](#integration-apis)
4. [Payment & Transaction APIs](#payment--transaction-apis)
5. [API Patterns & Standards](#api-patterns--standards)

---

## Authentication APIs

### 1. User Authentication
**Module:** `base44.auth`

#### 1.1 Get Current User
```javascript
GET /api/auth/me
Response: {
  id: string,
  email: string,
  full_name: string,
  role: string,
  profile_picture?: string,
  phone?: string,
  address?: string,
  city?: string,
  state?: string,
  zip?: string
}
```
**Used in:** Account, Layout, Directory, Projects, FindContractor, MyContractors, LocalProjects, ProfileManagement, ServiceProviders, and many other pages

#### 1.2 Update Current User
```javascript
PUT /api/auth/me
Body: {
  full_name?: string,
  phone?: string,
  address?: string,
  city?: string,
  state?: string,
  zip?: string,
  profile_picture?: string
}
Response: Updated user object
```
**Used in:** Account, MyPersonalProfile

#### 1.3 Logout
```javascript
POST /api/auth/logout
Response: { success: boolean }
```
**Used in:** Layout

#### 1.4 Redirect to Login
```javascript
// Frontend utility function
base44.auth.redirectToLogin(returnUrl?)
```
**Used in:** Multiple pages when user is not authenticated

#### 1.5 Check Authentication
```javascript
GET /api/auth/is-authenticated
Response: { authenticated: boolean }
```

---

## Entity CRUD APIs

All entities follow standard CRUD operations:
- `list(sort?, limit?)` - Get all records
- `filter(query, sort?, limit?)` - Filter records
- `create(data)` - Create new record
- `update(id, data)` - Update existing record
- `delete(id)` - Delete record

### 2. Listing Entity
**Module:** `base44.entities.Listing`

**Schema:** See `entities/Lsting.json`

#### 2.1 List Listings
```javascript
GET /api/entities/listing?sort={field}&limit={number}
Response: Listing[]
```

#### 2.2 Filter Listings
```javascript
POST /api/entities/listing/filter
Body: {
  query: {
    directory_type?: "business" | "ai" | "help",
    category?: string,
    business_type?: string,
    state?: string,
    city?: string,
    created_by?: string,
    verified?: boolean,
    is_service_provider?: boolean
  },
  sort?: string,  // e.g., "-created_date"
  limit?: number
}
Response: Listing[]
```
**Used in:** Directory, Autos, RealEstate, LocalShops, ProjectDetail, FindContractor, RequestService, and many management pages

#### 2.3 Create Listing
```javascript
POST /api/entities/listing
Body: Listing data (see schema)
Response: Created Listing
```
**Used in:** CreateListing

#### 2.4 Update Listing
```javascript
PUT /api/entities/listing/:id
Body: Partial Listing data
Response: Updated Listing
```
**Used in:** All Manage* pages (ManageBasicInfo, ManageMedia, ManageHours, etc.)

#### 2.5 Delete Listing
```javascript
DELETE /api/entities/listing/:id
Response: { success: boolean }
```

### 3. BlogPost Entity
**Module:** `base44.entities.BlogPost`

**Schema:** See `entities/BlogPost.json`

#### 3.1 List Blog Posts
```javascript
GET /api/entities/blogpost?sort=-published_date&limit=10
Response: BlogPost[]
```

#### 3.2 Filter Blog Posts
```javascript
POST /api/entities/blogpost/filter
Body: {
  query: {
    published?: boolean,
    author_company?: string,
    category?: string
  },
  sort?: string,
  limit?: number
}
Response: BlogPost[]
```
**Used in:** BlogPost, ListingBlog, TheLocal, Directory, ManageBlog, ListingDetail

#### 3.3 Create Blog Post
```javascript
POST /api/entities/blogpost
Body: BlogPost data
Response: Created BlogPost
```
**Used in:** CreateBlogPost, ManageBlog

#### 3.4 Update Blog Post
```javascript
PUT /api/entities/blogpost/:id
Body: Partial BlogPost data
Response: Updated BlogPost
```
**Used in:** EditBlogPost

#### 3.5 Delete Blog Post
```javascript
DELETE /api/entities/blogpost/:id
Response: { success: boolean }
```
**Used in:** ManageBlog

### 4. Review Entity
**Module:** `base44.entities.Review`

**Schema:** See `entities/Review.json`

#### 4.1 Filter Reviews
```javascript
POST /api/entities/review/filter
Body: {
  query: {
    listing_id: string
  },
  sort?: "-created_date"
}
Response: Review[]
```
**Used in:** ListingDetail

#### 4.2 Create Review
```javascript
POST /api/entities/review
Body: {
  listing_id: string,
  rating: number (1-5),
  review_text: string,
  reviewer_name: string,
  company_name: string,
  images?: string[] (up to 3)
}
Response: Created Review
```
**Used in:** ListingDetail

### 5. Favorite Entity
**Module:** `base44.entities.Favorite`

**Schema:** See `entities/Favourite.json`

#### 5.1 Filter Favorites
```javascript
POST /api/entities/favorite/filter
Body: {
  query: {
    created_by: string (user email)
  },
  sort?: "-created_date"
}
Response: Favorite[]
```
**Used in:** Favorites, MyContractors, MyPersonalFavorites, ListingDetail

#### 5.2 Create Favorite
```javascript
POST /api/entities/favorite
Body: {
  listing_id: string,
  company_name: string,
  category?: string,
  logo_url?: string
}
Response: Created Favorite
```
**Used in:** ListingDetail

#### 5.3 Delete Favorite
```javascript
DELETE /api/entities/favorite/:id
Response: { success: boolean }
```
**Used in:** Favorites

### 6. Coupon Entity
**Module:** `base44.entities.Coupon`

**Schema:** See `entities/Coupon.json`

#### 6.1 Filter Coupons
```javascript
POST /api/entities/coupon/filter
Body: {
  query: {
    active?: boolean,
    listing_id?: string,
    scope?: "local" | "national"
  },
  sort?: "-created_date"
}
Response: Coupon[]
```
**Used in:** Coupons, ManageCoupons, ListingDetail

#### 6.2 Create Coupon
```javascript
POST /api/entities/coupon
Body: Coupon data
Response: Created Coupon
```
**Used in:** ManageCoupons

#### 6.3 Update Coupon
```javascript
PUT /api/entities/coupon/:id
Body: Partial Coupon data
Response: Updated Coupon
```
**Used in:** ManageCoupons

#### 6.4 Delete Coupon
```javascript
DELETE /api/entities/coupon/:id
Response: { success: boolean }
```
**Used in:** ManageCoupons

### 7. Message Entity
**Module:** `base44.entities.Message`

**Schema:** See `entities/Message.json`

#### 7.1 Filter Messages
```javascript
POST /api/entities/message/filter
Body: {
  query: {
    listing_id: string
  },
  sort?: "-created_date",
  limit?: number
}
Response: Message[]
```
**Used in:** Messages, ManageListing

#### 7.2 Create Message
```javascript
POST /api/entities/message
Body: {
  listing_id: string,
  company_name: string,
  sender_name: string,
  sender_email: string,
  sender_phone?: string,
  subject?: string,
  message: string
}
Response: Created Message
```
**Used in:** ListingDetail

#### 7.3 Update Message
```javascript
PUT /api/entities/message/:id
Body: {
  read?: boolean,
  replied?: boolean
}
Response: Updated Message
```
**Used in:** Messages

#### 7.4 Delete Message
```javascript
DELETE /api/entities/message/:id
Response: { success: boolean }
```
**Used in:** Messages

### 8. Job Entity
**Module:** `base44.entities.Job`

**Schema:** See `entities/Job.json`

#### 8.1 Filter Jobs
```javascript
POST /api/entities/job/filter
Body: {
  query: {
    active?: boolean,
    listing_id?: string,
    job_type?: "Full-time" | "Part-time" | "Contract" | "Temporary" | "Internship",
    remote?: boolean
  },
  sort?: "-created_date"
}
Response: Job[]
```
**Used in:** Jobs, JobSearch, ListingJobs, ManageJobs, ListingDetail

#### 8.2 Create Job
```javascript
POST /api/entities/job
Body: Job data
Response: Created Job
```
**Used in:** ManageJobs

#### 8.3 Update Job
```javascript
PUT /api/entities/job/:id
Body: Partial Job data
Response: Updated Job
```
**Used in:** ManageJobs

#### 8.4 Delete Job
```javascript
DELETE /api/entities/job/:id
Response: { success: boolean }
```
**Used in:** ManageJobs

### 9. Franchise Entity
**Module:** `base44.entities.Franchise`

**Schema:** See `entities/Franchise.json`

#### 9.1 Filter Franchises
```javascript
POST /api/entities/franchise/filter
Body: {
  query: {
    listing_id: string,
    active?: boolean
  }
}
Response: Franchise[]
```
**Used in:** ListingFranchise, ManageFranchise, ListingDetail

#### 9.2 Create Franchise
```javascript
POST /api/entities/franchise
Body: Franchise data
Response: Created Franchise
```
**Used in:** ManageFranchise

#### 9.3 Update Franchise
```javascript
PUT /api/entities/franchise/:id
Body: Partial Franchise data
Response: Updated Franchise
```
**Used in:** ManageFranchise

### 10. Lead Entity
**Module:** `base44.entities.Lead`

**Schema:** See `entities/Lead.json`

#### 10.1 Filter Leads
```javascript
POST /api/entities/lead/filter
Body: {
  query: {
    listing_id?: string,
    customer_email?: string,
    status?: "pending" | "provider_selected" | "accepted" | "declined" | "completed"
  },
  sort?: "-created_date",
  limit?: number
}
Response: Lead[]
```
**Used in:** ManageLeads, ManageListing, MyContractors, MyPersonalContractors

#### 10.2 Create Lead
```javascript
POST /api/entities/lead
Body: {
  listing_id: string,
  company_name: string,
  customer_name: string,
  customer_email: string,
  customer_phone?: string,
  service_type?: string,
  business_type?: string,
  project_description: string,
  timeline?: string,
  budget_range?: string,
  location?: string,
  selected_provider_id?: string,
  available_providers?: string[]
}
Response: Created Lead
```
**Used in:** RequestService, FindContractor

#### 10.3 Update Lead
```javascript
PUT /api/entities/lead/:id
Body: {
  status?: string,
  provider_charge_status?: string,
  decline_reason?: string,
  selected_provider_id?: string
}
Response: Updated Lead
```
**Used in:** ManageLeads, FindContractor

### 11. Customer Entity
**Module:** `base44.entities.Customer`

**Schema:** See `entities/Customer.json`

#### 11.1 Filter Customers
```javascript
POST /api/entities/customer/filter
Body: {
  query: {
    listing_id: string,
    status?: "active" | "past" | "pending"
  },
  sort?: "-created_date"
}
Response: Customer[]
```
**Used in:** MyCustomers

#### 11.2 Create Customer
```javascript
POST /api/entities/customer
Body: {
  listing_id: string,
  company_name: string,
  customer_name: string,
  customer_email?: string,
  customer_phone?: string,
  customer_address?: string,
  source?: "service_request" | "manual" | "referral",
  notes?: string
}
Response: Created Customer
```
**Used in:** MyCustomers

#### 11.3 Update Customer
```javascript
PUT /api/entities/customer/:id
Body: {
  status?: string,
  total_spent?: number,
  jobs_completed?: number,
  notes?: string
}
Response: Updated Customer
```

### 12. Transaction Entity
**Module:** `base44.entities.Transaction`

**Schema:** See `entities/Treansaction.json`

#### 12.1 Filter Transactions
```javascript
POST /api/entities/transaction/filter
Body: {
  query: {
    listing_id?: string,
    customer_id?: string,
    customer_email?: string,
    payment_status?: "pending" | "paid" | "completed" | "refunded"
  },
  sort?: "-created_date"
}
Response: Transaction[]
```
**Used in:** MyContractors, MyPersonalContractors, MyCustomers

#### 12.2 Create Transaction
```javascript
POST /api/entities/transaction
Body: {
  listing_id: string,
  customer_id?: string,
  lead_id?: string,
  company_name: string,
  customer_name: string,
  service_description: string,
  total_amount: number,
  payment_method?: "full" | "split_2" | "split_3"
}
Response: Created Transaction
```

#### 12.3 Update Transaction
```javascript
PUT /api/entities/transaction/:id
Body: {
  payment_status?: string,
  provider_confirmed?: boolean,
  customer_confirmed?: boolean,
  completed_date?: string
}
Response: Updated Transaction
```
**Used in:** MyContractors, MyCustomers

### 13. Project Entity (Templates)
**Module:** `base44.entities.Project`

**Schema:** See `entities/Project.json`

#### 13.1 List Projects
```javascript
GET /api/entities/project?sort=-created_date
Response: Project[]
```

#### 13.2 Filter Projects
```javascript
POST /api/entities/project/filter
Body: {
  query: {
    active?: boolean,
    difficulty?: "Easy" | "Moderate" | "Advanced"
  }
}
Response: Project[]
```
**Used in:** Projects, ProjectDetail, ManageUserProject

### 14. UserProject Entity
**Module:** `base44.entities.UserProject`

**Schema:** See `entities/UserProject.json`

#### 14.1 Filter User Projects
```javascript
POST /api/entities/userproject/filter
Body: {
  query: {
    customer_email: string,
    status?: "planning" | "active" | "completed",
    posted_to_local?: boolean
  },
  sort?: "-created_date"
}
Response: UserProject[]
```
**Used in:** Projects, MyPersonalProjects, ProfileManagement, LocalProjects, ManageUserProject, ListingDetail

#### 14.2 Create User Project
```javascript
POST /api/entities/userproject
Body: {
  project_id?: string,
  project_title: string,
  project_icon?: string,
  customer_name: string,
  customer_email: string,
  notes?: string,
  checklist?: Array<{item: string, completed: boolean}>,
  saved_providers?: Array<{listing_id, company_name, category, logo_url}>,
  status?: "planning" | "active" | "completed",
  posted_to_local?: boolean,
  budget?: string,
  timeline?: string,
  location?: string,
  description?: string
}
Response: Created UserProject
```
**Used in:** ProjectDetail, ManageUserProject

#### 14.3 Update User Project
```javascript
PUT /api/entities/userproject/:id
Body: Partial UserProject data
Response: Updated UserProject
```
**Used in:** ManageUserProject

### 15. ProjectBid Entity
**Module:** `base44.entities.ProjectBid`

**Schema:** See `entities/ProjectBid.json`

#### 15.1 Filter Project Bids
```javascript
POST /api/entities/projectbid/filter
Body: {
  query: {
    user_project_id?: string,
    provider_email?: string,
    customer_email?: string,
    status?: "pending" | "awarded" | "rejected"
  },
  sort?: "-created_date"
}
Response: ProjectBid[]
```
**Used in:** LocalProjects, ManageUserProject

#### 15.2 Create Project Bid
```javascript
POST /api/entities/projectbid
Body: {
  user_project_id: string,
  project_title: string,
  listing_id: string,
  company_name: string,
  provider_email: string,
  bid_amount: number,
  proposal: string,
  estimated_timeline: string,
  customer_email: string
}
Response: Created ProjectBid
```
**Used in:** LocalProjects

#### 15.3 Update Project Bid
```javascript
PUT /api/entities/projectbid/:id
Body: {
  status?: "pending" | "awarded" | "rejected",
  bid_fee_status?: "charged" | "refunded" | "kept"
}
Response: Updated ProjectBid
```
**Used in:** ManageUserProject

### 16. ServiceCard Entity
**Module:** `base44.entities.ServiceCard`

**Schema:** See `entities/ServiceCard.json`

#### 16.1 Filter Service Cards
```javascript
POST /api/entities/servicecard/filter
Body: {
  query: {
    listing_id?: string,
    customer_id?: string,
    status?: "scheduled" | "in_progress" | "completed"
  }
}
Response: ServiceCard[]
```

#### 16.2 Create Service Card
```javascript
POST /api/entities/servicecard
Body: {
  listing_id: string,
  customer_id: string,
  customer_name: string,
  company_name: string,
  arrival_time: string,
  work_description: string,
  materials_used?: string[],
  estimated_completion?: string
}
Response: Created ServiceCard
```

---

## Integration APIs

### 17. File Upload Integration
**Module:** `base44.integrations.Core.UploadFile`

#### 17.1 Upload Public File
```javascript
POST /api/integrations/core/upload-file
Content-Type: multipart/form-data
Body: {
  file: File
}
Response: {
  file_url: string
}
```
**Used in:** ManageMedia, ManageCoupons, ManageGiftCards, ManageBlog, CreateBlogPost, EditBlogPost, ManageTeam, MyPersonalProfile, ManageAutoDealers, ManageRealEstate, ManageBusinessDetails, ManageFranchise, CreateYardSale, ManageShop

**File Types Supported:**
- Images: PNG, JPG, JPEG, GIF, WebP
- Videos: MP4, MOV, AVI (max 30 seconds)
- Documents: PDF

**Max File Sizes:**
- Images: 5MB
- Videos: 50MB
- Documents: 10MB

#### 17.2 Upload Private File
```javascript
POST /api/integrations/core/upload-private-file
Content-Type: multipart/form-data
Body: {
  file: File
}
Response: {
  file_id: string,
  file_name: string
}
```
**Used in:** ManageNotesFiles

#### 17.3 Create File Signed URL
```javascript
POST /api/integrations/core/create-file-signed-url
Body: {
  file_id: string
}
Response: {
  signed_url: string,
  expires_in: number
}
```
**Used in:** ManageNotesFiles (for downloading private files)

### 18. Email Integration
**Module:** `base44.integrations.Core.SendEmail`

#### 18.1 Send Email
```javascript
POST /api/integrations/core/send-email
Body: {
  to: string | string[],
  subject: string,
  body: string,
  from?: string,
  cc?: string[],
  bcc?: string[]
}
Response: {
  success: boolean,
  message_id?: string
}
```
**Used in:** ContactUs (contact form submissions and confirmations)

**Email Templates Needed:**
1. Contact form submission to admin
2. Contact form confirmation to user
3. Lead notification to business
4. Service request confirmation to customer
5. Bid notification to customer
6. Review notification to business

### 19. LLM Integration (Optional)
**Module:** `base44.integrations.Core.InvokeLLM`

```javascript
POST /api/integrations/core/invoke-llm
Body: {
  prompt: string,
  model?: string,
  max_tokens?: number
}
Response: string
```
**Potential Uses:**
- Generate business descriptions
- Suggest SEO keywords
- Auto-complete service descriptions
- Generate blog post outlines

---

## Payment & Transaction APIs

### 20. Payment Processing

#### 20.1 Charge Customer for Lead ($5)
```javascript
POST /api/payments/charge-lead-fee
Body: {
  lead_id: string,
  customer_email: string,
  amount: 5
}
Response: {
  success: boolean,
  transaction_id: string
}
```
**Used when:** Customer submits service request in FindContractor

#### 20.2 Charge Provider for Accepted Lead ($5)
```javascript
POST /api/payments/charge-provider-lead-fee
Body: {
  lead_id: string,
  provider_id: string,
  amount: 5
}
Response: {
  success: boolean,
  transaction_id: string
}
```
**Used when:** Provider accepts a lead in ManageLeads

#### 20.3 Refund Customer Lead Fee
```javascript
POST /api/payments/refund-lead-fee
Body: {
  lead_id: string,
  reason: string
}
Response: {
  success: boolean,
  refund_id: string
}
```
**Used when:** Provider declines the lead

#### 20.4 Charge Provider for Project Bid ($10)
```javascript
POST /api/payments/charge-bid-fee
Body: {
  bid_id: string,
  provider_id: string,
  amount: 10
}
Response: {
  success: boolean,
  transaction_id: string
}
```
**Used when:** Provider submits bid in LocalProjects

#### 20.5 Process Transaction Payment
```javascript
POST /api/payments/process-transaction
Body: {
  transaction_id: string,
  amount: number,
  payment_method: "full" | "split_2" | "split_3",
  customer_id: string
}
Response: {
  success: boolean,
  payment_id: string,
  platform_fee: number (3% for $500+),
  provider_payout: number
}
```
**Used when:** Customer pays for completed service

---

## API Patterns & Standards

### Standard Request/Response Format

#### Success Response
```javascript
{
  success: true,
  data: {...} or [...],
  meta?: {
    total: number,
    page: number,
    limit: number
  }
}
```

#### Error Response
```javascript
{
  success: false,
  error: {
    code: string,
    message: string,
    details?: any
  }
}
```

### Authentication
All API requests (except public endpoints) must include:
```
Authorization: Bearer <access_token>
```

### Pagination
For list/filter endpoints:
```javascript
{
  page: number,      // Default: 1
  limit: number,     // Default: 20, Max: 100
  sort: string,      // e.g., "-created_date" (descending)
}
```

### Filtering
MongoDB-style query operators:
- `$eq`: Equal
- `$ne`: Not equal
- `$gt`: Greater than
- `$gte`: Greater than or equal
- `$lt`: Less than
- `$lte`: Less than or equal
- `$in`: In array
- `$nin`: Not in array

Example:
```javascript
{
  query: {
    state: "CA",
    rating: { $gte: 4 },
    category: { $in: ["Construction", "Plumbing"] }
  }
}
```

### Date Formats
All dates in ISO 8601 format:
```
2023-01-15T10:30:00Z
```

### File Upload Constraints
- Max file size: As specified per integration
- Allowed extensions: Validated server-side
- Virus scanning: Recommended for uploads
- CDN integration: For public file URLs

---

## Implementation Priority

### Phase 1: Core Features (MVP)
1. Authentication APIs (auth.me, auth.updateMe, auth.logout)
2. Listing CRUD (create, read, update for business directory)
3. File Upload (UploadFile integration)
4. Basic filtering for listings

### Phase 2: Business Features
1. Lead Entity (service requests)
2. Message Entity (contact forms)
3. Review Entity (business reviews)
4. Favorite Entity (save businesses)
5. Email Integration (SendEmail)

### Phase 3: Advanced Features
1. Job Entity (job postings)
2. Coupon Entity (deals/offers)
3. BlogPost Entity (business blogs)
4. Payment APIs (lead fees, bid fees)

### Phase 4: Marketplace Features
1. Project & UserProject (project planning)
2. ProjectBid (contractor bidding)
3. Transaction Entity (payment processing)
4. Customer Entity (CRM features)
5. Franchise Entity (franchising opportunities)

### Phase 5: Premium Features
1. ServiceCard Entity (real-time job updates)
2. GiftCard functionality (in Listing.business_details)
3. Subscription plans (in Listing.business_details)
4. Survey functionality (in Listing surveys)
5. LLM Integration

---

## Data Relationships

```
User (created_by)
  ↓
Listing
  ↓ (listing_id)
  ├── Review
  ├── Message
  ├── Job
  ├── Coupon
  ├── Franchise
  ├── Lead
  ├── Customer
  └── Transaction

User
  ↓ (customer_email)
  ├── Favorite
  ├── UserProject
  │     ↓ (user_project_id)
  │     └── ProjectBid
  └── Lead

Project (template)
  ↓ (project_id)
  └── UserProject
```

---

## Security Considerations

1. **Authorization:** Ensure users can only access/modify their own data
2. **Input Validation:** Sanitize all inputs to prevent XSS/SQL injection
3. **Rate Limiting:** Implement rate limits on all endpoints
4. **File Upload Security:** Validate file types, scan for malware
5. **Payment Security:** PCI DSS compliance for payment processing
6. **CORS:** Configure appropriate CORS policies
7. **HTTPS Only:** All API calls must use HTTPS
8. **API Keys:** Secure storage of integration API keys

---

## Testing Checklist

- [ ] All authentication flows work
- [ ] CRUD operations for each entity
- [ ] File uploads work and return valid URLs
- [ ] Email sending works with proper templates
- [ ] Payment processing (in sandbox mode)
- [ ] Filtering and sorting work correctly
- [ ] Pagination works for large datasets
- [ ] Error handling returns appropriate messages
- [ ] Authorization checks prevent unauthorized access
- [ ] File upload size limits are enforced

---

## Notes

- Currently using `localBase44.jsx` for mock data
- Replace imports from `@/components/localBase44` with `@/api/base44Client` after implementing APIs
- Two files already use the real Base44 SDK: `ContactUs.jsx` and `ProjectDetail.jsx`
- Base44 SDK is configured in `src/api/base44Client.js`
- Entity schemas are defined in `entities/*.json` folder
