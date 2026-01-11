# Entity Schema Normalization Summary

This document outlines the normalization changes applied to all entity schemas to achieve Third Normal Form (3NF).

## Normalization Principles Applied

1. **Eliminated Transitive Dependencies**: Removed fields that depend on other non-key fields
2. **Proper Foreign Key References**: Replaced duplicated entity data with foreign key references
3. **Array Normalization**: Extracted array fields into separate junction/child tables
4. **Consistent Naming**: Used `<table>_id` convention for all foreign keys

## Key Changes by Entity

### Core Entities

#### User.json (NEW)
- Created core user entity for authentication and profiles
- Referenced by: Listing, BlogPost, Review, UserProject, Favourite

#### Listing.json
- **Added**: `user_id` (owner reference)
- **Removed arrays** → Normalized tables:
  - `images` → ListingImage.json
  - `videos` → ListingVideo.json
  - `service_counties` → ListingServiceCounty.json
  - `service_cities` → ListingServiceCity.json
  - `services_offered` → ListingService.json
  - `team_members` → ListingTeamMember.json
  - `social_media` → ListingSocialMedia.json
  - `additional_locations` → ListingLocation.json
  - `business_details` → ListingBusinessDetail.json

### Child Entities (Normalized)

#### Favourite.json
- **Removed**: `company_name`, `category`, `logo_url`
- **Added**: `user_id`
- **Rationale**: Company details come from `listing_id` → listings table

#### Coupon.json
- **Removed**: `company_name`
- **Rationale**: Get company name via `listing_id` → listings table

#### Job.json
- **Removed**: `company_name`
- **Rationale**: Get company name via `listing_id` → listings table

#### Message.json
- **Removed**: `company_name`
- **Rationale**: Get company name via `listing_id` → listings table

#### Review.json
- **Removed**: `company_name`, `images` array
- **Added**: `user_id` (optional, for authenticated reviews)
- **Rationale**: 
  - Company name from `listing_id` → listings
  - Images normalized to ReviewImage.json

#### Lead.json
- **Removed**: `company_name`, `available_providers` array
- **Rationale**:
  - Company name from `listing_id` → listings
  - Available providers normalized to LeadProvider.json

#### Franchise.json
- **Removed**: `company_name`
- **Rationale**: Get company name via `listing_id` → listings table

#### ServiceCard.json
- **Removed**: `company_name`, `customer_name`, `materials_used` array
- **Rationale**:
  - Company name from `listing_id` → listings
  - Customer name from `customer_id` → customers
  - Materials normalized to ServiceCardMaterial.json

#### Customer.json
- **Removed**: `company_name`
- **Rationale**: Get company name via `listing_id` → listings table

#### BlogPost.json
- **Removed**: `author_company`, `author_name`, `tags` array
- **Added**: `user_id`, `listing_id` (optional)
- **Rationale**:
  - Author info from `user_id` → users
  - Company context from optional `listing_id` → listings
  - Tags normalized to BlogPostTag.json

#### ProjectBid.json
- **Removed**: `project_title`, `company_name`, `provider_email`, `customer_email`
- **Rationale**:
  - Project title from `user_project_id` → user_projects
  - Company/provider info from `listing_id` → listings

#### Transaction.json
- **Removed**: `company_name`, `customer_name`
- **Rationale**:
  - Company name from `listing_id` → listings
  - Customer name from `customer_id` → customers

#### UserProject.json
- **Removed**: `customer_name`, `customer_email`, `awarded_to`, `checklist` array, `saved_providers` array
- **Added**: `user_id`
- **Rationale**:
  - Customer info from `user_id` → users
  - Awarded company from `winning_bid_id` → project_bids → listing
  - Checklist normalized to UserProjectChecklistItem.json
  - Saved providers normalized to UserProjectSavedProvider.json

#### Project.json
- **Removed arrays** → Normalized tables:
  - `steps` → ProjectStep.json
  - `business_types` → ProjectBusinessType.json
  - `categories` → ProjectCategory.json
  - `suggested_services` → ProjectSuggestedService.json

## New Normalized Child Tables

### Listing-related:
1. **ListingImage.json** - Gallery images with captions and sort order
2. **ListingVideo.json** - Video URLs with duration limits
3. **ListingServiceCity.json** - Cities serviced
4. **ListingServiceCounty.json** - Counties serviced
5. **ListingService.json** - Services offered with pricing
6. **ListingTeamMember.json** - Team member profiles
7. **ListingSocialMedia.json** - Social media profiles by platform
8. **ListingLocation.json** - Additional business locations
9. **ListingBusinessDetail.json** - Type-specific key-value details

### Project-related:
10. **ProjectStep.json** - Step-by-step guides with ordering
11. **ProjectBusinessType.json** - Relevant business types
12. **ProjectCategory.json** - Relevant categories
13. **ProjectSuggestedService.json** - Suggested services/products

### UserProject-related:
14. **UserProjectChecklistItem.json** - Checklist items with completion status
15. **UserProjectSavedProvider.json** - Saved providers for a project

### Other:
16. **ReviewImage.json** - Review images with captions
17. **LeadProvider.json** - Available providers shown for each lead
18. **BlogPostTag.json** - Blog post tags
19. **ServiceCardMaterial.json** - Materials used in service cards

## Benefits of Normalization

1. **Data Integrity**: Single source of truth for entity data (e.g., company names)
2. **Consistency**: Updates to company name in listings automatically reflect everywhere
3. **Storage Efficiency**: No duplicated data across tables
4. **Flexibility**: Easy to add new fields to core entities without updating child tables
5. **Query Optimization**: Proper indexes on foreign keys improve join performance
6. **Referential Integrity**: Database-level constraints ensure data validity

## Migration Strategy

When implementing these changes in migrations:

1. Create new normalized child tables first
2. Backfill data from denormalized fields (where they exist)
3. Add foreign key constraints
4. Drop denormalized columns from parent tables
5. Update models to use relationships instead of direct fields
6. Update API resources to eager-load relationships
7. Update controllers to handle nested creation/updates

## Metadata Convention

All normalized foreign keys include a `_normalized` metadata field explaining:
- What table they reference
- What denormalized fields they replace
- How to retrieve the original data via relationships
