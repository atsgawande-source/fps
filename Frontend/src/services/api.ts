import axios from 'axios';

// Backend cha direct URL. Jar Vite proxy vaprat asal tar '/api' asu dya.
const API_BASE_URL = 'http://127.0.0.1:8000'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Token header madhe add karne
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: 401 Unauthorized handle karne
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      // Login page var pathvne (garaj aslyas uncomment kara)
      // window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  login: (credentials: { username: string; password: string }) => {
    // FastAPI sathi Form Data lagto
    const params = new URLSearchParams();
    params.append('username', credentials.username);
    params.append('password', credentials.password);
    
    return api.post('/token', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },
  getMe: () => api.get('/users/me'),
};

// User endpoints
export const userAPI = {
  getAll: () => api.get('/users/'),
  getById: (id: number) => api.get(`/users/${id}`),
  create: (userData: any) => api.post('/users/', userData),
  update: (id: number, userData: any) => api.put(`/users/${id}`, userData),
  delete: (id: number) => api.delete(`/users/${id}`),
};

// Service endpoints (FPS Service Workflow)
export const serviceAPI = {
  getAll: () => api.get('/services/'),
  getMyRequests: () => api.get('/services/my-requests'), // User sathi
  getAssigned: () => api.get('/services/assigned'),      // Staff sathi
  create: (serviceData: any) => api.post('/services/', serviceData), // Wallet deduct logic ithe backend la asel
  assign: (id: number) => api.put(`/services/${id}/assign`),
  complete: (id: number, data: any) => api.put(`/services/${id}/complete`, data), // Status updated & staff gets part of amount
};

// Wallet endpoints
export const walletAPI = {
  getBalance: () => api.get('/wallet/balance'),
  getTransactions: () => api.get('/wallet/transactions'),
};

export default api;