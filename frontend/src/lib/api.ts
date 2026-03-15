// lib/api.ts

import axios, { AxiosInstance } from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    // Remove withCredentials for token-based auth
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token');

        // DEBUG LOG: Check if token exists before sending
        console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
            hasToken: !!token,
            token: token ? `${token.substring(0, 10)}...` : 'MISSING'
        });

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        // DEBUG LOG: Successful response
        console.log(`[API Success] ${response.config.url}`, response.status);
        return response;
    },
    (error) => {
        // DEBUG LOG: Error response
        console.error('[API Error]', {
            url: error.config?.url,
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            fullData: error.response?.data
        });

        if (error.response?.status === 401) {
            // Only redirect if we are NOT already on the login page
            if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
                console.warn('Auto-logout triggered by 401');
                Cookies.remove('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authApi = {
    register: (data: {
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
        phone?: string;
        city: string; // Added city
        preferred_language?: string;
    }) => api.post('/auth/register', data),

    verifyEmail: (id: string, hash: string, query: string) =>
        api.get(`/email/verify/${id}/${hash}?${query}`),

    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),

    logout: () => api.post('/auth/logout'),

    getUser: () => api.get('/auth/user'),

    updateProfile: (data: object) => api.put('/auth/profile', data),

    changePassword: (data: {
        current_password: string;
        password: string;
        password_confirmation: string;
    }) => api.put('/auth/password', data),
};

// Cities API
export const citiesApi = {
    getAll: (params?: { active?: boolean; region?: string; search?: string }) =>
        api.get('/cities', { params }),

    getById: (id: string | number) => api.get(`/cities/${id}`),

    getRegions: () => api.get('/cities/regions'),

    getPopular: () => api.get('/cities/popular'),

    getByRegion: (region: string) => api.get(`/cities/region/${region}`),
};

// Routes API
export const routesApi = {
    getAll: (params?: { origin_city_id?: number; destination_city_id?: number }) =>
        api.get('/routes', { params }),

    getById: (id: number) => api.get(`/routes/${id}`),

    getPopular: () => api.get('/routes/popular'),

    check: (originId: number, destinationId: number) =>
        api.get('/routes/check', {
            params: { origin_city_id: originId, destination_city_id: destinationId },
        }),
};

// Schedules API (Public)
// Schedules API (Public)
export const schedulesApi = {
    search: (params: {
        origin_city_id?: number;      // <--- Add '?'
        destination_city_id?: number; // <--- Add '?'
        departure_date?: string;      // <--- Add '?'
        passengers?: number;
        bus_type?: string;
        sort_by?: string;
        sort_order?: string;
        agency_id?: number;           // <--- Ensure this is here
    }) => api.get('/schedules/search', { params }),

    getById: (id: number) => api.get(`/schedules/${id}`),

    getSeatAvailability: (id: number) => api.get(`/schedules/${id}/seats`),
};

// Bookings API
export const bookingsApi = {
    getMyBookings: (params?: { status?: string; upcoming?: boolean; past?: boolean }) =>
        api.get('/bookings', { params }),

    create: (data: object) => api.post('/bookings', data),

    getByReference: (reference: string) => api.get(`/bookings/${reference}`),

    cancel: (reference: string, reason?: string) =>
        api.post(`/bookings/${reference}/cancel`, { reason }),

    lookup: (data: { booking_reference: string; email: string }) =>
        api.post('/bookings/lookup', data),
};

// Payments API
export const paymentsApi = {
    initiate: (data: {
        booking_id: number;
        payment_method: string;
        phone_number?: string;
    }) => api.post('/payments/initiate', data),

    getStatus: (reference: string) => api.get(`/payments/${reference}/status`),

    verify: (reference: string) => api.post(`/payments/${reference}/verify`),

    simulateSuccess: (paymentReference: string) =>
        api.post('/payments/simulate-success', { payment_reference: paymentReference }),
    // ADD THIS:
    getHistory: (params?: object) => api.get('/payments/history', { params }),
};

// Tickets API
// lib/api.ts

export const ticketsApi = {
    getByNumber: (ticketNumber: string) => api.get(`/tickets/${ticketNumber}`),

    download: (ticketNumber: string) =>
        api.get(`/tickets/${ticketNumber}/download`, { responseType: 'blob' }),

    // ADD THIS NEW METHOD:
    downloadBooking: (reference: string) =>
        api.get(`/bookings/${reference}/download-tickets`, { responseType: 'blob' }),

    getQrCode: (ticketNumber: string) =>
        api.get(`/tickets/${ticketNumber}/qr`, { responseType: 'blob' }),

    validate: (qrCodeData: string) =>
        api.post('/tickets/validate', { qr_code_data: qrCodeData }),
};

// Agencies API (Public & Dashboard)
export const agenciesApi = {
    getAll: (params?: { search?: string; city?: string; paginate?: boolean }) =>
        api.get('/agencies', { params }),

    getById: (identifier: string | number) => api.get(`/agencies/${identifier}`),

    register: (data: object) => api.post('/auth/agency/register', data),

    getDashboard: () => api.get('/agency/dashboard'),

    getProfile: () => api.get('/agency/profile'),

    updateProfile: (data: object) => api.put('/agency/profile', data),
};

// Terminals API (Agency Management)
export const terminalsApi = {
    getAll: () => api.get('/agency/terminals'),

    create: (data: {
        city_id: number;
        name: string;
        address: string;
        phone?: string;
        is_main_branch?: boolean;
    }) => api.post('/agency/terminals', data),

    delete: (id: number) => api.delete(`/agency/terminals/${id}`),
};

// Buses API (Agency Management)
export const busesApi = {
    getAll: () => api.get('/agency/buses'),

    create: (data: object) => api.post('/agency/buses', data),

    getById: (id: number) => api.get(`/agency/buses/${id}`),

    update: (id: number, data: object) => api.put(`/agency/buses/${id}`, data),

    delete: (id: number) => api.delete(`/agency/buses/${id}`),
};

// Agency Schedules API (Management)
export const agencySchedulesApi = {
    getAll: (params?: { upcoming?: boolean }) => api.get('/agency/schedules', { params }),

    create: (data: object) => api.post('/agency/schedules', data),

    getById: (id: number) => api.get(`/agency/schedules/${id}`),

    update: (id: number, data: object) => api.put(`/agency/schedules/${id}`, data),

    delete: (id: number) => api.delete(`/agency/schedules/${id}`),

    cancel: (id: number, reason: string) => api.post(`/agency/schedules/${id}/cancel`, { reason }),
};

// Admin API
export const adminApi = {
    getDashboard: () => api.get('/admin/dashboard'),

    getRevenue: (params?: { period?: string; start_date?: string; end_date?: string }) =>
        api.get('/admin/revenue', { params }),

    getAgencies: (params?: { verification_status?: string; status?: string; search?: string }) =>
        api.get('/admin/agencies', { params }),

    getPendingAgencies: () => api.get('/admin/agencies/pending'),

    getAgency: (id: number) => api.get(`/admin/agencies/${id}`),

    approveAgency: (id: number) => api.post(`/admin/agencies/${id}/approve`),

    rejectAgency: (id: number, reason: string) =>
        api.post(`/admin/agencies/${id}/reject`, { reason }),

    suspendAgency: (id: number, reason: string) =>
        api.post(`/admin/agencies/${id}/suspend`, { reason }),

    activateAgency: (id: number) => api.post(`/admin/agencies/${id}/activate`),

    updateCommission: (id: number, rate: number) =>
        api.put(`/admin/agencies/${id}/commission`, { commission_rate: rate }),

    getUsers: (params?: { search?: string; role?: string }) =>
        api.get('/admin/users', { params }),

    updateUserStatus: (id: number, status: string) =>
        api.put(`/admin/users/${id}/status`, { status }),
};