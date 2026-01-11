/**
 * Listing Validation Utilities
 * Frontend validation helpers for listing forms
 */

/**
 * Validate listing data before submission
 * @param {Object} data - Listing data to validate
 * @returns {Object} { isValid: boolean, errors: Object }
 */
export function validateListingData(data) {
  const errors = {};

  // Required fields
  if (!data.company_name?.trim()) {
    errors.company_name = ['Company name is required'];
  } else if (data.company_name.length > 255) {
    errors.company_name = ['Company name must not exceed 255 characters'];
  }

  if (!data.directory_type) {
    errors.directory_type = ['Directory type is required'];
  } else if (!['business', 'ai', 'help'].includes(data.directory_type)) {
    errors.directory_type = ['Invalid directory type'];
  }

  if (!data.category?.trim()) {
    errors.category = ['Category is required'];
  } else if (data.category.length > 255) {
    errors.category = ['Category must not exceed 255 characters'];
  }

  // Email validation
  if (data.email && !isValidEmail(data.email)) {
    errors.email = ['Invalid email format'];
  }

  // Website validation
  if (data.website && !isValidURL(data.website)) {
    errors.website = ['Invalid website URL'];
  }

  // Description length
  if (data.description && data.description.length > 10000) {
    errors.description = ['Description must not exceed 10,000 characters'];
  }

  // Phone validation (basic)
  if (data.phone && data.phone.length > 50) {
    errors.phone = ['Phone number must not exceed 50 characters'];
  }

  // Validate nested arrays
  if (data.images && Array.isArray(data.images)) {
    if (data.images.length > 10) {
      errors.images = ['Maximum 10 images allowed'];
    }
    data.images.forEach((img, index) => {
      if (!img.image_url) {
        errors[`images.${index}.image_url`] = ['Image URL is required'];
      } else if (!isValidURL(img.image_url)) {
        errors[`images.${index}.image_url`] = ['Invalid image URL'];
      }
    });
  }

  if (data.videos && Array.isArray(data.videos)) {
    if (data.videos.length > 5) {
      errors.videos = ['Maximum 5 videos allowed'];
    }
    data.videos.forEach((video, index) => {
      if (!video.video_url) {
        errors[`videos.${index}.video_url`] = ['Video URL is required'];
      } else if (!isValidURL(video.video_url)) {
        errors[`videos.${index}.video_url`] = ['Invalid video URL'];
      }
    });
  }

  if (data.services && Array.isArray(data.services)) {
    data.services.forEach((service, index) => {
      if (!service.name?.trim()) {
        errors[`services.${index}.name`] = ['Service name is required'];
      }
      if (service.price !== undefined && service.price < 0) {
        errors[`services.${index}.price`] = ['Price must be 0 or greater'];
      }
      if (service.price && service.price > 999999.99) {
        errors[`services.${index}.price`] = ['Price must not exceed 999,999.99'];
      }
    });
  }

  if (data.team_members && Array.isArray(data.team_members)) {
    data.team_members.forEach((member, index) => {
      if (!member.name?.trim()) {
        errors[`team_members.${index}.name`] = ['Team member name is required'];
      }
    });
  }

  if (data.service_counties && Array.isArray(data.service_counties)) {
    data.service_counties.forEach((county, index) => {
      if (!county.county?.trim()) {
        errors[`service_counties.${index}.county`] = ['County name is required'];
      }
      if (!county.state?.trim()) {
        errors[`service_counties.${index}.state`] = ['State is required'];
      }
    });
  }

  if (data.service_cities && Array.isArray(data.service_cities)) {
    data.service_cities.forEach((city, index) => {
      if (!city.city?.trim()) {
        errors[`service_cities.${index}.city`] = ['City name is required'];
      }
      if (!city.state?.trim()) {
        errors[`service_cities.${index}.state`] = ['State is required'];
      }
    });
  }

  if (data.locations && Array.isArray(data.locations)) {
    data.locations.forEach((location, index) => {
      if (!location.location_name?.trim()) {
        errors[`locations.${index}.location_name`] = ['Location name is required'];
      }
    });
  }

  if (data.business_details && Array.isArray(data.business_details)) {
    data.business_details.forEach((detail, index) => {
      if (!detail.detail_type?.trim()) {
        errors[`business_details.${index}.detail_type`] = ['Detail type is required'];
      }
      if (!detail.detail_value?.trim()) {
        errors[`business_details.${index}.detail_value`] = ['Detail value is required'];
      }
    });
  }

  // Social media URLs validation
  if (data.social_media) {
    const socialFields = ['facebook', 'instagram', 'twitter', 'linkedin', 'youtube', 'tiktok', 'pinterest', 'yelp'];
    socialFields.forEach(field => {
      if (data.social_media[field] && !isValidURL(data.social_media[field])) {
        errors[`social_media.${field}`] = ['Invalid URL'];
      }
    });
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
export function isValidURL(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Sanitize HTML to prevent XSS
 * @param {string} html - HTML string to sanitize
 * @returns {string}
 */
export function sanitizeHTML(html) {
  if (!html) return '';
  
  // Remove script tags and dangerous attributes
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/on\w+\s*=\s*[^\s>]*/gi, '');
}

/**
 * Format phone number for display
 * @param {string} phone - Phone number to format
 * @returns {string}
 */
export function formatPhoneNumber(phone) {
  if (!phone) return '';
  
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX if 10 digits
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  // Format as +X (XXX) XXX-XXXX if 11 digits
  if (cleaned.length === 11) {
    return `+${cleaned[0]} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone;
}

/**
 * Auto-fix website URL (add https:// if missing)
 * @param {string} url - URL to fix
 * @returns {string}
 */
export function autoFixWebsiteURL(url) {
  if (!url) return '';
  
  const trimmed = url.trim();
  if (!trimmed) return '';
  
  // Already has protocol
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  
  // Add https://
  return `https://${trimmed}`;
}

/**
 * Validate file upload (client-side)
 * @param {File} file - File to validate
 * @param {Object} options - Validation options
 * @returns {Object} { isValid: boolean, error: string }
 */
export function validateFileUpload(file, options = {}) {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  } = options;

  if (!file) {
    return { isValid: false, error: 'No file selected' };
  }

  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / 1024 / 1024).toFixed(1);
    return { isValid: false, error: `File size must not exceed ${maxSizeMB}MB` };
  }

  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: `File type ${file.type} is not allowed` };
  }

  return { isValid: true, error: null };
}

/**
 * Get error message from API error response
 * @param {Object} error - Error object from API
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (!error) return 'An unknown error occurred';
  
  // Check for validation errors
  if (error.errors) {
    const messages = Object.entries(error.errors)
      .map(([field, msgs]) => {
        const fieldName = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        return `${fieldName}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`;
      });
    return messages.join('\n');
  }
  
  // Check for message property
  if (error.message) {
    return error.message;
  }
  
  // Default
  return 'An error occurred. Please try again.';
}

export default {
  validateListingData,
  isValidEmail,
  isValidURL,
  sanitizeHTML,
  formatPhoneNumber,
  autoFixWebsiteURL,
  validateFileUpload,
  getErrorMessage
};
