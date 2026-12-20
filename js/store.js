/**
 * ==============================================================================
 * PERSONAL EXPENSE TRACKER - API CLIENT & SESSION STORE (js/store.js)
 * ==============================================================================
 * Connects the frontend to the Node.js + Express + MongoDB backend APIs.
 * ==============================================================================
 */

const API_BASE_URL = 'https://personal-expense-tracker-liard-nine.vercel.app/api';

const STORAGE_KEYS = {
  TOKEN: 'pet_token',
  CURRENT_USER: 'pet_current_user',
  SETTINGS: 'pet_settings'
};

const PUBLIC_PAGE_SUFFIXES = ['/login.html', '/login', '/register.html', '/register', '/index.html', '/index'];

function isPublicPagePath(pathname) {
  const normalized = (pathname || '').toLowerCase().replace(/\/+$/, '');
  return (
    normalized === '' ||
    normalized === '/' ||
    PUBLIC_PAGE_SUFFIXES.some((suffix) => normalized === suffix || normalized.endsWith(suffix))
  );
}

class ApiStore {
  getActiveStorage() {
    if (localStorage.getItem(STORAGE_KEYS.TOKEN)) return localStorage;
    if (sessionStorage.getItem(STORAGE_KEYS.TOKEN)) return sessionStorage;
    return localStorage;
  }

  getToken() {
    return (
      localStorage.getItem(STORAGE_KEYS.TOKEN) ||
      sessionStorage.getItem(STORAGE_KEYS.TOKEN) ||
      null
    );
  }

  setToken(token, remember = true) {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
    if (token) {
      const storage = remember ? localStorage : sessionStorage;
      storage.setItem(STORAGE_KEYS.TOKEN, token);
    }
  }

  getCurrentUser() {
    const raw =
      localStorage.getItem(STORAGE_KEYS.CURRENT_USER) ||
      sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  setCurrentUser(user, remember) {
    const useLocal = remember !== undefined ? remember : this.getActiveStorage() === localStorage;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    sessionStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    if (user) {
      const storage = useLocal ? localStorage : sessionStorage;
      storage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      if (user.currency) {
        this.saveSettings({ ...this.getSettings(), currency: user.currency });
      }
    }
  }

  clearSession() {
    this.setToken(null);
    this.setCurrentUser(null);
  }

  logout() {
    this.clearSession();
    window.location.href = 'login.html';
  }

  async request(endpoint, { method = 'GET', body = null, auth = true } = {}) {
    const headers = {};
    if (body !== null) {
      headers['Content-Type'] = 'application/json';
    }
    if (auth) {
      const token = this.getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let response;
    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined
      });
    } catch {
      throw new Error('Cannot connect to server. Please check your internet connection or API URL.');
    }

    const payload = await response.json().catch(() => ({}));

    if (response.status === 401 && auth) {
      this.clearSession();
      if (!isPublicPagePath(window.location.pathname)) {
        window.location.href = 'login.html';
      }
    }

    if (!response.ok || payload.success === false) {
      throw new Error(payload.message || `Request failed (${response.status})`);
    }

