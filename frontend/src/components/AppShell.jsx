'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  BarChart3,
  DollarSign,
  LayoutGrid,
  Lock,
  LogOut,
  Menu,
  Tag,
  Target,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import { getInitials } from '@/lib/format';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TransactionModal } from '@/components/TransactionModal';
import { Spinner } from '@/components/Spinner';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/categories': 'Category Management',
  '/reports': 'Reports & Analytics',
  '/budget': 'Budget Planner',
  '/profile': 'Account Settings'
};

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/transactions', label: 'Transactions', icon: DollarSign },
  { href: '/categories', label: 'Categories', icon: Tag },
  { href: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { href: '/budget', label: 'Budget Planner', icon: Target },
  { href: '/profile', label: 'Profile / Settings', icon: UserIcon }
];

export function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isReady, isAuthenticated, logout } = useAuth();
  const { openModal } = useTransactionModal();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isReady, isAuthenticated, router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (!isReady || !isAuthenticated) {
    return (
      <div className="auth-loading-screen">
        <Spinner size={34} />
        <p className="text-sm font-semibold">Checking your session...</p>
      </div>
    );
  }

  const pageTitle = PAGE_TITLES[pathname] || 'Dashboard';
  const showHeaderAddBtn = pathname === '/dashboard';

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

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">₹</div>
          <span className="brand-title">ExpenseTracker</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`nav-link ${pathname === href ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          ))}

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <Link href="/admin" className="nav-link" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              <Lock size={20} />
              <span>Admin Portal</span>
            </Link>
          </div>
        </nav>

        <div className="sidebar-footer">
          <a
            href="#"
            onClick={handleLogout}
            className="nav-link"
            style={{ color: 'var(--accent-expense)' }}
          >
            <LogOut size={20} />
            <span>Logout</span>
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
            <h1 className="text-xl font-bold">{pageTitle}</h1>
          </div>

          <div className="nav-right">
            {showHeaderAddBtn && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openModal()}
              >
                <span>+ Add Transaction</span>
              </button>
            )}

            <ThemeToggle />

            <Link href="/profile" className="user-profile-badge">
              <div className="user-avatar">{getInitials(user?.name)}</div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <div className="text-xs font-semibold">{user?.name || 'User'}</div>
                {pathname === '/dashboard' && (
                  <div className="text-xs text-muted" style={{ fontSize: '0.7rem' }}>
                    {user?.email || ''}
                  </div>
                )}
              </div>
            </Link>
          </div>
        </header>

        <main className="content-body">{children}</main>
      </div>

      <TransactionModal />
    </div>
  );
}
