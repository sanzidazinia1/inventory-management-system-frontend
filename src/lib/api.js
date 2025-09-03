import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    withCredentials: true, // Important for session-based auth
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor to handle errors globally
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            // Redirect to login on unauthorized
            window.location.href = '/auth/login';
        }
        return Promise.reject(error);
    },
);

// Authentication API calls
export const authApi = {
    register: async userData => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    login: async credentials => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    logout: async () => {
        const response = await api.post('/auth/logout');
        return response.data;
    },

    getProfile: async () => {
        const response = await api.get('/auth/profile');
        return response.data;
    },

    checkSession: async () => {
        const response = await api.get('/auth/check-session');
        return response.data;
    },
};

// Product API calls
export const productApi = {
    getAll: async () => {
        const response = await api.get('/products');
        return response.data;
    },

    getById: async id => {
        const response = await api.get(`/products/${id}`);
        return response.data;
    },

    create: async productData => {
        const response = await api.post('/products', productData);
        return response.data;
    },

    update: async (id, productData) => {
        const response = await api.put(`/products/${id}`, productData);
        return response.data;
    },

    delete: async id => {
        const response = await api.delete(`/products/${id}`);
        return response.data;
    },

    search: async keyword => {
        const response = await api.get(`/products/search?keyword=${encodeURIComponent(keyword)}`);
        return response.data;
    },

    getLowStock: async () => {
        const response = await api.get('/products/low-stock');
        return response.data;
    },

    getAnalytics: async () => {
        const response = await api.get('/products/analytics');
        return response.data;
    },
};

// Transaction API calls
export const transactionApi = {
    getAll: async () => {
        const response = await api.get('/transactions');
        return response.data;
    },

    getByProduct: async productId => {
        const response = await api.get(`/transactions/product/${productId}`);
        return response.data;
    },

    getByType: async type => {
        const response = await api.get(`/transactions/type/${type}`);
        return response.data;
    },

    stockIn: async transactionData => {
        const response = await api.post('/transactions/stock-in', transactionData);
        return response.data;
    },

    stockOut: async transactionData => {
        const response = await api.post('/transactions/stock-out', transactionData);
        return response.data;
    },

    getAnalytics: async () => {
        const response = await api.get('/transactions/analytics');
        return response.data;
    },
};

export default api;
