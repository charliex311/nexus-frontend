# API Requirements Summary - Go Local Application

## Quick Overview

This Go Local application currently uses **mock data stored in localStorage** via `localBase44.jsx`. To make it production-ready, you need to implement **88 API endpoints** across **3 main categories**.

---

## 📊 Statistics

- **Total Entities:** 16
- **Total API Endpoints:** ~88
- **Authentication Endpoints:** 5
- **Entity CRUD Endpoints:** 64 (16 entities × 4 operations avg)
- **Integration Endpoints:** 4
- **Payment Endpoints:** 5
- **Pages Using APIs:** 60+

---

## 🔑 Core Modules Required

### 1. Authentication Module (5 endpoints)
```
✓ GET    /api/auth/me
✓ PUT    /api/auth/me
✓ POST   /api/auth/logout
✓ POST   /api/auth/login
✓ GET    /api/auth/is-authenticated
```

### 2. Entity CRUD (16 entities)
Each entity needs standard operations: **list, filter, create, update, delete**

| Entity | Priority | Endpoints | Used In |
|--------|----------|-----------|---------|
| **Listing** | 🔴 Critical | 5 | 40+ pages |
| **BlogPost** | 🟠 High | 5 | 10+ pages |
| **Lead** | 🟠 High | 5 | 8 pages |
| **Message** | 🟠 High | 5 | 5 pages |
| **Review** | 🟡 Medium | 5 | 3 pages |
| **Favorite** | 🟡 Medium | 5 | 5 pages |
| **Job** | 🟡 Medium | 5 | 6 pages |
| **Coupon** | 🟡 Medium | 5 | 4 pages |
| **UserProject** | 🟡 Medium | 5 | 7 pages |
| **ProjectBid** | 🟡 Medium | 5 | 3 pages |
| **Transaction** | 🟢 Low | 5 | 4 pages |
| **Customer** | 🟢 Low | 5 | 2 pages |
| **Project** | 🟢 Low | 3 | 3 pages |
| **Franchise** | 🟢 Low | 5 | 3 pages |
| **ServiceCard** | 🟢 Low | 4 | 1 page |

### 3. Integration APIs (4 endpoints)
```
✓ POST   /api/integrations/core/upload-file           (Used in 15+ pages)
✓ POST   /api/integrations/core/upload-private-file   (Used in 1 page)
✓ POST   /api/integrations/core/create-file-signed-url (Used in 1 page)
✓ POST   /api/integrations/core/send-email            (Used in 1 page)
```

### 4. Payment APIs (5 endpoints)
```
✓ POST   /api/payments/charge-lead-fee           ($5 customer charge)
✓ POST   /api/payments/charge-provider-lead-fee  ($5 provider charge)
✓ POST   /api/payments/refund-lead-fee           (Refund if declined)
✓ POST   /api/payments/charge-bid-fee            ($10 bid fee)
✓ POST   /api/payments/process-transaction       (Main payment processing)
```

---

## 🎯 Implementation Phases

### Phase 1: MVP (Week 1-2)
**Goal:** Get basic directory functionality working

**APIs Needed:**
- [ ] Authentication (me, updateMe, logout)
- [ ] Listing (CRUD operations)
- [ ] File Upload integration
- [ ] Basic filtering

**Pages Unlocked:** Directory, ListingDetail, Profile, Account

---

### Phase 2: Business Features (Week 3-4)
**Goal:** Enable business-customer interactions

**APIs Needed:**
- [ ] Lead Entity (service requests)
- [ ] Message Entity (contact forms)
- [ ] Review Entity (business reviews)
- [ ] Favorite Entity (save businesses)
- [ ] Email Integration

**Pages Unlocked:** FindContractor, RequestService, Messages, Favorites, Reviews

---

### Phase 3: Content & Jobs (Week 5-6)
**Goal:** Add content marketing and hiring features

**APIs Needed:**
- [ ] BlogPost Entity
- [ ] Job Entity
- [ ] Coupon Entity
- [ ] Payment APIs (basic)

