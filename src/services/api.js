// API Configuration - Force port 5000 for MongoDB backend
const API_BASE_URL =`${import.meta.env.VITE_API_URL}`;

// Function to get fresh Clerk token
const getClerkToken = async () => {
  try {
    // Try to get fresh token from Clerk session
    if (window.Clerk && window.Clerk.session) {
      const freshToken = await window.Clerk.session.getToken();
      if (freshToken) {
        console.log('🔄 Got fresh Clerk token');
        // Update localStorage with fresh token
        localStorage.setItem('clerk_token', freshToken);
        if (localStorage.getItem('cinema_admin_token')) {
          localStorage.setItem('cinema_admin_token', freshToken);
        }
        return freshToken;
      }
    }
  } catch (error) {
    console.warn('⚠️ Could not get fresh Clerk token:', error);
  }
  return null;
};

// API Client class
class ApiClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    console.log('API Request to:', url);
    const config = {
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      ...options,
    };

    // Check if admin is logged in
    const adminToken = localStorage.getItem('cinema_admin_token');
    
    let token;
    
    if (adminToken) {
      // If admin token exists, use it (admin has priority)
      token = adminToken;
      console.log('🔑 Using Admin token');
    } else {
      // Try to get fresh Clerk token for regular users
      const freshToken = await getClerkToken();
      
      // Use fresh token or fallback to stored tokens
      token = freshToken ||
              localStorage.getItem('clerk_token') ||
              localStorage.getItem('cinema_user_token') || 
              localStorage.getItem('user_token');
      console.log('🔑 Using User token');
    }
    
    console.log('🔑 Token found:', token ? 'Yes' : 'No');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Authorization header set');
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        // Try to get error details from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          }
          if (errorData.errors) {
            errorMessage += ' - ' + errorData.errors.join(', ');
          }
          console.log('❌ Backend error details:', errorData);
        } catch (e) {
          console.log('❌ Could not parse error response');
        }
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // Upload file
  async upload(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      headers: {
        'ngrok-skip-browser-warning': 'true',
      }, // Let browser set content-type for FormData (don't set Content-Type)
    });
  }
}

export const apiClient = new ApiClient();