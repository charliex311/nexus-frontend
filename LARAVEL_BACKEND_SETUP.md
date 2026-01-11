# Laravel Backend Setup Guide for Go Local

## Overview
This document provides the setup guide for creating a Laravel backend with MySQL for the Go Local application.

---

## Prerequisites

- PHP >= 8.1
- Composer
- MySQL >= 8.0
- Node.js & NPM (for Laravel Mix/Vite)

---

## Initial Laravel Setup

```bash
# Create new Laravel project
composer create-project laravel/laravel go-local-api

cd go-local-api

# Install additional packages
composer require laravel/sanctum
composer require intervention/image
composer require stripe/stripe-php
composer require laravel/cashier

# Optional but recommended
composer require spatie/laravel-permission
composer require spatie/laravel-query-builder
```

---

## Database Configuration

### 1. Configure `.env`

```env
APP_NAME="Go Local API"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=go_local
DB_USERNAME=root
DB_PASSWORD=

# Sanctum
SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173

# Stripe
STRIPE_KEY=your_stripe_key
STRIPE_SECRET=your_stripe_secret

# Mail
MAIL_MAILER=smtp
MAIL_HOST=mailhog
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="noreply@golocal.com"
MAIL_FROM_NAME="${APP_NAME}"

# File Storage
FILESYSTEM_DISK=public
```

### 2. Run Migrations

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE go_local"

# Run Laravel migrations
php artisan migrate

# Publish Sanctum migrations
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

---

## Create Database Migrations

### Users Table (Extended)
```bash
php artisan make:migration add_profile_fields_to_users_table
```

```php
// database/migrations/xxxx_add_profile_fields_to_users_table.php
public function up()
{
    Schema::table('users', function (Blueprint $table) {
        $table->string('full_name')->nullable();
        $table->string('phone')->nullable();
        $table->text('address')->nullable();
        $table->string('city')->nullable();
        $table->string('state')->nullable();
        $table->string('zip')->nullable();
        $table->string('profile_picture')->nullable();
        $table->string('role')->default('user');
    });
}
```

### Listings Table
```bash
php artisan make:migration create_listings_table
```

```php
public function up()
{
    Schema::create('listings', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->string('company_name');
        $table->enum('directory_type', ['business', 'ai', 'help', 'local']);
        $table->string('business_type')->nullable();
        $table->string('category')->nullable();
        $table->text('description')->nullable();
        $table->string('country')->default('USA');
        $table->string('state')->nullable();
        $table->string('city')->nullable();
        $table->text('address')->nullable();
        $table->string('phone')->nullable();
        $table->string('email')->nullable();
        $table->string('website')->nullable();
        $table->string('logo_url')->nullable();
        $table->json('images')->nullable();
        $table->json('videos')->nullable();
        $table->text('hours')->nullable();
        $table->enum('service_area', ['local', 'regional', 'national'])->default('local');
        $table->json('service_counties')->nullable();
        $table->json('service_cities')->nullable();
        $table->string('service_radius')->nullable();
        $table->text('service_notes')->nullable();
        $table->json('services_offered')->nullable();
        $table->text('pricing_info')->nullable();
        $table->json('team_members')->nullable();
        $table->json('social_media')->nullable();
        $table->json('additional_locations')->nullable();
        $table->json('business_details')->nullable();
        $table->boolean('verified')->default(false);
        $table->boolean('is_service_provider')->default(false);
        $table->string('ein')->nullable();
        $table->boolean('certified_provider')->default(false);
        $table->timestamps();
        $table->softDeletes();
        
        // Indexes
        $table->index('user_id');
        $table->index('directory_type');
        $table->index('state');
        $table->index('city');
        $table->index('category');
    });
}
```

### Blog Posts Table
```bash
php artisan make:migration create_blog_posts_table
```

```php
public function up()
{
    Schema::create('blog_posts', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->string('title');
        $table->text('content');
        $table->text('excerpt')->nullable();
        $table->string('featured_image')->nullable();
        $table->string('author_company')->nullable();
        $table->string('author_name')->nullable();
        $table->string('category')->nullable();
        $table->json('tags')->nullable();
        $table->boolean('published')->default(false);
        $table->timestamp('published_date')->nullable();
        $table->timestamps();
        $table->softDeletes();
        
        $table->index('author_company');
        $table->index('published');
        $table->index('published_date');
    });
}
```

### Reviews Table
```bash
php artisan make:migration create_reviews_table
```

