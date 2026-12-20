/**
 * ==============================================================================
 * GLOBAL APPLICATION CONTROLLER (js/app.js)
 * ==============================================================================
 * Handles:
 * 1. Authentication & Protected Page Session Check (JWT)
 * 2. Logout Flow
 * 3. Dark & Light Theme Switcher
 * 4. Mobile Sidebar Navigation Toggle
 * 5. Universal Add/Edit Transaction Modal (Connected to Backend API)
 * 6. Toast Alerts & Shared Formatting Helpers
 * ==============================================================================
 */

let cachedModalCategories = [];

document.addEventListener('DOMContentLoaded', () => {
  checkPageAuth();
  initTheme();
  initSidebar();
  initHeaderProfile();
  initLogoutButtons();
  initTransactionModal();
});

// ------------------------------------------------------------------------------
// 1. AUTHENTICATION & ACCESS CONTROL FLOW
// ------------------------------------------------------------------------------
function checkPageAuth() {
  const currentPath = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const publicPages = ['/index.html', '/index', '/login.html', '/login', '/register.html', '/register'];
  const isPublic =
    currentPath === '' ||
    currentPath === '/' ||
    publicPages.some((page) => currentPath === page || currentPath.endsWith(page));

  const token = window.store ? window.store.getToken() : null;
  const currentUser = window.store ? window.store.getCurrentUser() : null;

  if (!isPublic && (!token || !currentUser)) {
    window.location.href = 'login.html';
    return;
  }

  // Enforce admin-only access on admin.html / /admin
  const isAdminPage = currentPath.endsWith('/admin.html') || currentPath.endsWith('/admin');
  if (isAdminPage && currentUser && currentUser.role !== 'admin') {
    showToast('Access denied: Admin privileges required.', 'error');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 600);
    return;
  }

  // Silently sync fresh user profile & currency from backend
  if (!isPublic && token && window.store) {
    window.store.fetchCurrentUser()
      .then((freshUser) => {
        if (freshUser) initHeaderProfile();
      })
      .catch(() => {
        // Handled by ApiStore 401 redirect if token expired
      });
  }
}

// ------------------------------------------------------------------------------
// 2. LOGOUT FLOW
// ------------------------------------------------------------------------------
function initLogoutButtons() {
  const logoutLinks = document.querySelectorAll('.logout-trigger');

  logoutLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to log out of your account?')) {
        showToast('Logged out successfully! Redirecting...', 'info');
        setTimeout(() => {
          window.store.logout();
        }, 400);
      }
    });
  });
}

// ------------------------------------------------------------------------------
// 3. HEADER PROFILE DETAILS
// ------------------------------------------------------------------------------
function initHeaderProfile() {
  const user = window.store ? window.store.getCurrentUser() : null;
  if (!user) return;

  const nameEl = document.getElementById('headerUserName');
  const emailEl = document.getElementById('headerUserEmail');
  const avatarEl = document.getElementById('headerUserAvatar');

  if (nameEl) nameEl.textContent = user.name;
  if (emailEl) emailEl.textContent = user.email;
  if (avatarEl) {
    const initials = (user.name || 'U')
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
    avatarEl.textContent = initials;
  }

  const currencyLabels = document.querySelectorAll('.currency-symbol-label');
  const activeCurrency = (user.currency || '$').trim();
  currencyLabels.forEach((el) => {
    el.textContent = activeCurrency;
  });
}

// ------------------------------------------------------------------------------
// 4. THEME SWITCHER (Dark & Light Mode)
// ------------------------------------------------------------------------------
function initTheme() {
  const savedTheme = localStorage.getItem('pet_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeButtonIcon(savedTheme);

  const toggleBtn = document.getElementById('themeToggleBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';

      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('pet_theme', newTheme);
      updateThemeButtonIcon(newTheme);

      showToast(`Switched to ${newTheme} mode`, 'info');
      window.dispatchEvent(new Event('themeChanged'));
    });
  }
}

function updateThemeButtonIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;

  btn.innerHTML = theme === 'dark'
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
    : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

// ------------------------------------------------------------------------------
// 5. MOBILE SIDEBAR MENU TOGGLE
// ------------------------------------------------------------------------------
function initSidebar() {
  const toggleBtn = document.getElementById('sidebarToggleBtn');
  const sidebar = document.querySelector('.sidebar');

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });

    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 && sidebar.classList.contains('mobile-open')) {
        if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
          sidebar.classList.remove('mobile-open');
        }
      }
    });
  }
}