**Pages Unlocked:** TheLocal, BlogPost, Jobs, Coupons, ManageBlog, ManageJobs

---

### Phase 4: Marketplace (Week 7-8)
**Goal:** Enable project planning and bidding

**APIs Needed:**
- [ ] Project & UserProject
- [ ] ProjectBid
- [ ] Transaction Entity
- [ ] Customer Entity
- [ ] Payment processing (full)

**Pages Unlocked:** Projects, LocalProjects, MyContractors, MyCustomers

---

### Phase 5: Premium Features (Week 9-10)
**Goal:** Add advanced business tools

**APIs Needed:**
- [ ] Franchise Entity
- [ ] ServiceCard Entity
- [ ] Gift Cards (in Listing schema)
- [ ] Subscriptions (in Listing schema)
- [ ] Surveys (in Listing schema)

**Pages Unlocked:** All management pages, premium features

---

## 📁 Entity Schemas

All entity schemas are defined in the `entities/` folder:

```
entities/
├── Lsting.json          (Main business listings - 224 lines)
├── BlogPost.json        (Blog/content system)
├── Review.json          (Customer reviews)
├── Message.json         (Contact messages)
├── Job.json             (Job postings)
├── Coupon.json          (Deals/offers)
├── Lead.json            (Service requests - 134 lines)
├── Customer.json        (CRM system)
├── Transaction.json     (Payment tracking - 117 lines)
├── Project.json         (Project templates)
├── UserProject.json     (User's projects - 110 lines)
├── ProjectBid.json      (Contractor bids)
├── Franchise.json       (Franchise opportunities)
├── Favourite.json       (Saved businesses)
└── ServiceCard.json     (Real-time job updates)
```

---

## 🔄 Current Implementation Status

### ✅ Already Using Real Base44 SDK
- `ContactUs.jsx` - Email integration
- `ProjectDetail.jsx` - Full entity operations

### ❌ Still Using Mock Data (LocalBase44)
- All other 58+ pages

### 🔧 Configuration Files
- `src/api/base44Client.js` - Base44 SDK client (configured)
- `src/api/entities.js` - Entity exports
- `src/api/integrations.js` - Integration exports
- `src/components/localBase44.jsx` - Mock implementation (to be removed)

---

## 💾 Database Structure

### Collections Needed (MongoDB/Base44)

1. **users** - User accounts
2. **listings** - Business listings
3. **blog_posts** - Blog content
4. **reviews** - Business reviews
5. **messages** - Contact messages
6. **favorites** - Saved items
7. **jobs** - Job postings
8. **coupons** - Deals/offers
9. **leads** - Service requests
10. **customers** - CRM data
11. **transactions** - Payment records
12. **projects** - Project templates
13. **user_projects** - User's projects
14. **project_bids** - Contractor bids
15. **franchises** - Franchise opportunities
16. **service_cards** - Job updates

### Key Indexes Needed
```javascript
listings: { created_by, directory_type, state, city, category }
blog_posts: { author_company, published, published_date }
reviews: { listing_id, created_date }
messages: { listing_id, created_date }
leads: { listing_id, customer_email, status }
jobs: { listing_id, active, created_date }
favorites: { created_by }
user_projects: { customer_email, posted_to_local }
project_bids: { user_project_id, provider_email }
```

---

## 🔐 Security Requirements

### Must Have
1. **JWT Authentication** - Token-based auth
2. **Row-Level Security** - Users can only access their data
3. **Input Validation** - Sanitize all inputs
4. **Rate Limiting** - Prevent abuse (100 req/min per user)
5. **File Upload Security** - Virus scanning, type validation
6. **HTTPS Only** - All API calls encrypted
7. **CORS Configuration** - Proper origin restrictions

### Authorization Rules
```javascript
// Example authorization logic
Listing.update -> Only created_by can update
Message.read -> Only listing owner can read
Lead.read -> Only listing owner OR customer can read
UserProject.update -> Only project owner can update
Transaction.read -> Only provider OR customer can read
```

---

## 💰 Payment Integration Details

### Stripe Integration Required

