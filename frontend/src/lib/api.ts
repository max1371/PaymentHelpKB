import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mg_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-redirect on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('mg_token');
      localStorage.removeItem('mg_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── API Functions ──────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const dashboardApi = {
  getMetrics: () => api.get('/dashboard/metrics'),
  getActivity: () => api.get('/dashboard/activity'),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
  getDetail: (id: number) => api.get(`/categories/${id}`),
};

export const policiesApi = {
  list: (params?: { categoryId?: number; search?: string }) =>
    api.get('/policies', { params }),
  get: (id: number) => api.get(`/policies/${id}`),
  create: (data: any) => api.post('/policies', data),
  update: (id: number, data: any) => api.put(`/policies/${id}`, data),
  archive: (id: number) => api.delete(`/policies/${id}`),
  getVersions: (id: number) => api.get(`/policies/${id}/versions`),
};

export const merchantsApi = {
  list: (params?: { search?: string; status?: string; categoryId?: number }) =>
    api.get('/merchants', { params }),
  get: (id: number) => api.get(`/merchants/${id}`),
  create: (data: any) => api.post('/merchants', data),
  update: (id: number, data: any) => api.put(`/merchants/${id}`, data),
  reviewPolicy: (merchantId: number, policyId: number, data: any) =>
    api.put(`/merchants/${merchantId}/policies/${policyId}`, data),
  delete: (id: number, pin: string) => api.delete(`/merchants/${id}`, { data: { pin } }),
};

export const searchApi = {
  search: (q: string) => api.get('/search', { params: { q } }),
};

export const templatesApi = {
  list: (categoryId?: number) =>
    api.get('/templates', { params: categoryId ? { categoryId } : {} }),
  download: (id: number) =>
    api.get(`/templates/${id}/download`, { responseType: 'blob' }),
  upload: (formData: FormData) =>
    api.post('/templates', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const usersApi = {
  list: () => api.get('/users'),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
};
