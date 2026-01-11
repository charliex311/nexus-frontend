/**
 * Listing Service
 * Handles all API operations for business listings
 * Based on API_LISTING_SPECIFICATION.md
 */

import { api } from '@/utils/api';

export const listingService = {
  /**
   * Get all listings (paginated)
   * @param {Object} options - Query options
   * @param {string} options.sort - Sort field (prefix with - for desc)
   * @param {number} options.limit - Items per page (1-100)
   * @param {number} options.page - Page number
   * @returns {Promise<{success: boolean, data: Array, meta: Object}>}
   */
  async list({ sort = '-created_at', limit = 20, page = 1 } = {}) {
    const params = new URLSearchParams({ sort, limit: String(limit), page: String(page) });
    return await api.get(`/entities/listing?${params}`);
  },

  /**
   * Filter listings with advanced search
   * @param {Object} query - Filter criteria
   * @param {string} query.directory_type - business, ai, or help
   * @param {string} query.category - Category name
   * @param {string} query.business_type - Business type
   * @param {string} query.state - State abbreviation
   * @param {string} query.city - City name
   * @param {boolean} query.verified - Verified status
   * @param {boolean} query.is_service_provider - Service provider flag
   * @param {number} query.created_by - User ID who created listing
   * @param {string} query.search - Full-text search term
   * @param {Object} options - Pagination/sort options
   * @returns {Promise<{success: boolean, data: Array, meta: Object}>}
   */
  async filter(query = {}, options = {}) {
    const { sort = '-created_at', limit = 20, page = 1 } = options;
    
    // Clean query - remove null/undefined values
    const cleanQuery = {};
    Object.keys(query).forEach(key => {
      if (query[key] !== null && query[key] !== undefined && query[key] !== '' && query[key] !== 'all') {
        cleanQuery[key] = query[key];
      }
    });

    return await api.post('/entities/listing/filter', {
      query: cleanQuery,
      sort,
      limit,
      page
    });
  },

  /**
   * Get single listing by ID
   * @param {number} id - Listing ID
   * @returns {Promise<{success: boolean, data: Object}>}
   */
  async get(id) {
    return await api.get(`/entities/listing/${id}`);
  },

  /**
   * Create new listing
   * @param {Object} data - Listing data
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async create(data) {
    // Clean data - remove empty arrays and null values
    const cleanData = { ...data };
    
    // Remove empty nested arrays
    ['images', 'videos', 'services', 'team_members', 'service_counties', 
     'service_cities', 'locations', 'business_details'].forEach(field => {
      if (cleanData[field] && Array.isArray(cleanData[field]) && cleanData[field].length === 0) {
        delete cleanData[field];
      }
    });

    // Remove null/undefined values
    Object.keys(cleanData).forEach(key => {
      if (cleanData[key] === null || cleanData[key] === undefined || cleanData[key] === '') {
        delete cleanData[key];
      }
    });

    return await api.post('/entities/listing', cleanData);
  },

  /**
   * Update existing listing
   * @param {number} id - Listing ID
   * @param {Object} data - Updated listing data (partial or full)
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async update(id, data) {
    // Clean data similar to create
    const cleanData = { ...data };
    
    Object.keys(cleanData).forEach(key => {
      if (cleanData[key] === null || cleanData[key] === undefined || cleanData[key] === '') {
        delete cleanData[key];
      }
    });

    return await api.put(`/entities/listing/${id}`, cleanData);
  },

  /**
   * Delete listing
   * @param {number} id - Listing ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async delete(id) {
    return await api.delete(`/entities/listing/${id}`);
  },

  /**
   * Get user's own listings
   * @param {number} userId - User ID
   * @param {Object} options - Pagination options
   * @returns {Promise<{success: boolean, data: Array, meta: Object}>}
   */
  async getMyListings(userId, options = {}) {
    return await this.filter({ created_by: userId }, options);
  }
};

export default listingService;