// ------------------------------------------------------------------------------
// 6. UNIVERSAL ADD / EDIT TRANSACTION MODAL
// ------------------------------------------------------------------------------
function populateModalCategoryOptions(type, selectedCategory = '') {
  const categoryInput = document.getElementById('txnCategory');
  if (!categoryInput) return;

  const filtered = cachedModalCategories.filter((c) => c.type === type);
  const optionsSource = filtered.length > 0 ? filtered : cachedModalCategories;

  categoryInput.innerHTML = optionsSource
    .map((c) => `<option value="${escapeHTML(c.name)}">${escapeHTML(c.icon || '')} ${escapeHTML(c.name)}</option>`)
    .join('');

  if (selectedCategory) {
    const exists = Array.from(categoryInput.options).some((opt) => opt.value === selectedCategory);
    if (!exists) {
      const fallback = document.createElement('option');
      fallback.value = selectedCategory;
      fallback.textContent = selectedCategory;
      categoryInput.appendChild(fallback);
    }
    categoryInput.value = selectedCategory;
  }
}

function initTransactionModal() {
  const closeButtons = document.querySelectorAll('.modal-close, [data-modal-close]');
  closeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) modal.classList.remove('active');
    });
  });

  const typeSelect = document.getElementById('txnType');
  if (typeSelect) {
    typeSelect.addEventListener('change', () => {
      populateModalCategoryOptions(typeSelect.value);
    });
  }

  const form = document.getElementById('transactionForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const id = document.getElementById('txnId').value;
      const type = document.getElementById('txnType').value;
      const category = document.getElementById('txnCategory').value;
      const amount = parseFloat(document.getElementById('txnAmount').value);
      const date = document.getElementById('txnDate').value;
      const description = document.getElementById('txnDescription').value.trim();

      if (isNaN(amount) || amount <= 0) {
        showToast('Please enter a valid amount greater than 0', 'error');
        return;
      }
      if (!date) {
        showToast('Please select a valid date', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (id) {
          await window.store.updateTransaction(id, { type, category, amount, date, description });
          showToast('Transaction updated successfully!', 'success');
        } else {
          await window.store.addTransaction({ type, category, amount, date, description });
          showToast('Transaction added successfully!', 'success');
        }

        closeTransactionModal();
        form.reset();
        window.dispatchEvent(new Event('transactionDataChanged'));
      } catch (err) {
        showToast(err.message || 'Failed to save transaction', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
}

async function openTransactionModal(txn = null) {
  const modal = document.getElementById('transactionModal');
  if (!modal) return;

  const title = document.getElementById('modalTxnTitle');
  const idInput = document.getElementById('txnId');
  const typeInput = document.getElementById('txnType');
  const amountInput = document.getElementById('txnAmount');
  const dateInput = document.getElementById('txnDate');
  const descInput = document.getElementById('txnDescription');

  try {
    cachedModalCategories = await window.store.getCategories();
  } catch (err) {
    showToast(err.message || 'Could not load categories', 'error');
  }

  if (txn) {
    if (title) title.textContent = 'Edit Transaction';
    if (idInput) idInput.value = txn.id;
    if (typeInput) typeInput.value = txn.type;
    populateModalCategoryOptions(txn.type, txn.category);
    if (amountInput) amountInput.value = txn.amount;
    if (dateInput) dateInput.value = txn.date;
    if (descInput) descInput.value = txn.description || '';
  } else {
    if (title) title.textContent = 'Add Transaction';
    if (idInput) idInput.value = '';
    if (typeInput) typeInput.value = 'expense';
    populateModalCategoryOptions('expense');
    if (amountInput) amountInput.value = '';
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
    if (descInput) descInput.value = '';
  }

  modal.classList.add('active');
}

function closeTransactionModal() {
  const modal = document.getElementById('transactionModal');
  if (modal) modal.classList.remove('active');
}

// ------------------------------------------------------------------------------
// 7. TOAST NOTIFICATION ALERTS & SHARED HELPERS
// ------------------------------------------------------------------------------
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';

  toast.innerHTML = `
    <span style="font-size:1.1rem;">${icon}</span>
    <span style="flex:1; font-size:0.875rem; font-weight:500;">${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>'"]/g, (tag) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag
  ));
}

function sanitizeHexColor(color, fallback = '#4f46e5') {
  return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.trim())
    ? color.trim()
    : fallback;
}

function formatDate(dateString) {
  if (!dateString) return '';
  const match = String(dateString).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dateObj = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateString);
  if (Number.isNaN(dateObj.getTime())) return dateString;
  return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
