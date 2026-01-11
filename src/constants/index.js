/**
 * Global Constants for Go Local Application
 * Backend: Laravel + MySQL
 */

// ============================================================================
// API Configuration
// ============================================================================

/**
 * Backend Base URL
 * The root URL of the backend server
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * Base API URL
 * Change this based on environment
 * Default: Laravel backend on port 8000
 */
export const API_URL = import.meta.env.VITE_API_URL || `${API_BASE_URL}/api`;

/**
 * API Timeout (milliseconds)
 */
export const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    UPDATE_ME: '/auth/me',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  ENTITIES: {
    LISTING: '/listings',
    BLOG_POST: '/blog-posts',
    REVIEW: '/reviews',
    FAVORITE: '/favorites',
    COUPON: '/coupons',
    MESSAGE: '/messages',
    JOB: '/jobs',
    FRANCHISE: '/franchises',
    LEAD: '/leads',
    CUSTOMER: '/customers',
    TRANSACTION: '/transactions',
    PROJECT: '/projects',
    USER_PROJECT: '/user-projects',
    PROJECT_BID: '/project-bids',
    SERVICE_CARD: '/service-cards',
  },
  UPLOAD: {
    FILE: '/upload/file',
    IMAGE: '/upload/image',
    VIDEO: '/upload/video',
    DOCUMENT: '/upload/document',
    PRIVATE_FILE: '/upload/private',
  },
  EMAIL: {
    SEND: '/email/send',
    CONTACT: '/email/contact',
  },
  PAYMENTS: {
    CHARGE_LEAD_FEE: '/payments/lead-fee',
    CHARGE_PROVIDER_LEAD_FEE: '/payments/provider-lead-fee',
    REFUND_LEAD_FEE: '/payments/refund-lead-fee',
    CHARGE_BID_FEE: '/payments/bid-fee',
    PROCESS_TRANSACTION: '/payments/transaction',
    PAYMENT_METHODS: '/payments/methods',
    PAYMENT_INTENT: '/payments/intent',
  },
};

// ============================================================================
// Directory Configuration
// ============================================================================

/**
 * Directory Types
 */
export const DIRECTORY_TYPES = {
  BUSINESS: 'business',
  AI: 'ai',
  HELP: 'help',
  LOCAL: 'local',
};

/**
 * Directory Colors
 */
export const DIRECTORY_COLORS = {
  business: '#3F51B5',
  ai: '#E91E63',
  help: '#00BCD4',
  local: '#FF9800',
};

// ============================================================================
// Business Types
// ============================================================================

/**
 * Available Business Types
 */
export const BUSINESS_TYPES = [
  'Home Services',
  'Construction & Home Improvement',
  'Real Estate & Property Management',
  'Marketing & Advertising',
  'Consulting & Coaching',
  'Media & Photography',
  'Web Development & Design',
  'Healthcare & Wellness',
  'Automotive',
  'Legal Services',
  'Financial Services',
  'Education & Training',
  'Food & Beverage',
  'Retail',
  'Entertainment & Events',
  'Non-Profit & Community',
];

// ============================================================================
// Payment Configuration
// ============================================================================

/**
 * Payment Fees
 */
export const PAYMENT_FEES = {
  LEAD_CUSTOMER_FEE: 5, // $5 customer charge for submitting service request
  LEAD_PROVIDER_FEE: 5, // $5 provider charge for accepting lead
  BID_FEE: 10, // $10 bid fee for submitting project bid
  PLATFORM_FEE_PERCENTAGE: 3, // 3% platform fee for transactions >= $500
  PLATFORM_FEE_THRESHOLD: 500, // Minimum transaction amount for platform fee
};

/**
 * Payment Methods
 */
export const PAYMENT_METHODS = [
  'Cash',
  'Credit Card',
  'Debit Card',
  'PayPal',
  'Venmo',
  'Zelle',
  'Financing Available',
  'Cryptocurrency',
  'Check',
  'Wire Transfer',
];

/**
 * Payment Split Options
 */
export const PAYMENT_SPLIT_OPTIONS = {
  FULL: 'full',
  SPLIT_2: 'split_2',
  SPLIT_3: 'split_3',
};

// ============================================================================
// Status Enums
// ============================================================================

/**
 * Lead Status
 */
export const LEAD_STATUS = {
  PENDING: 'pending',
  PROVIDER_SELECTED: 'provider_selected',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  COMPLETED: 'completed',
};

