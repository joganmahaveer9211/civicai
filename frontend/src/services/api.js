// Centralised API service. Every page talks to Django through this file.
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const KEYS = { access: 'civicai_access', refresh: 'civicai_refresh', user: 'civicai_user' };

export const tokenStore = {
  get access() { return localStorage.getItem(KEYS.access); },
  get refresh() { return localStorage.getItem(KEYS.refresh); },
  get user() {
    try { return JSON.parse(localStorage.getItem(KEYS.user)); } catch { return null; }
  },
  save({ access, refresh, user }) {
    if (access) localStorage.setItem(KEYS.access, access);
    if (refresh) localStorage.setItem(KEYS.refresh, refresh);
    if (user) localStorage.setItem(KEYS.user, JSON.stringify(user));
  },
  clear() { Object.values(KEYS).forEach((k) => localStorage.removeItem(k)); },
};

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  if (tokenStore.access) config.headers.Authorization = `Bearer ${tokenStore.access}`;
  return config;
});

// On 401, try ONE token refresh, then retry the request; otherwise log out.
let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.includes('auth/login') || original?.url?.includes('token/refresh');
    if (error.response?.status === 401 && !original._retry && !isAuthCall && tokenStore.refresh) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh: tokenStore.refresh });
        const { data } = await refreshing;
        refreshing = null;
        tokenStore.save({ access: data.access });
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        refreshing = null;
        tokenStore.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Turn a DRF error response into one readable string.
export function errorMessage(err) {
  const d = err?.response?.data;
  if (!err?.response) return 'Cannot reach the server. Please check your connection.';
  if (typeof d === 'string') return 'Server error. Please try again.';
  if (d?.detail) return Array.isArray(d.detail) ? d.detail.join(' ') : d.detail;
  if (d && typeof d === 'object') {
    return Object.entries(d)
      .map(([k, v]) => `${k === 'non_field_errors' ? '' : k + ': '}${Array.isArray(v) ? v.join(' ') : v}`)
      .join(' | ');
  }
  return 'Something went wrong.';
}

export const authApi = {
  register: (d) => api.post('auth/register/', d),
  login: (d) => api.post('auth/login/', d),
  profile: () => api.get('auth/profile/'),
  updateProfile: (d) => api.patch('auth/profile/', d),
};
export const complaintApi = {
  create: (formData) => api.post('complaints/', formData),
  list: (params) => api.get('complaints/', { params }),
  mine: (params) => api.get('complaints/my/', { params }),
  mySummary: () => api.get('complaints/my/summary/'),
  get: (id) => api.get(`complaints/${id}/`),
  history: (id) => api.get(`complaints/${id}/history/`),
  adminUpdate: (id, d) => api.patch(`complaints/${id}/`, d),
  updateStatus: (id, d) => api.post(`complaints/${id}/status/`, d),
};
export const mlApi = {
  predict: (description) => api.post('ml/predict/', { description }),
  info: () => api.get('ml/model-info/'),
};
export const departmentApi = { list: () => api.get('departments/') };
export const feedbackApi = {
  create: (d) => api.post('feedback/', d),
  list: (params) => api.get('feedback/', { params }),
};
export const analyticsApi = {
  dashboard: () => api.get('analytics/dashboard/'),
  charts: () => api.get('analytics/charts/'),
  map: (params) => api.get('analytics/map/', { params }),
};

export default api;
