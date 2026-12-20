'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { extractErrorMessage, userApi } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { ProfileSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';

export default function ProfilePage() {
  const { user, refreshUser, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currency, setCurrency] = useState('$');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    let active = true;
    refreshUser()
      .then((fresh) => {
        const source = fresh || user;
        if (active && source) {
          setName(source.name || '');
          setEmail(source.email || '');
          setCurrency(source.currency || '$');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 3) {
      toast.error('Name must be at least 3 characters');
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await userApi.updateProfile({
        name: trimmedName,
        email: trimmedEmail,
        currency
      });
      updateUser(updated);
      setName(updated.name);
      setEmail(updated.email);
      setCurrency(updated.currency);
      toast.success('Profile and currency preferences updated!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const cur = currentPassword.trim();
    const next = newPassword.trim();
    const conf = confirmNewPassword.trim();

    if (next.length < 6) {
      toast.error('New password must be at least 6 characters long');
      return;
    }
    if (next !== conf) {
      toast.error('New passwords do not match!');
      return;
    }

    setSavingPassword(true);
    try {
      await userApi.changePassword({ currentPassword: cur, newPassword: next });
      toast.success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSyncAccount = async () => {
    setSyncing(true);
    try {
      const fresh = await refreshUser();
      if (fresh) {
        setName(fresh.name || '');
        setEmail(fresh.email || '');
        setCurrency(fresh.currency || '$');
      }
      toast('Synced latest account data from server!', { icon: 'ℹ️' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not refresh account'));
    } finally {
      setSyncing(false);
    }
  };

  return (
    <>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 className="text-2xl font-bold">Personal Profile &amp; Preferences</h2>
        <p className="text-muted text-sm">
          Update your personal account details, display preferences, and credentials.
        </p>
      </div>

      {loading ? (
        <ProfileSkeleton />
      ) : (
        <div
          className="two-col-grid"
          style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}
        >
          {/* Left Column */}
          <div className="card" style={{ textAlign: 'center', height: 'fit-content' }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 800,
                margin: '0 auto 1rem'
              }}
            >
              {getInitials(user?.name || name)}
            </div>

            <h3 className="text-lg font-bold">{user?.name || 'User'}</h3>
            <p className="text-xs text-muted" style={{ marginBottom: '1.25rem' }}>
              {user?.email || ''}
            </p>
            <span className="badge badge-primary" style={{ marginBottom: '1.5rem' }}>
              Active Account &bull; {user?.role === 'admin' ? 'Admin' : 'Student'}
            </span>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                textAlign: 'left',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '1.25rem'
              }}
            >
              <a
                href="#profileSection"
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start' }}
              >
                👤 Profile Information
              </a>
              <a
                href="#passwordSection"
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start' }}
              >
                🔒 Change Password
              </a>
              <a
                href="#profCurrency"
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Currency Preferences
              </a>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                style={{ marginTop: '0.75rem', justifyContent: 'center' }}
                onClick={handleSyncAccount}
                disabled={syncing}
              >
                {syncing ? (
                  <>
                    <Spinner size={14} />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <span>🔄 Refresh Account Data</span>
                )}
              </button>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card" id="profileSection">
              <div className="card-header">
                <h3 className="text-lg font-bold">Profile Details</h3>
                <span className="badge badge-primary">Account Owner</span>
              </div>

              <form onSubmit={handleProfileSubmit}>
                <div className="form-group">
                  <label htmlFor="profName" className="form-label">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="profName"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="profEmail" className="form-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="profEmail"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="profCurrency" className="form-label">
                    Default Currency Symbol
                  </label>
                  <select
                    id="profCurrency"
                    className="form-control"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="$">$ (USD - United States Dollar)</option>
                    <option value="Rs. ">Rs. (PKR - Pakistani Rupee)</option>
                    <option value="€">€ (EUR - Euro)</option>
                    <option value="£">£ (GBP - British Pound)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ marginTop: '0.5rem' }}
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <>
                      <Spinner size={16} />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Update Profile</span>
                  )}
                </button>
              </form>
            </div>

            <div className="card" id="passwordSection">
              <div className="card-header">
                <h3 className="text-lg font-bold">Security &amp; Password</h3>
                <span className="badge badge-warning">Credentials</span>
              </div>

              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label htmlFor="currentPassword" className="form-label">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    className="form-control"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword" className="form-label">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmNewPassword" className="form-label">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmNewPassword"
                    className="form-control"
                    placeholder="Re-type new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-secondary"
                  style={{ marginTop: '0.5rem' }}
                  disabled={savingPassword}
                >
                  {savingPassword ? (
                    <>
                      <Spinner size={16} />
                      <span>Changing...</span>
                    </>
                  ) : (
                    <span>Change Password</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