/**
 * Transaction Status
 */
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  COMPLETED: 'completed',
  REFUNDED: 'refunded',
};

/**
 * Project Status
 */
export const PROJECT_STATUS = {
  PLANNING: 'planning',
  ACTIVE: 'active',
  COMPLETED: 'completed',
};

/**
 * Bid Status
 */
export const BID_STATUS = {
  PENDING: 'pending',
  AWARDED: 'awarded',
  REJECTED: 'rejected',
};

/**
 * Job Types
 */
export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Temporary',
  'Internship',
];

/**
 * Service Area Types
 */
export const SERVICE_AREA_TYPES = {
  LOCAL: 'local',
  REGIONAL: 'regional',
  NATIONAL: 'national',
};

// ============================================================================
// Blog & Content
// ============================================================================

/**
 * Blog Categories
 */
export const BLOG_CATEGORIES = [
  'Business Tips',
  'Community News',
  'Success Stories',
  'Industry Insights',
  'Product Updates',
  'Customer Stories',
  'How-To Guides',
  'Company News',
  'Events',
];

// ============================================================================
// Classifieds
// ============================================================================

/**
 * Classifieds Categories
 */
export const CLASSIFIEDS_CATEGORIES = [
  { id: 'all', name: 'All Categories', icon: '🏷️', color: '#9C27B0' },
  { id: 'for-sale', name: 'For Sale', icon: '💰', color: '#4CAF50' },
  { id: 'vehicles', name: 'Vehicles', icon: '🚗', color: '#2196F3' },
  { id: 'real-estate', name: 'Real Estate', icon: '🏠', color: '#FF5722' },
  { id: 'jobs', name: 'Jobs', icon: '💼', color: '#3F51B5' },
  { id: 'services', name: 'Services', icon: '🛠️', color: '#FF9800' },
  { id: 'community', name: 'Community', icon: '👥', color: '#00BCD4' },
  { id: 'pets', name: 'Pets', icon: '🐾', color: '#795548' },
  { id: 'free-stuff', name: 'Free Stuff', icon: '🎁', color: '#4CAF50' },
  { id: 'housing', name: 'Housing', icon: '🏘️', color: '#9C27B0' },
];

// ============================================================================
// File Upload
// ============================================================================

/**
 * File Upload Configuration
 */
export const FILE_UPLOAD = {
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_VIDEO_SIZE: 50 * 1024 * 1024, // 50MB
  MAX_DOCUMENT_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/mov', 'video/avi'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf'],
  MAX_IMAGES_PER_LISTING: 3,
  MAX_VIDEOS_PER_LISTING: 3,
};

// ============================================================================
// Pagination & Limits
// ============================================================================

/**
 * Pagination Defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// ============================================================================
// Validation
// ============================================================================

/**
 * Validation Rules
 */
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 5000,
  MIN_COMPANY_NAME_LENGTH: 2,
  MAX_COMPANY_NAME_LENGTH: 100,
  PHONE_REGEX: /^[\d\s\-\+\(\)]+$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  URL_REGEX: /^https?:\/\/.+/,
  ZIP_CODE_REGEX: /^\d{5}(-\d{4})?$/,
};

// ============================================================================
// Rating & Reviews
// ============================================================================

/**
 * Rating Configuration
 */
export const RATING = {
  MIN_RATING: 1,
  MAX_RATING: 5,
  MAX_REVIEW_IMAGES: 3,
};

// ============================================================================
// Coupon Configuration
// ============================================================================

/**
 * Discount Types
 */
export const DISCOUNT_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED_AMOUNT: 'fixed_amount',
  BUY_ONE_GET_ONE: 'buy_one_get_one',
  FREE_SERVICE: 'free_service',
};

/**
 * Coupon Scope
 */
export const COUPON_SCOPE = {
  LOCAL: 'local',
  NATIONAL: 'national',
};

// ============================================================================
// Project Configuration
// ============================================================================

/**
 * Project Difficulty Levels
 */
export const PROJECT_DIFFICULTY = {
  EASY: 'Easy',
  MODERATE: 'Moderate',
  ADVANCED: 'Advanced',
};

// ============================================================================
// Local Storage Keys
// ============================================================================

/**
 * Local Storage Keys
 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme',
  LANGUAGE: 'language',
  LOCAL_DB: 'base44_local_db',
};

// ============================================================================
// App Configuration
// ============================================================================

/**
 * App Information
 */
