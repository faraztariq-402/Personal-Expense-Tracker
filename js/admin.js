/**
 * ==============================================================================
 * ADMIN MANAGEMENT CONTROLLER (js/admin.js)
 * ==============================================================================
 * Connects Admin Management Portal to protected /api/admin/* endpoints.
 * ==============================================================================
 */

let adminUsersList = [];

document.addEventListener('DOMContentLoaded', () => {
  loadAllAdminData();

  const userFilter = document.getElementById('adminUserFilter');
  if (userFilter) {
    userFilter.addEventListener('change', () => {
      renderAdminTransactions();
    });
  }

  const addUserBtn = document.getElementById('btnAddUserModalBtn');
  const modal = document.getElementById('addUserModal');
  if (addUserBtn && modal) {
    addUserBtn.addEventListener('click', () => {
      modal.classList.add('active');
    });
  }

  const form = document.getElementById('adminAddUserForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('admUserName').value.trim();
      const email = document.getElementById('admUserEmail').value.trim();
      const role = document.getElementById('admUserRole').value;
      const password = document.getElementById('admUserPassword').value;

      if (!name || !email) {
        showToast('Please enter both name and email', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        await window.store.createAdminUser({ name, email, role, password });
        showToast('Student user created successfully!', 'success');
        modal.classList.remove('active');
        form.reset();
        await Promise.all([
          renderAdminOverview(),
          renderAdminUsersAndFilter()
        ]);
      } catch (err) {
        showToast(err.message || 'Could not create user', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});

async function loadAllAdminData() {
  await Promise.all([
    renderAdminOverview(),
    renderAdminUsersAndFilter(),
    renderAdminTransactions(),
    renderAdminCategories()
  ]);
}

async function renderAdminOverview() {
  try {
    const stats = await window.store.getAdminOverview();
    document.getElementById('adminTotalUsers').textContent = stats.totalUsers;
    document.getElementById('adminTotalTxns').textContent = stats.totalTransactions;
    document.getElementById('adminTotalCats').textContent = stats.totalCategories;
    document.getElementById('adminGrossVolume').textContent = window.store.formatCurrency(stats.grossInflow);
  } catch (err) {
    showToast(err.message || 'Failed to load admin overview', 'error');
  }
}

async function renderAdminUsersAndFilter() {
  try {
    adminUsersList = await window.store.getAdminUsers();
    initAdminUserFilter(adminUsersList);
    renderAdminUsers(adminUsersList);
  } catch (err) {
    showToast(err.message || 'Failed to load users', 'error');
  }
}

function initAdminUserFilter(users) {
  const select = document.getElementById('adminUserFilter');
  if (!select) return;

  const currentVal = select.value;

  select.innerHTML = `<option value="all">👥 All Users (Combined)</option>` +
    users.map((u) => {
      const prefix = u.role === 'admin' ? '🛡️' : '👤';
      return `<option value="${escapeHTML(u.id)}">${prefix} ${escapeHTML(u.name)} (${escapeHTML(u.email)})</option>`;
    }).join('');

  if (currentVal && Array.from(select.options).some((o) => o.value === currentVal)) {
    select.value = currentVal;
  }
}

async function renderAdminTransactions() {
  const tbody = document.getElementById('adminTransactionsTableBody');
  if (!tbody) return;

  const selectedUserId = document.getElementById('adminUserFilter')?.value || 'all';

  try {
    const txns = await window.store.getAdminTransactions(selectedUserId);

    if (txns.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-state">No transactions recorded for this user.</td></tr>`;
      return;
    }

    tbody.innerHTML = txns.map((t) => {
      const isIncome = t.type === 'income';
      const userName = t.userName || 'Student User';

      return `
        <tr>
          <td style="font-family:monospace; font-size:0.75rem; color:var(--text-muted);">${escapeHTML(t.id)}</td>
          <td>
            <span class="user-pill">
              <span>👤</span>
              <span>${escapeHTML(userName)}</span>
            </span>
          </td>
          <td style="font-size:0.85rem; color:var(--text-muted);">${escapeHTML(t.date)}</td>
          <td style="font-weight:600;">${escapeHTML(t.description)}</td>
          <td><span class="badge" style="background:var(--bg-card-subtle);">${escapeHTML(t.category)}</span></td>
          <td><span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${escapeHTML(t.type)}</span></td>
          <td class="font-bold ${isIncome ? 'text-income' : 'text-expense'}">
            ${isIncome ? '+' : '-'}${window.store.formatCurrency(t.amount)}
          </td>
          <td style="text-align:right;">
            <button class="btn btn-danger btn-sm" onclick="adminDeleteTxn('${t.id}')" title="Delete record">
              Delete
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    showToast(err.message || 'Failed to load global transactions', 'error');
  }
}

function renderAdminUsers(users) {
  const tbody = document.getElementById('adminUsersTableBody');
  if (!tbody) return;

  const current = window.store.getCurrentUser();

  tbody.innerHTML = users.map((u) => {
    const isAdmin = u.role === 'admin';
    const isSelf = current && current.id === u.id;

    return `
      <tr>
        <td style="font-family:monospace; font-size:0.8rem; color:var(--text-muted);">${escapeHTML(u.id)}</td>
        <td style="font-weight:600;">${escapeHTML(u.name)}</td>
        <td>${escapeHTML(u.email)}</td>
        <td>
          <span class="badge ${isAdmin ? 'badge-primary' : 'badge-income'}">
            ${isAdmin ? '🛡️ Administrator' : '👤 Student'}
          </span>
        </td>
        <td style="font-size:0.85rem; color:var(--text-muted);">${escapeHTML(u.joined || '')}</td>
        <td style="text-align:right;">
          ${!isSelf ? `
            <button class="btn btn-secondary btn-sm" onclick="toggleUserRole('${u.id}')">
              Make ${isAdmin ? 'User' : 'Admin'}
            </button>
            <button class="btn btn-danger btn-sm" onclick="removeUserAdmin('${u.id}')">
              Remove
            </button>
          ` : `<span class="badge badge-warning">Current Session</span>`}
        </td>
      </tr>
    `;
  }).join('');
}

async function renderAdminCategories() {
  const tbody = document.getElementById('adminCategoriesTableBody');
  if (!tbody) return;

  try {
    const categories = await window.store.getAdminCategories();

    tbody.innerHTML = categories.map((c) => {
      const safeColor = sanitizeHexColor(c.color);
      const safeIcon = escapeHTML(c.icon || '🏷️');
      return `
      <tr>
        <td style="font-weight:600;">${safeIcon} ${escapeHTML(c.name)}</td>
        <td>
          <span class="badge ${c.type === 'expense' ? 'badge-expense' : 'badge-income'}">
            ${escapeHTML(c.type.toUpperCase())}
          </span>
        </td>
        <td style="font-size:1.2rem;">${safeIcon}</td>
        <td>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span style="display:inline-block; width:14px; height:14px; border-radius:50%; background:${safeColor};"></span>
            <code>${escapeHTML(safeColor)}</code>
          </div>
        </td>
        <td style="text-align:right;">
          <a href="categories.html" class="btn btn-secondary btn-sm">Manage Yours</a>
        </td>
      </tr>
    `;
    }).join('');
  } catch (err) {
    showToast(err.message || 'Failed to load system categories', 'error');
  }
}

window.switchAdminTab = function(tabName) {
  const sections = {
    transactions: document.getElementById('sectionTransactions'),
    users: document.getElementById('sectionUsers'),
    categories: document.getElementById('sectionCategories')
  };

  const navs = {
    transactions: document.getElementById('navTabTransactions'),
    users: document.getElementById('navTabUsers'),
    categories: document.getElementById('navTabCategories')
  };

  Object.keys(sections).forEach((k) => {
    if (sections[k]) sections[k].style.display = k === tabName ? 'block' : 'none';
    if (navs[k]) navs[k].classList.toggle('active', k === tabName);
  });
};

window.toggleUserRole = async function(id) {
  const u = adminUsersList.find((x) => x.id === id);
  if (!u) return;

  const newRole = u.role === 'admin' ? 'user' : 'admin';
  try {
    await window.store.updateAdminUserRole(id, newRole);
    showToast(`Updated ${u.name}'s role to ${newRole}`, 'info');
    await renderAdminUsersAndFilter();
  } catch (err) {
    showToast(err.message || 'Failed to update role', 'error');
  }
};

window.removeUserAdmin = async function(id) {
  const u = adminUsersList.find((x) => x.id === id);
  const label = u ? u.name : 'this user';
  if (!confirm(`Are you sure you want to delete user ${label}?`)) return;

  try {
    await window.store.deleteAdminUser(id);
    showToast('User removed from system', 'success');
    await Promise.all([
      renderAdminOverview(),
      renderAdminUsersAndFilter(),
      renderAdminTransactions()
    ]);
  } catch (err) {
    showToast(err.message || 'Failed to remove user', 'error');
  }
};

window.adminDeleteTxn = async function(id) {
  if (!confirm('Delete this transaction record?')) return;

  try {
    await window.store.deleteAdminTransaction(id);
    showToast('Transaction record deleted by admin', 'success');
    await Promise.all([
      renderAdminOverview(),
      renderAdminTransactions()
    ]);
  } catch (err) {
    showToast(err.message || 'Failed to delete transaction', 'error');
  }
};
