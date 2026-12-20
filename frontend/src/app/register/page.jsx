'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { UserPlus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { extractErrorMessage } from '@/lib/api';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Spinner } from '@/components/Spinner';
import { ErrorAlert } from '@/components/ErrorAlert';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nameVal = name.trim();
    const emailVal = email.trim();
    const passVal = password.trim();
    const confirmVal = confirmPassword.trim();

    const nextErrors = {
      name: nameVal.length < 3,
      email: !EMAIL_REGEX.test(emailVal),
      password: passVal.length < 6,
      confirmPassword: confirmVal !== passVal
    };
    setErrors(nextErrors);

    if (!termsAccepted) {
      const msg = 'Please agree to the Terms of Service & Privacy Policy.';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      await register(nameVal, emailVal, passVal);
      toast.success('Account created successfully! Welcome aboard.');
      router.push('/dashboard');
    } catch (err) {
      const message = extractErrorMessage(err, 'Could not create account.');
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
          maxWidth: 460,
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

      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="auth-header">
          <h1 className="text-2xl font-bold" style={{ marginBottom: '0.35rem' }}>
            Create Your Account
          </h1>
          <p className="text-muted text-sm">Join to track and master your personal finances</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <ErrorAlert message={formError} onDismiss={() => setFormError('')} />

          <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
            <label htmlFor="regName" className="form-label">
              Full Name
            </label>
            <input
              type="text"
              id="regName"
              className="form-control"
              placeholder="e.g. Faraz Tariq"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <span className="form-error">Full name must be at least 3 characters long</span>
          </div>

          <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
            <label htmlFor="regEmail" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="regEmail"
              className="form-control"
              placeholder="e.g. faraz@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <span className="form-error">Please enter a valid email address</span>
          </div>

          <div className={`form-group ${errors.password ? 'has-error' : ''}`}>
            <label htmlFor="regPass" className="form-label">
              Password
            </label>
            <input
              type="password"
              id="regPass"
              className="form-control"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="form-error">Password must be at least 6 characters</span>
          </div>

          <div className={`form-group ${errors.confirmPassword ? 'has-error' : ''}`}>
            <label htmlFor="regConfirmPass" className="form-label">
              Confirm Password
            </label>
            <input
              type="password"
              id="regConfirmPass"
              className="form-control"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <span className="form-error">Passwords do not match</span>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                fontSize: '0.825rem',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                style={{ marginTop: 3, accentColor: 'var(--primary)' }}
              />
              <span>I agree to the Terms of Service &amp; Privacy Policy for assignment evaluation.</span>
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
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <UserPlus size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link href="/login" className="text-primary font-semibold" style={{ textDecoration: 'underline' }}>
            Login
          </Link>
        </div>
      </div>

      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Bahria University Karachi Campus &bull; Project Proposal Execution
      </div>
    </div>
  );
}
