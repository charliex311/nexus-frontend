/**
 * Integrations API
 * Provides backward-compatible exports for file upload and email services
 * Based on /api-documentation/API_INTEGRATION_3.md
 */

import { fileUploadService, emailService, integrationsService } from '@/services/integrations';

// Core integrations object for backward compatibility
export const Core = {
  /**
   * Upload a public file
   * @param {Object} params
   * @param {File} params.file - The file to upload
   * @returns {Promise<{file_url: string}>}
   */
  UploadFile: async ({ file }) => {
    const result = await fileUploadService.uploadPublic(file);
    return { file_url: result.file_url };
  },
  
  /**
   * Upload a private file
   * @param {Object} params
   * @param {File} params.file - The file to upload
   * @returns {Promise<{file_id: string}>}
   */
  UploadPrivateFile: async ({ file }) => {
    const result = await fileUploadService.uploadPrivate(file);
    return { file_id: result.file_id };
  },
  
  /**
   * Create a signed URL for a private file
   * @param {Object} params
   * @param {string} params.file_id - The file ID
   * @param {number} params.expires_in - Expiration time in seconds
   * @returns {Promise<{signed_url: string}>}
   */
  CreateFileSignedUrl: async ({ file_id, expires_in = 3600 }) => {
    return fileUploadService.createSignedUrl(file_id, expires_in);
  },
  
  /**
   * Send an email
   * @param {Object} params - Email data (to, subject, body, etc.)
   * @returns {Promise<Object>}
   */
  SendEmail: async (params) => {
    return emailService.send(params);
  },
  
  /**
   * Send a templated email
   * @param {Object} params
   * @param {string} params.template - Template name
   * @param {string|string[]} params.to - Recipient(s)
   * @param {Object} params.data - Template data
   * @returns {Promise<Object>}
   */
  SendTemplatedEmail: async (params) => {
    return emailService.sendTemplated(params);
  },
  
  // Placeholder for LLM integration (not yet implemented in backend)
  InvokeLLM: async () => {
    console.warn('InvokeLLM is not implemented in the backend yet');
    return { response: 'LLM integration not available' };
  },
  
  // Placeholder for image generation (not yet implemented in backend)
  GenerateImage: async () => {
    console.warn('GenerateImage is not implemented in the backend yet');
    return { image_url: '' };
  },
  
  // Placeholder for file data extraction (not yet implemented in backend)
  ExtractDataFromUploadedFile: async () => {
    console.warn('ExtractDataFromUploadedFile is not implemented in the backend yet');
    return { data: {} };
  },
};

// Individual exports for direct imports
export const UploadFile = Core.UploadFile;
export const UploadPrivateFile = Core.UploadPrivateFile;
export const CreateFileSignedUrl = Core.CreateFileSignedUrl;
export const SendEmail = Core.SendEmail;
export const SendTemplatedEmail = Core.SendTemplatedEmail;
export const InvokeLLM = Core.InvokeLLM;
export const GenerateImage = Core.GenerateImage;
export const ExtractDataFromUploadedFile = Core.ExtractDataFromUploadedFile;

// Export the services for more advanced usage
export { fileUploadService, emailService, integrationsService };

// Default export for backward compatibility
export default { Core };