```php
public function up()
{
    Schema::create('reviews', function (Blueprint $table) {
        $table->id();
        $table->foreignId('listing_id')->constrained()->onDelete('cascade');
        $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
        $table->integer('rating');
        $table->text('review_text');
        $table->string('reviewer_name');
        $table->string('company_name');
        $table->json('images')->nullable();
        $table->timestamps();
        $table->softDeletes();
        
        $table->index('listing_id');
    });
}
```

### Similar migrations needed for:
- messages
- jobs
- coupons
- franchises
- leads
- customers
- transactions
- projects
- user_projects
- project_bids
- service_cards
- favorites

*(See API_REQUIREMENTS.md for complete schema definitions)*

---

## Create Models

```bash
php artisan make:model Listing
php artisan make:model BlogPost
php artisan make:model Review
php artisan make:model Message
php artisan make:model Job
php artisan make:model Coupon
php artisan make:model Franchise
php artisan make:model Lead
php artisan make:model Customer
php artisan make:model Transaction
php artisan make:model Project
php artisan make:model UserProject
php artisan make:model ProjectBid
php artisan make:model ServiceCard
php artisan make:model Favorite
```

### Example Model (Listing.php)

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Listing extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'user_id',
        'company_name',
        'directory_type',
        'business_type',
        'category',
        'description',
        'country',
        'state',
        'city',
        'address',
        'phone',
        'email',
        'website',
        'logo_url',
        'images',
        'videos',
        'hours',
        'service_area',
        'service_counties',
        'service_cities',
        'service_radius',
        'service_notes',
        'services_offered',
        'pricing_info',
        'team_members',
        'social_media',
        'additional_locations',
        'business_details',
        'verified',
        'is_service_provider',
        'ein',
        'certified_provider',
    ];

    protected $casts = [
        'images' => 'array',
        'videos' => 'array',
        'service_counties' => 'array',
        'service_cities' => 'array',
        'services_offered' => 'array',
        'team_members' => 'array',
        'social_media' => 'array',
        'additional_locations' => 'array',
        'business_details' => 'array',
        'verified' => 'boolean',
        'is_service_provider' => 'boolean',
        'certified_provider' => 'boolean',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    public function jobs()
    {
        return $this->hasMany(Job::class);
    }

    // Scopes
    public function scopeVerified($query)
    {
        return $query->where('verified', true);
    }

    public function scopeByDirectory($query, $type)
    {
        return $query->where('directory_type', $type);
    }
}
```

---

## Create Controllers

```bash
php artisan make:controller Api/AuthController
php artisan make:controller Api/ListingController --resource
php artisan make:controller Api/BlogPostController --resource
php artisan make:controller Api/ReviewController --resource
php artisan make:controller Api/UploadController
php artisan make:controller Api/EmailController
php artisan make:controller Api/PaymentController
```

### Example Controller (AuthController.php)

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'message' => 'Invalid credentials'
            ], 401);
        }

        $user = Auth::user();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    public function updateMe(Request $request)
    {
        $user = $request->user();
        
        $request->validate([
            'full_name' => 'sometimes|string|max:255',
            'phone' => 'sometimes|string|max:20',
            'address' => 'sometimes|string',
            'city' => 'sometimes|string|max:100',
            'state' => 'sometimes|string|max:100',
            'zip' => 'sometimes|string|max:20',
        ]);

        $user->update($request->all());

        return response()->json($user);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully'
        ]);
    }
}
```

### Example Resource Controller (ListingController.php)

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;

