'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/api';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Spinner } from '@/components/Spinner';
import { ErrorAlert } from '@/components/ErrorAlert';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('user@gmail.com');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fillDemoUser = () => {
    setEmail('user@gmail.com');
    setPassword('password123');
    setEmailError(false);
    setPasswordError(false);
    setFormError('');
    toast('Loaded demo Student/User credentials', { icon: 'ℹ️' });
  };

  const fillDemoAdmin = () => {
    setEmail('admin@expensetracker.com');
    setPassword('adminpassword');
    setEmailError(false);
    setPasswordError(false);
    setFormError('');
    toast('Loaded demo Admin credentials', { icon: 'ℹ️' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const emailVal = email.trim();
    const passVal = password.trim();

    const invalidEmail = !EMAIL_REGEX.test(emailVal);
    const invalidPass = passVal.length < 6;
    setEmailError(invalidEmail);
    setPasswordError(invalidPass);
    if (invalidEmail || invalidPass) return;

    setSubmitting(true);
    try {
      const user = await login(emailVal, passVal, rememberMe);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const message = extractErrorMessage(err, 'Invalid email or password.');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}
      >
        <Link
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--text-main)' }}
        >
          <div className="brand-icon" style={{ width: 30, height: 30, fontSize: '0.9rem' }}>
            ₹
          </div>
          <span>ExpenseTracker</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <h1 className="text-2xl font-bold" style={{ marginBottom: '0.35rem' }}>
            Welcome Back
          </h1>
          <p className="text-muted text-sm">Log in to manage your income &amp; expenses</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <ErrorAlert message={formError} onDismiss={() => setFormError('')} />

          <div className={`form-group ${emailError ? 'has-error' : ''}`}>
            <label htmlFor="loginEmail" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="loginEmail"
              className="form-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (formError) setFormError('');
              }}
              required
            />
            <span className="form-error">Please enter a valid email address</span>
          </div>

          <div className={`form-group ${passwordError ? 'has-error' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="loginPassword" className="form-label">
                Password
              </label>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  window.alert('Demo reset instructions sent! Password is password123');
                }}
                className="text-xs text-primary"
                style={{ fontWeight: 600 }}
              >
                Forgot Password?
              </a>
            </div>
            <input
              type="password"
              id="loginPassword"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (formError) setFormError('');
              }}
              required
            />
            <span className="form-error">Password must be at least 6 characters</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ accentColor: 'var(--primary)' }}
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem' }}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Spinner size={18} />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <LogIn size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary font-semibold" style={{ textDecoration: 'underline' }}>
            Register
          </Link>
        </div>

        <div className="demo-credentials-box">
          <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
            ⚡ Quick Fill Demo Logins:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoUser} style={{ flex: 1 }}>
              👤 Student / User
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoAdmin} style={{ flex: 1 }}>
              🛡️ Admin
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Bahria University Karachi Campus &bull; Web App Development
      </div>
    </div>
  );
}
