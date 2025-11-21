import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_URL}`;

// Function to get fresh Clerk token
const getClerkToken = async () => {
  try {
    if (window.Clerk && window.Clerk.session) {
      const freshToken = await window.Clerk.session.getToken();
      if (freshToken) {
        console.log('🔄 Got fresh Clerk token for API call');
        return freshToken;
      }
    }
  } catch (error) {
    console.warn('⚠️ Could not get fresh Clerk token:', error);
  }
  return null;
};

export const clerkAPI = {
  syncUser: async (token) => {
    console.log('🔵 clerkAPI.syncUser called with token:', token ? 'Present' : 'Missing');
    
    // Try to get fresh token if provided token might be expired
    const freshToken = await getClerkToken();
    const tokenToUse = freshToken || token;
    
    if (!tokenToUse) {
      throw new Error('No valid token available');
    }
    
    return axios.post(`${API_URL}/clerk/sync`, {}, {
      headers: {
        'Authorization': `Bearer ${tokenToUse}`,
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      }
    });
  },

  getProfile: async (token) => {
    const freshToken = await getClerkToken();
    const tokenToUse = freshToken || token;
    
    return axios.get(`${API_URL}/clerk/profile`, {
      headers: {
        'Authorization': `Bearer ${tokenToUse}`,
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      }
    });
  },

  updateProfile: async (token, userData) => {
    const freshToken = await getClerkToken();
    const tokenToUse = freshToken || token;
    
    return axios.put(`${API_URL}/clerk/profile`, userData, {
      headers: {
        'Authorization': `Bearer ${tokenToUse}`,
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      }
    });
  }
};