class ListingController extends Controller
{
    public function index(Request $request)
    {
        $query = Listing::query();

        // Filters
        if ($request->has('directory_type')) {
            $query->where('directory_type', $request->directory_type);
        }

        if ($request->has('state')) {
            $query->where('state', $request->state);
        }

        if ($request->has('city')) {
            $query->where('city', $request->city);
        }

        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        // Sorting
        if ($request->has('sort')) {
            $sortField = ltrim($request->sort, '-');
            $sortDirection = str_starts_with($request->sort, '-') ? 'desc' : 'asc';
            $query->orderBy($sortField, $sortDirection);
        } else {
            $query->latest();
        }

        // Pagination
        $limit = $request->get('limit', 20);
        $listings = $query->paginate($limit);

        return response()->json($listings);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'directory_type' => 'required|in:business,ai,help,local',
            'category' => 'required|string',
            // Add all other validation rules
        ]);

        $validated['user_id'] = $request->user()->id;

        $listing = Listing::create($validated);

        return response()->json($listing, 201);
    }

    public function show(Listing $listing)
    {
        return response()->json($listing->load(['reviews', 'jobs', 'coupons']));
    }

    public function update(Request $request, Listing $listing)
    {
        // Check authorization
        if ($listing->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'company_name' => 'sometimes|string|max:255',
            // Add validation rules
        ]);

        $listing->update($validated);

        return response()->json($listing);
    }

    public function destroy(Listing $listing)
    {
        $listing->delete();
        
        return response()->json(['message' => 'Deleted successfully']);
    }
}
```

---

## Setup Routes

```php
// routes/api.php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ListingController;
use App\Http\Controllers\Api\BlogPostController;
// ... other controllers

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/me', [AuthController::class, 'updateMe']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Resource routes
    Route::apiResource('listings', ListingController::class);
    Route::apiResource('blog-posts', BlogPostController::class);
    Route::apiResource('reviews', ReviewController::class);
    Route::apiResource('messages', MessageController::class);
    Route::apiResource('jobs', JobController::class);
    Route::apiResource('coupons', CouponController::class);
    Route::apiResource('franchises', FranchiseController::class);
    Route::apiResource('leads', LeadController::class);
    Route::apiResource('customers', CustomerController::class);
    Route::apiResource('transactions', TransactionController::class);
    Route::apiResource('projects', ProjectController::class);
    Route::apiResource('user-projects', UserProjectController::class);
    Route::apiResource('project-bids', ProjectBidController::class);
    Route::apiResource('service-cards', ServiceCardController::class);
    Route::apiResource('favorites', FavoriteController::class);

    // Upload routes
    Route::post('/upload/file', [UploadController::class, 'uploadFile']);
    Route::post('/upload/image', [UploadController::class, 'uploadImage']);
    Route::post('/upload/video', [UploadController::class, 'uploadVideo']);

    // Email routes
    Route::post('/email/send', [EmailController::class, 'send']);
    Route::post('/email/contact', [EmailController::class, 'contact']);

    // Payment routes
    Route::post('/payments/lead-fee', [PaymentController::class, 'chargeLeadFee']);
    Route::post('/payments/provider-lead-fee', [PaymentController::class, 'chargeProviderLeadFee']);
    Route::post('/payments/refund-lead-fee', [PaymentController::class, 'refundLeadFee']);
    Route::post('/payments/bid-fee', [PaymentController::class, 'chargeBidFee']);
    Route::post('/payments/transaction', [PaymentController::class, 'processTransaction']);
});
```

---

## CORS Configuration

```php
// config/cors.php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['http://localhost:5173', 'http://127.0.0.1:5173'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
```

---

## File Upload Setup

```php
// app/Http/Controllers/Api/UploadController.php

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;

class UploadController extends Controller
{
    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:5120', // 5MB
        ]);

        $file = $request->file('image');
        $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
        
        // Optimize image
        $image = Image::make($file);
        $image->resize(1200, null, function ($constraint) {
            $constraint->aspectRatio();
            $constraint->upsize();
        });
        
        $path = 'uploads/images/' . $filename;
        Storage::disk('public')->put($path, (string) $image->encode());

        return response()->json([
            'file_url' => Storage::url($path),
            'filename' => $filename,
        ]);
    }

    public function uploadFile(Request $request)
    {
        $request->validate([
            'file' => 'required|file|max:10240', // 10MB
        ]);

        $path = $request->file('file')->store('uploads/files', 'public');

        return response()->json([
            'file_url' => Storage::url($path),
        ]);
    }
}
```

---

## Running the Server

```bash
# Create storage link
php artisan storage:link

# Serve the application
php artisan serve

# API will be available at:
# http://localhost:8000/api
```

---

## Testing

```bash
# Create tests
php artisan make:test ListingTest
php artisan make:test AuthTest

# Run tests
php artisan test
```

---

## Production Deployment

1. Set `APP_DEBUG=false` in `.env`
2. Run `php artisan config:cache`
3. Run `php artisan route:cache`
4. Run `php artisan view:cache`
5. Setup queue workers for background jobs
6. Setup supervisor for queue monitoring
7. Configure nginx/Apache for production

---

## Next Steps

1. Implement all controllers based on API_REQUIREMENTS.md
2. Add request validation classes
3. Implement API resources for response formatting
4. Setup queues for email and notifications
5. Add Stripe payment processing
6. Implement rate limiting
7. Add API documentation (Swagger/OpenAPI)

See `API_REQUIREMENTS.md` for complete API specifications.
