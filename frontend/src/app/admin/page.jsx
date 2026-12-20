'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ArrowLeft, DollarSign, LogOut, Menu, Tag, Users } from 'lucide-react';
import { adminApi, extractErrorMessage } from '@/lib/api';
import { formatCurrency, getInitials, sanitizeHexColor } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { StatCardsSkeleton, TableRowsSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';
import { ErrorAlert } from '@/components/ErrorAlert';

export default function AdminPage() {
  const router = useRouter();
  const { user, isReady, isAuthenticated, isAdmin, currency, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('transactions');

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingTxns, setLoadingTxns] = useState(true);
  const [loadingCats, setLoadingCats] = useState(true);
  const [filteringTxns, setFilteringTxns] = useState(false);

  const [overview, setOverview] = useState({
    totalUsers: 0,
    totalTransactions: 0,
    totalCategories: 0,
    grossInflow: 0
  });
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [userFilter, setUserFilter] = useState('all');

  const [actionId, setActionId] = useState(null);

  // Add User Modal state
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userFormError, setUserFormError] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [newPassword, setNewPassword] = useState('password123');

  // Enforce Auth & Admin Role Guard
  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    if (!isAdmin) {
      toast.error('Access denied: Admin privileges required.');
      router.replace('/dashboard');
    }
  }, [isReady, isAuthenticated, isAdmin, router]);

  const loadOverview = useCallback(async () => {
    try {
      const data = await adminApi.overview();
      setOverview(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load admin overview'));
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminApi.users();
      setUsers(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load users'));
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const loadTransactions = useCallback(async (selectedUserId = 'all', isFilter = false) => {
    if (isFilter) setFilteringTxns(true);
    try {
      const data = await adminApi.transactions(selectedUserId);
      setTransactions(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load global transactions'));
    } finally {
      setLoadingTxns(false);
      setFilteringTxns(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const data = await adminApi.categories();
      setCategories(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load system categories'));
    } finally {
      setLoadingCats(false);
    }
  }, []);

  useEffect(() => {
    if (!isReady || !isAuthenticated || !isAdmin) return;
    loadOverview();
    loadUsers();
    loadTransactions('all', false);
    loadCategories();
  }, [isReady, isAuthenticated, isAdmin, loadOverview, loadUsers, loadTransactions, loadCategories]);

  if (!isReady || !isAuthenticated || !isAdmin) {
    return (
      <div className="auth-loading-screen">
        <Spinner size={34} />
        <p className="text-sm font-semibold">Verifying admin privileges...</p>
      </div>
    );
  }

  const handleUserFilterChange = (val) => {
    setUserFilter(val);
    loadTransactions(val, true);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserFormError('');
    if (!newName.trim() || !newEmail.trim()) {
      const msg = 'Please enter both name and email';
      setUserFormError(msg);
      toast.error(msg);
      return;
    }

    setCreatingUser(true);
    try {
      await adminApi.createUser({
        name: newName.trim(),
        email: newEmail.trim(),
        role: newRole,
        password: newPassword
      });
      toast.success('Student user created successfully!');
      setAddUserOpen(false);
      setNewName('');
      setNewEmail('');
      setNewRole('user');
      setNewPassword('password123');
      await Promise.all([loadOverview(), loadUsers()]);
    } catch (err) {
      const message = extractErrorMessage(err, 'Could not create user');
      setUserFormError(message);
      toast.error(message);
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleRole = async (target) => {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    setActionId(`role-${target.id}`);
    try {
      await adminApi.updateUserRole(target.id, nextRole);
      toast(`Updated ${target.name}'s role to ${nextRole}`, { icon: 'ℹ️' });
      await loadUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update role'));
    } finally {
      setActionId(null);
    }
  };

  const handleRemoveUser = async (target) => {
    if (!window.confirm(`Are you sure you want to delete user ${target.name}?`)) return;
    setActionId(`del-user-${target.id}`);
    try {
      await adminApi.deleteUser(target.id);
      toast.success('User removed from system');
      await Promise.all([loadOverview(), loadUsers(), loadTransactions(userFilter, true)]);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to remove user'));
    } finally {
      setActionId(null);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction record?')) return;
    setActionId(`del-txn-${id}`);
    try {
      await adminApi.deleteTransaction(id);
      toast.success('Transaction record deleted by admin');
      await Promise.all([loadOverview(), loadTransactions(userFilter, true)]);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete transaction'));
    } finally {
      setActionId(null);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to log out of your account?')) {
      toast('Logged out successfully! Redirecting...', { icon: 'ℹ️' });
      logout();
    }
  };

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">🛡️</div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="brand-title">AdminPanel</span>
            <span className="admin-badge" style={{ width: 'fit-content', fontSize: '0.65rem' }}>
              Super Admin
            </span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <Link href="/dashboard" className="nav-link">
            <ArrowLeft size={20} />
            <span>&larr; Back to Student Dashboard</span>
          </Link>

          <div style={{ margin: '1rem 0', height: 1, background: 'var(--border-color)' }} />

          <button
            type="button"
            className={`nav-link ${activeTab === 'transactions' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => {
              setActiveTab('transactions');
              setSidebarOpen(false);
            }}
          >
            <DollarSign size={20} />
            <span>All Users Transactions</span>
          </button>

          <button
            type="button"
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => {
              setActiveTab('users');
              setSidebarOpen(false);
            }}
          >
            <Users size={20} />
            <span>Manage Users</span>
          </button>

          <button
            type="button"
            className={`nav-link ${activeTab === 'categories' ? 'active' : ''}`}
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => {
              setActiveTab('categories');
              setSidebarOpen(false);
            }}
          >
            <Tag size={20} />
            <span>Manage Categories</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <a
            href="#"
            onClick={handleLogout}
            className="nav-link"
            style={{ color: 'var(--accent-expense)' }}
          >
            <LogOut size={20} />
            <span>Logout Admin</span>
          </a>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div
        className="main-wrapper"
        onClick={() => {
          if (sidebarOpen) setSidebarOpen(false);
        }}
      >
        <header className="top-navbar">
          <div className="nav-left">
            <button
              type="button"
              className="menu-toggle-btn btn-icon"
              aria-label="Toggle Navigation"
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen((prev) => !prev);
              }}
            >
              <Menu size={22} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
              <h1 className="text-xl font-bold">Admin Management Portal</h1>
              <span className="admin-badge">Requirement 16</span>
            </div>
          </div>

          <div className="nav-right">
            <ThemeToggle />
            <div className="user-profile-badge">
              <div
                className="user-avatar"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
              >
                {getInitials(user?.name)}
              </div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <div className="text-xs font-semibold">{user?.name || 'System Admin'}</div>
                <div className="text-xs text-muted" style={{ fontSize: '0.7rem' }}>
                  {user?.email || ''}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="content-body">
          <div
            style={{
              background: 'var(--primary-light)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1.25rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}
          >
            <span style={{ fontSize: '1.25rem' }}>💡</span>
            <div className="text-sm">
              <strong>System Architecture Note:</strong> Standard users (Amna, Faraz, etc.) only
              see their personal transactions. As <strong>Admin</strong>, this portal displays{' '}
              <strong>all transactions across all users</strong> in the system.
            </div>
          </div>

          {/* 4 Stat Cards */}
          {loadingOverview ? (
            <StatCardsSkeleton count={4} showBadge={false} />
          ) : (
            <div
              className="stat-cards-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '1.25rem',
                marginBottom: '2rem'
              }}
            >
              <div className="stat-card">
                <div className="stat-icon balance">👥</div>
                <div className="stat-info">
                  <div className="stat-label">Total Users</div>
                  <div className="stat-value text-primary">{overview.totalUsers}</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon income">📝</div>
                <div className="stat-info">
                  <div className="stat-label">All User Transactions</div>
                  <div className="stat-value text-income">{overview.totalTransactions}</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon expense">🏷️</div>
                <div className="stat-info">
                  <div className="stat-label">Categories</div>
                  <div className="stat-value text-warning">{overview.totalCategories}</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon balance">💰</div>
                <div className="stat-info">
                  <div className="stat-label">Global Inflow</div>
                  <div className="stat-value text-primary">
                    {formatCurrency(overview.grossInflow, currency)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 1: Global Transactions */}
          {activeTab === 'transactions' && (
            <div className="card">
              <div className="card-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 className="text-lg font-bold">Global Transaction Audit Feed</h2>
                  <p className="text-xs text-muted">
                    Review transactions logged by all students across the entire platform.
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {filteringTxns && (
                    <span className="api-sync-pill">
                      <Spinner size={12} />
                      <span>Filtering...</span>
                    </span>
                  )}
                  <label htmlFor="adminUserFilter" className="text-xs font-semibold text-muted">
                    FILTER BY USER:
                  </label>
                  <select
                    id="adminUserFilter"
                    className="form-control"
                    style={{ width: 220, padding: '0.4rem 0.75rem' }}
                    value={userFilter}
                    onChange={(e) => handleUserFilterChange(e.target.value)}
                  >
                    <option value="all">👥 All Users (Combined)</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.role === 'admin' ? '🛡️' : '👤'} {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Txn ID</th>
                      <th>User / Student</th>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingTxns || filteringTxns ? (
                      <TableRowsSkeleton rows={6} columns={8} />
                    ) : transactions.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="empty-state">
                          No transactions recorded for this user.
                        </td>
                      </tr>
                    ) : (
                      transactions.map((t) => {
                        const isIncome = t.type === 'income';
                        const isDeleting = actionId === `del-txn-${t.id}`;
                        return (
                          <tr key={t.id}>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {t.id}
                            </td>
                            <td>
                              <span className="user-pill">
                                <span>👤</span>
                                <span>{t.userName || 'Student User'}</span>
                              </span>
                            </td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              {t.date}
                            </td>
                            <td style={{ fontWeight: 600 }}>{t.description}</td>
                            <td>
                              <span className="badge" style={{ background: 'var(--bg-card-subtle)' }}>
                                {t.category}
                              </span>
                            </td>
                            <td>
                              <span className={`badge ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                                {t.type}
                              </span>
                            </td>
                            <td className={`font-bold ${isIncome ? 'text-income' : 'text-expense'}`}>
                              {isIncome ? '+' : '-'}
                              {formatCurrency(t.amount, currency)}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteTransaction(t.id)}
                                disabled={isDeleting}
                              >
                                {isDeleting ? <Spinner size={12} /> : 'Delete'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Section 2: Users */}
          {activeTab === 'users' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="text-lg font-bold">Registered Users Directory</h2>
                  <p className="text-xs text-muted">
                    View, change access roles, and manage student accounts.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setAddUserOpen(true)}
                >
                  + Add User
                </button>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Student Name</th>
                      <th>Email Address</th>
                      <th>Role</th>
                      <th>Date Joined</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingUsers ? (
                      <TableRowsSkeleton rows={5} columns={6} />
                    ) : (
                      users.map((u) => {
                        const isTargetAdmin = u.role === 'admin';
                        const isSelf = user?.id === u.id;
                        const roleBusy = actionId === `role-${u.id}`;
                        const delBusy = actionId === `del-user-${u.id}`;

                        return (
                          <tr key={u.id}>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              {u.id}
                            </td>
                            <td style={{ fontWeight: 600 }}>{u.name}</td>
                            <td>{u.email}</td>
                            <td>
                              <span className={`badge ${isTargetAdmin ? 'badge-primary' : 'badge-income'}`}>
                                {isTargetAdmin ? '🛡️ Administrator' : '👤 Student'}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              {u.joined || ''}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {isSelf ? (
                                <span className="badge badge-warning">Current Session</span>
                              ) : (
                                <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => handleToggleRole(u)}
                                    disabled={roleBusy || delBusy}
                                  >
                                    {roleBusy ? (
                                      <Spinner size={12} />
                                    ) : (
                                      `Make ${isTargetAdmin ? 'User' : 'Admin'}`
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleRemoveUser(u)}
                                    disabled={roleBusy || delBusy}
                                  >
                                    {delBusy ? <Spinner size={12} /> : 'Remove'}
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Section 3: Categories */}
          {activeTab === 'categories' && (
            <div className="card">
              <div className="card-header">
                <div>
                  <h2 className="text-lg font-bold">System Category Directory</h2>
                  <p className="text-xs text-muted">
                    Manage global and default financial categories.
                  </p>
                </div>
                <Link href="/categories" className="btn btn-primary btn-sm">
                  + Add Category
                </Link>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Classification</th>
                      <th>Icon</th>
                      <th>Color Accent</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingCats ? (
                      <TableRowsSkeleton rows={5} columns={5} />
                    ) : (
                      categories.map((c) => {
                        const safeColor = sanitizeHexColor(c.color);
                        return (
                          <tr key={`${c.type}-${c.name}`}>
                            <td style={{ fontWeight: 600 }}>
                              {c.icon || '🏷️'} {c.name}
                            </td>
                            <td>
                              <span
                                className={`badge ${c.type === 'expense' ? 'badge-expense' : 'badge-income'}`}
                              >
                                {c.type.toUpperCase()}
                              </span>
                            </td>
                            <td style={{ fontSize: '1.2rem' }}>{c.icon || '🏷️'}</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span
                                  style={{
                                    display: 'inline-block',
                                    width: 14,
                                    height: 14,
                                    borderRadius: '50%',
                                    background: safeColor
                                  }}
                                />
                                <code>{safeColor}</code>
                              </div>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <Link href="/categories" className="btn btn-secondary btn-sm">
                                Manage Yours
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add User Modal */}
      <div
        className={`modal-overlay ${addUserOpen ? 'active' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !creatingUser) setAddUserOpen(false);
        }}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-content">
          <div className="modal-header">
            <h3 className="text-lg font-bold">Add New Student Account</h3>
            <button
              type="button"
              className="modal-close"
              aria-label="Close modal"
              onClick={() => setAddUserOpen(false)}
              disabled={creatingUser}
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleCreateUser}>
            <ErrorAlert message={userFormError} onDismiss={() => setUserFormError('')} />

            <div className="form-group">
              <label htmlFor="admUserName" className="form-label">
                Full Name
              </label>
              <input
                type="text"
                id="admUserName"
                className="form-control"
                placeholder="e.g. Haseeb Zahid"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admUserEmail" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="admUserEmail"
                className="form-control"
                placeholder="e.g. haseeb@gmail.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admUserRole" className="form-label">
                Account Role
              </label>
              <select
                id="admUserRole"
                className="form-control"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
              >
                <option value="user">Standard User (Student)</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="admUserPassword" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="admUserPassword"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAddUserOpen(false)}
                disabled={creatingUser}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={creatingUser}>
                {creatingUser ? (
                  <>
                    <Spinner size={16} />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Create User</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
