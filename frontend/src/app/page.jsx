import Link from 'next/link';
import { ArrowRight, CircleDollarSign } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function LandingPage() {
  return (
    <>
      <header className="landing-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-icon">
            <CircleDollarSign size={22} strokeWidth={2.5} />
          </div>
          <span className="brand-title">ExpenseTracker</span>
        </div>

        <nav className="landing-nav">
          <Link href="/" className="font-semibold text-primary">
            Home
          </Link>
          <a href="#features" className="text-muted">
            Features
          </a>
          <Link href="/dashboard" className="text-muted">
            Live Demo
          </Link>
          <Link href="/admin" className="text-muted">
            Admin Portal
          </Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <ThemeToggle />
          <Link href="/login" className="btn btn-secondary">
            Login
          </Link>
          <Link href="/register" className="btn btn-primary">
            Register
          </Link>
        </div>
      </header>

      <main className="hero-container">
        <section className="hero-section">
          <div>
            <div className="hero-tag">
              <span>✨</span> Web Application Development — Assignment 2
            </div>
            <h1 className="hero-title">Take Control of Your Money</h1>
            <p className="hero-subtitle">
              Track your daily income, manage monthly expenses, set proactive budget limits, and
              gain clear financial insights with interactive analytics.
            </p>
            <div className="hero-buttons">
              <Link
                href="/dashboard"
                className="btn btn-primary"
                style={{ padding: '0.85rem 1.75rem', fontSize: '1.05rem' }}
              >
                <span>Get Started</span>
                <ArrowRight size={20} />
              </Link>
              <Link
                href="/login"
                className="btn btn-secondary"
                style={{ padding: '0.85rem 1.5rem', fontSize: '1.05rem' }}
              >
                Sign In
              </Link>
            </div>
            <div
              style={{
                display: 'flex',
                gap: '2rem',
                marginTop: '2.5rem',
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
                flexWrap: 'wrap'
              }}
            >
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>
                  JWT
                </strong>
                Secured Auth
              </div>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>
                  Real-Time
                </strong>
                Analytics
              </div>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>
                  Budget
                </strong>
                Alerts
              </div>
            </div>
          </div>

          <div className="hero-card-preview">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem'
              }}
            >
              <div>
                <span
                  className="text-xs text-muted"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
                >
                  Current Balance
                </span>
                <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  $1,300.00
                </div>
              </div>
              <span className="badge badge-income" style={{ fontSize: '0.85rem' }}>
                +24.5% this month
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}
            >
              <div
                style={{
                  background: 'var(--accent-income-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem'
                }}
              >
                <div className="text-xs" style={{ color: 'var(--accent-income)', fontWeight: 600 }}>
                  TOTAL INCOME
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent-income)' }}>
                  $2,500.00
                </div>
              </div>
              <div
                style={{
                  background: 'var(--accent-expense-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem'
                }}
              >
                <div className="text-xs" style={{ color: 'var(--accent-expense)', fontWeight: 600 }}>
                  TOTAL EXPENSES
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent-expense)' }}>
                  $1,200.00
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span>💼</span>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Monthly Salary</div>
                    <div className="text-xs text-muted">10 Apr 2025</div>
                  </div>
                </div>
                <span className="font-bold text-income">+$2,500</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span>🍔</span>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Food &amp; Groceries</div>
                    <div className="text-xs text-muted">12 Apr 2025</div>
                  </div>
                </div>
                <span className="font-bold text-expense">-$50</span>
              </div>
            </div>

            <div className="floating-badge" style={{ bottom: -20, right: -15 }}>
              <span style={{ fontSize: '1.25rem' }}>🎯</span>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Budget Safe</div>
                <div className="text-xs text-muted">70% utilized</div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" style={{ marginTop: '5rem' }}>
          <div style={{ textAlign: 'center', maxWidth: 650, margin: '0 auto 3rem' }}>
            <span className="hero-tag">System Modules</span>
            <h2 className="text-3xl font-bold" style={{ marginBottom: '0.75rem' }}>
              Engineered for Complete Financial Control
            </h2>
            <p className="text-muted">
              Explore the functional modules designed per our project proposal specifications.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-box">
              <div className="feature-icon-box">📊</div>
              <h3 className="text-lg font-bold" style={{ marginBottom: '0.5rem' }}>
                Dynamic Dashboard
              </h3>
              <p className="text-muted text-sm">
                Instant visual overview of total income, current expenses, net savings balance, and
                recent transaction log.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-box">💳</div>
              <h3 className="text-lg font-bold" style={{ marginBottom: '0.5rem' }}>
                CRUD Transactions
              </h3>
              <p className="text-muted text-sm">
                Record, edit, update, and delete income and expense items with customizable
                categories, dates, and amounts.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-box">🎯</div>
              <h3 className="text-lg font-bold" style={{ marginBottom: '0.5rem' }}>
                Budget Planner
              </h3>
              <p className="text-muted text-sm">
                Define monthly category caps, monitor progress bars in real-time, and prevent
                budget overspending.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-box">📈</div>
              <h3 className="text-lg font-bold" style={{ marginBottom: '0.5rem' }}>
                Reports &amp; Analytics
              </h3>
              <p className="text-muted text-sm">
                Visual category distribution breakdown and cash flow trends powered by
                high-performance interactive charts.
              </p>
            </div>
          </div>
        </section>

        <section className="assignment-credits">
          <div
            style={{
              display: 'inline-block',
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.5rem'
            }}
          >
            Bahria University — Karachi Campus
          </div>
          <h3 className="text-xl font-bold" style={{ marginBottom: '0.5rem' }}>
            Web Application Development (Next.js Frontend + Express API)
          </h3>
          <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>
            <strong>Submitted to:</strong> Ms. Mahnoor Tariq &bull;{' '}
            <strong>Group Members:</strong> Amna Yousaf (02-115242-091), Hafsah Sabih
            (02-115242-011), Faraz Tariq (02-115242-089), Haseeb Zahid (02-115242-130)
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Launch Dashboard
            </Link>
            <Link href="/admin" className="btn btn-secondary btn-sm">
              Admin View
            </Link>
          </div>
        </section>
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.875rem'
        }}
      >
        &copy; 2025 - 2026 Personal Expense Tracker. Built with Next.js, Express &amp; MongoDB.
      </footer>
    </>
  );
}