**Customer Charges:**
- Lead Fee: $5 (when submitting service request)
- Transaction Payment: Variable (when paying for service)
- Split Payments: Support 2 or 3 installments

**Provider Charges:**
- Lead Acceptance Fee: $5 (when accepting a lead)
- Project Bid Fee: $10 (when submitting a bid)
- Platform Fee: 3% of transactions ≥$500

**Refund Logic:**
- Customer refund if provider declines lead
- Bid fee kept if bid awarded, refunded if rejected

### Payment Flow Example
```
1. Customer submits service request
   → Charge $5 lead fee

2. System shows providers (3-10)
   → Each provider sees the lead

3. Provider accepts lead
   → Charge provider $5
   → Refund other providers if they paid

4. Provider declines lead
   → Refund customer $5
   → Lead goes to next provider
```

---

## 📊 File Upload Requirements

### Public Files (CDN)
**Used for:** Logos, images, videos, blog images
**Max Sizes:**
- Images: 5MB
- Videos: 50MB
- Documents: 10MB

**Pages Using Upload:**
ManageMedia, ManageCoupons, ManageBlog, CreateBlogPost, EditBlogPost, ManageTeam, MyPersonalProfile, ManageAutoDealers, ManageRealEstate, etc.

### Private Files (Secure Storage)
**Used for:** Business documents, notes, customer files
**Access:** Signed URLs with expiration
**Page:** ManageNotesFiles

---

## 🧪 Testing Requirements

### Unit Tests
- [ ] Authentication flow
- [ ] Each entity CRUD operation
- [ ] File upload handling
- [ ] Payment processing (sandbox)
- [ ] Email sending

### Integration Tests
- [ ] User registration → Create listing → Upload media
- [ ] Customer → Submit lead → Provider accepts → Payment
- [ ] Project creation → Bidding → Award → Transaction

### E2E Tests
- [ ] Complete service request flow
- [ ] Business listing management
- [ ] Blog post creation and publishing
- [ ] Job posting and application

---

## 🚀 Deployment Checklist

### Environment Variables
```bash
# Base44 Configuration
BASE44_APP_ID=your_app_id
BASE44_API_KEY=your_api_key

# Stripe Configuration
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...

# Email Configuration
SENDGRID_API_KEY=your_key
FROM_EMAIL=noreply@golocal.com

# Storage Configuration
AWS_S3_BUCKET=your_bucket
AWS_ACCESS_KEY=your_key
AWS_SECRET_KEY=your_secret

# App Configuration
API_BASE_URL=https://api.golocal.com
FRONTEND_URL=https://golocal.com
```

### Production Checklist
- [ ] All API endpoints deployed and tested
- [ ] Database indexes created
- [ ] CDN configured for file uploads
- [ ] Stripe webhook endpoints configured
- [ ] Email templates created
- [ ] Rate limiting enabled
- [ ] Error monitoring setup (Sentry)
- [ ] Backup strategy implemented
- [ ] SSL certificates configured
- [ ] CORS policies set

---

## 📞 Support & Next Steps

### Migration Steps
1. Review `API_REQUIREMENTS.md` for detailed endpoint specs
2. Implement Phase 1 APIs
3. Update imports from `localBase44` to `base44Client`
4. Test each page after migration
5. Deploy and monitor

### Questions to Answer
- Which database will you use? (MongoDB, PostgreSQL, Base44 built-in?)
- Which payment processor? (Stripe recommended)
- Which email service? (SendGrid, AWS SES, Base44 built-in?)
- Which file storage? (AWS S3, Cloudinary, Base44 built-in?)

---

## 📈 Expected Performance

### API Response Times (Target)
- Authentication: <100ms
- List/Filter: <200ms
- Create/Update: <300ms
- File Upload: <2s (depending on size)
- Email Send: <500ms

### Database Queries
- Use indexes for all filter operations
- Implement pagination (max 100 items per request)
- Cache frequently accessed data (listing details)

---

**Total Implementation Time Estimate:** 8-10 weeks for full production deployment

**See `API_REQUIREMENTS.md` for complete technical specifications.**
