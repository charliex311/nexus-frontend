import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68ff7f71642a955ea26a6e3c", 
  requiresAuth: true // Ensure authentication is required for all operations
});
