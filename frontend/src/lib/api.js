import axios from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://personal-expense-tracker-liard-nine.vercel.app/api';

export const STORAGE_KEYS = {
  TOKEN: 'pet_token',
  CURRENT_USER: 'pet_current_user',
  THEME: 'pet_theme'
};

const PUBLIC_ROUTES = ['/', '/login', '/register'];

function isPublicRoute(pathname) {
  const normalized = (pathname || '').toLowerCase().replace(/\/+$/, '') || '/';
  return PUBLIC_ROUTES.includes(normalized);
}

export function getStoredToken() {
  if (typeof window === 'undefined') return null;
  return (
    window.localStorage.getItem(STORAGE_KEYS.TOKEN) ||
    window.sessionStorage.getItem(STORAGE_KEYS.TOKEN) ||
    null
  );
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const raw =
    window.localStorage.getItem(STORAGE_KEYS.CURRENT_USER) ||
    window.sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredSession(token, user, remember = true) {
  if (typeof window === 'undefined') return;
  clearStoredSession();
  const storage = remember ? window.localStorage : window.sessionStorage;
  storage.setItem(STORAGE_KEYS.TOKEN, token);
  storage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
}

export function setStoredUser(user) {
  if (typeof window === 'undefined') return;
  const useLocal = Boolean(window.localStorage.getItem(STORAGE_KEYS.TOKEN));
  window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  window.sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  const storage = useLocal ? window.localStorage : window.sessionStorage;
  storage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
}

export function clearStoredSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEYS.TOKEN);
  window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  window.sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
  window.sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

export function extractErrorMessage(err, fallback = 'Something went wrong') {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return 'Cannot connect to server. Please check your internet connection or API URL.';
    }
    const serverMessage =
      err.response.data?.message ||
      err.response.data?.errors?.[0]?.message ||
      err.response.data?.error;
    if (serverMessage) return serverMessage;
    if (err.response.status === 401) return 'Invalid email or password.';
    if (err.response.status === 403) return 'You do not have permission to perform this action.';
    if (err.response.status === 404) return 'Requested resource was not found.';
    if (err.response.status >= 500) return 'Server error. Please try again in a moment.';
    return `Request failed (${err.response.status})`;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach JWT Bearer token to every request
apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatically clear expired/invalid sessions and redirect to /login on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthEndpoint && typeof window !== 'undefined') {
      clearStoredSession();
      if (!isPublicRoute(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// API Service Methods
// ---------------------------------------------------------------------------
export const authApi = {
  async login(email, password) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return data.data;
  },
  async register(name, email, password) {
    const { data } = await apiClient.post('/auth/register', { name, email, password });
    return data.data;
  },
  async me() {
    const { data } = await apiClient.get('/auth/me');
    return data.data.user;
  }
};

export const userApi = {
  async updateProfile(payload) {
    const { data } = await apiClient.put('/users/me', payload);
    return data.data.user;
  },
  async changePassword(payload) {
    const { data } = await apiClient.put('/users/me/password', payload);
    return data;
  }
};

export const transactionApi = {
  async list(params = {}) {
    const { data } = await apiClient.get('/transactions', { params });
    return data.data.transactions || [];
  },
  async summary(month) {
    const { data } = await apiClient.get('/transactions/summary', {
      params: month ? { month } : undefined
    });
    return data.data;
  },
  async create(payload) {
    const { data } = await apiClient.post('/transactions', payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/transactions/${encodeURIComponent(id)}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/transactions/${encodeURIComponent(id)}`);
    return data;
  }
};

export const categoryApi = {
  async list(type) {
    const { data } = await apiClient.get('/categories', {
      params: type ? { type } : undefined
    });
    return data.data || [];
  },
  async create(payload) {
    const { data } = await apiClient.post('/categories', payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await apiClient.put(`/categories/${encodeURIComponent(id)}`, payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/categories/${encodeURIComponent(id)}`);
    return data;
  }
};

export const budgetApi = {
  async analysis(month) {
    const { data } = await apiClient.get('/budgets', {
      params: month ? { month } : undefined
    });
    return data.data;
  },
  async save(payload) {
    const { data } = await apiClient.post('/budgets', payload);
    return data.data;
  },
  async remove(id) {
    const { data } = await apiClient.delete(`/budgets/${encodeURIComponent(id)}`);
    return data;
  }
};

export const reportApi = {
  async get(month) {
    const { data } = await apiClient.get('/reports', {
      params: month ? { month } : undefined
    });
    return data.data;
  }
};

export const adminApi = {
  async overview() {
    const { data } = await apiClient.get('/admin/overview');
    return data.data;
  },
  async transactions(userId = 'all') {
    const { data } = await apiClient.get('/admin/transactions', {
      params: { userId }
    });
    return data.data || [];
  },
  async deleteTransaction(id) {
    const { data } = await apiClient.delete(`/admin/transactions/${encodeURIComponent(id)}`);
    return data;
  },
  async users() {
    const { data } = await apiClient.get('/admin/users');
    return data.data || [];
  },
  async createUser(payload) {
    const { data } = await apiClient.post('/admin/users', payload);
    return data.data;
  },
  async updateUserRole(id, role) {
    const { data } = await apiClient.patch(`/admin/users/${encodeURIComponent(id)}/role`, { role });
    return data.data;
  },
  async deleteUser(id) {
    const { data } = await apiClient.delete(`/admin/users/${encodeURIComponent(id)}`);
    return data;
  },
  async categories() {
    const { data } = await apiClient.get('/admin/categories');
    return data.data || [];
  }
};
