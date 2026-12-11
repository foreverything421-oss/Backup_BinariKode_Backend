import axios from 'axios';

const getBaseURL = () => {
  let url = import.meta.env.VITE_API_BASE_URL || '/api/v1';
  // Defensive guard: prepend https:// if protocol was omitted in environment variable
  if (url && !url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
    url = `https://${url}`;
  }
  return url;
};

const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true, // Send cookies on every request
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (for tenant header & future token refresh logic)
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const queryCollege = urlParams.get('college') || urlParams.get('collegeCode');
      if (queryCollege) {
        localStorage.setItem('collegeCode', queryCollege);
      }

      const storedCollegeCode =
        localStorage.getItem('collegeCode') ||
        sessionStorage.getItem('collegeCode');

      const isGlobalRequest = /^\/?(?:platform(?:\/|$)|auth\/login(?:\?|$))/.test(config.url || '');
      if (isGlobalRequest) {
        delete config.headers['X-College-Code'];
        delete config.headers['x-college-code'];
      } else if (storedCollegeCode && !config.headers['X-College-Code']) {
        config.headers['X-College-Code'] = storedCollegeCode;
      }

      // Dual-layer authentication defense: attach Bearer token if available
      const storedToken =
        localStorage.getItem('token') ||
        sessionStorage.getItem('token');

      if (storedToken && !config.headers['Authorization']) {
        config.headers['Authorization'] = `Bearer ${storedToken}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — normalize errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    // Force redirect if backend requires initial password setup
    if (error.response?.data?.code === 'PASSWORD_CHANGE_REQUIRED') {
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/set-password')) {
        window.location.href = '/set-password';
      }
    }

    // Auto-redirect on 401 (session expired), except on auth routes
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/')
    ) {
      window.location.href = '/login';
    }

    return Promise.reject({ ...error, message });
  }
);

export default api;