export const APP_INFO = {
  NAME: 'Go Local',
  VERSION: '1.0.0',
  DESCRIPTION: 'Connect with local businesses and services',
  SUPPORT_EMAIL: 'support@golocal.com',
  CONTACT_EMAIL: 'info@golocal.com',
};

/**
 * Social Media Links
 */
export const SOCIAL_MEDIA_PLATFORMS = [
  { name: 'Facebook', key: 'facebook', icon: 'Facebook' },
  { name: 'Instagram', key: 'instagram', icon: 'Instagram' },
  { name: 'Twitter', key: 'twitter', icon: 'Twitter' },
  { name: 'LinkedIn', key: 'linkedin', icon: 'Linkedin' },
  { name: 'YouTube', key: 'youtube', icon: 'Youtube' },
  { name: 'TikTok', key: 'tiktok', icon: 'Video' },
  { name: 'Pinterest', key: 'pinterest', icon: 'Image' },
  { name: 'Yelp', key: 'yelp', icon: 'Star' },
];

// ============================================================================
// Date & Time
// ============================================================================

/**
 * Date Format
 */
export const DATE_FORMAT = {
  SHORT: 'MMM DD, YYYY',
  LONG: 'MMMM DD, YYYY',
  WITH_TIME: 'MMM DD, YYYY hh:mm A',
  ISO: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
};

// ============================================================================
// Error Messages
// ============================================================================

/**
 * Common Error Messages
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  FILE_TOO_LARGE: 'File size exceeds the maximum allowed size.',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a supported file.',
};

// ============================================================================
// Success Messages
// ============================================================================

/**
 * Common Success Messages
 */
export const SUCCESS_MESSAGES = {
  SAVED: 'Changes saved successfully!',
  CREATED: 'Created successfully!',
  UPDATED: 'Updated successfully!',
  DELETED: 'Deleted successfully!',
  UPLOADED: 'File uploaded successfully!',
  EMAIL_SENT: 'Email sent successfully!',
};

// ============================================================================
// Default Values
// ============================================================================

/**
 * Default Values
 */
export const DEFAULTS = {
  COUNTRY: 'USA',
  CURRENCY: 'USD',
  CURRENCY_SYMBOL: '$',
  TIMEZONE: 'America/New_York',
  LANGUAGE: 'en',
};

// ============================================================================
// Routes
// ============================================================================

/**
 * Application Routes
 */
export const ROUTES = {
  HOME: '/',
  DIRECTORY: '/directory',
  LISTING_DETAIL: '/listing-detail',
  PROFILE: '/profile',
  ACCOUNT: '/account',
  MESSAGES: '/messages',
  FAVORITES: '/favorites',
  PROJECTS: '/projects',
  LOCAL_PROJECTS: '/local-projects',
  FIND_CONTRACTOR: '/find-contractor',
  SERVICE_PROVIDERS: '/service-providers',
  JOBS: '/jobs',
  COUPONS: '/coupons',
  THE_LOCAL: '/the-local',
  BLOG_POST: '/blog-post',
  AUTOS: '/autos',
  REAL_ESTATE: '/real-estate',
  YARD_SALES: '/yard-sales',
  CLASSIFIEDS: '/classifieds',
  HELP: '/help',
  CONTACT_US: '/contact-us',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS_OF_SERVICE: '/terms-of-service',
  TERMS_OF_USE: '/terms-of-use',
};

export default {
  API_URL,
  API_TIMEOUT,
  API_ENDPOINTS,
  DIRECTORY_TYPES,
  DIRECTORY_COLORS,
  BUSINESS_TYPES,
  PAYMENT_FEES,
  PAYMENT_METHODS,
  PAYMENT_SPLIT_OPTIONS,
  LEAD_STATUS,
  TRANSACTION_STATUS,
  PROJECT_STATUS,
  BID_STATUS,
  JOB_TYPES,
  SERVICE_AREA_TYPES,
  BLOG_CATEGORIES,
  CLASSIFIEDS_CATEGORIES,
  FILE_UPLOAD,
  PAGINATION,
  VALIDATION,
  RATING,
  DISCOUNT_TYPES,
  COUPON_SCOPE,
  PROJECT_DIFFICULTY,
  STORAGE_KEYS,
  APP_INFO,
  SOCIAL_MEDIA_PLATFORMS,
  DATE_FORMAT,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  DEFAULTS,
  ROUTES,
};
