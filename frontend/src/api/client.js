import axios from 'axios';

const SERVICES = {
  auth:         import.meta.env.VITE_AUTH_SERVICE_URL         || 'http://localhost:5001',
  user:         import.meta.env.VITE_USER_SERVICE_URL         || 'http://localhost:5002',
  book:         import.meta.env.VITE_BOOK_SERVICE_URL         || 'http://localhost:5003',
  borrow:       import.meta.env.VITE_BORROW_SERVICE_URL       || 'http://localhost:5004',
  notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:5005',
};

function createClient(baseURL) {
  const instance = axios.create({ baseURL, timeout: 15000 });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        // Don't redirect for any auth-service endpoint (/auth/login, /auth/me, etc.)
        // - login/register 401 = wrong credentials (handled by form)
        // - /auth/me 401 = stale token (handled by AuthContext)
        const url = err.config?.url || '';
        const isAuthEndpoint = url.includes('/auth/');
        if (!isAuthEndpoint) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
      return Promise.reject(err);
    }
  );

  return instance;
}

export const authClient         = createClient(SERVICES.auth);
export const userClient         = createClient(SERVICES.user);
export const bookClient         = createClient(SERVICES.book);
export const borrowClient       = createClient(SERVICES.borrow);
export const notificationClient = createClient(SERVICES.notification);

// Helper to extract error message
export function getErrorMessage(err) {
  return err?.response?.data?.message || err?.message || 'An unexpected error occurred';
}