    return payload;
  }

  // --------------------------------------------------------------------------
  // AUTHENTICATION & PROFILE
  // --------------------------------------------------------------------------
  async login(email, password, remember = true) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password }
    });
    this.setToken(res.data.token, remember);
    this.setCurrentUser(res.data.user, remember);
    return res.data;
  }

  async register(name, email, password) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      auth: false,
      body: { name, email, password }
    });
    this.setToken(res.data.token);
    this.setCurrentUser(res.data.user);
    return res.data;
  }

  async fetchCurrentUser() {
    const res = await this.request('/auth/me');
    this.setCurrentUser(res.data.user);
    return res.data.user;
  }

  async updateProfile({ name, email, currency }) {
    const res = await this.request('/users/me', {
      method: 'PUT',
      body: { name, email, currency }
    });
    this.setCurrentUser(res.data.user);
    return res.data.user;
  }

  async changePassword({ currentPassword, newPassword }) {
    return this.request('/users/me/password', {
      method: 'PUT',
      body: { currentPassword, newPassword }
    });
  }

  // --------------------------------------------------------------------------
  // TRANSACTIONS
  // --------------------------------------------------------------------------
  async getTransactions(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        query.set(k, v);
      }
    });
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await this.request(`/transactions${qs}`);
    return res.data.transactions || [];
  }

  async getFinancialSummary(month = '') {
    const qs = month ? `?month=${encodeURIComponent(month)}` : '';
    const res = await this.request(`/transactions/summary${qs}`);
    return res.data;
  }

  async addTransaction(txn) {
    const res = await this.request('/transactions', {
      method: 'POST',
      body: txn
    });
    return res.data;
  }

  async updateTransaction(id, updated) {
    const res = await this.request(`/transactions/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: updated
    });
    return res.data;
  }

  async deleteTransaction(id) {
    return this.request(`/transactions/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  // --------------------------------------------------------------------------
  // CATEGORIES
  // --------------------------------------------------------------------------
  async getCategories(type = '') {
    const qs = type ? `?type=${encodeURIComponent(type)}` : '';
    const res = await this.request(`/categories${qs}`);
    return res.data || [];
  }

  async addCategory(category) {
    const res = await this.request('/categories', {
      method: 'POST',
      body: category
    });
    return res.data;
  }

  async updateCategory(id, updated) {
    const res = await this.request(`/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: updated
    });
    return res.data;
  }

  async deleteCategory(id) {
    return this.request(`/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  // --------------------------------------------------------------------------
  // BUDGETS
  // --------------------------------------------------------------------------
  async getBudgetAnalysis(month = '') {
    const qs = month ? `?month=${encodeURIComponent(month)}` : '';
    const res = await this.request(`/budgets${qs}`);
    return res.data;
  }

  async saveBudget(category, amount, month = '') {
    const payload = { category, amount: parseFloat(amount) };
    if (month) payload.month = month;
    const res = await this.request('/budgets', {
      method: 'POST',
      body: payload
    });
    return res.data;
  }

  async deleteBudget(id) {
    return this.request(`/budgets/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  // --------------------------------------------------------------------------
  // REPORTS
  // --------------------------------------------------------------------------
  async getReports(month = '') {
    const qs = month ? `?month=${encodeURIComponent(month)}` : '';
    const res = await this.request(`/reports${qs}`);
    return res.data;
  }

  // --------------------------------------------------------------------------
  // ADMIN
  // --------------------------------------------------------------------------
  async getAdminOverview() {
    const res = await this.request('/admin/overview');
    return res.data;
  }

  async getAdminTransactions(userId = 'all') {
    const qs = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    const res = await this.request(`/admin/transactions${qs}`);
    return res.data || [];
  }

  async deleteAdminTransaction(id) {
    return this.request(`/admin/transactions/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  async getAdminUsers() {
    const res = await this.request('/admin/users');
    return res.data || [];
  }

  async createAdminUser(user) {
    const res = await this.request('/admin/users', {
      method: 'POST',
      body: user
    });
    return res.data;
  }

  async updateAdminUserRole(id, role) {
    const res = await this.request(`/admin/users/${encodeURIComponent(id)}/role`, {
      method: 'PATCH',
      body: { role }
    });
    return res.data;
  }

  async deleteAdminUser(id) {
    return this.request(`/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  async getAdminCategories() {
    const res = await this.request('/admin/categories');
    return res.data || [];
  }

  // --------------------------------------------------------------------------
  // SETTINGS & FORMATTING HELPERS
  // --------------------------------------------------------------------------
  getSettings() {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    try {
      return raw ? JSON.parse(raw) : { currency: '$', dateFormat: 'YYYY-MM-DD' };
    } catch {
      return { currency: '$', dateFormat: 'YYYY-MM-DD' };
    }
  }

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  formatCurrency(amount) {
    const user = this.getCurrentUser();
    const symbol = (user && user.currency) || this.getSettings().currency || '$';
    return `${symbol}${Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })}`;
  }
}

window.store = new ApiStore();
