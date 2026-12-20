'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { budgetApi, categoryApi, extractErrorMessage } from '@/lib/api';
import { formatCurrency, getCurrentMonthString } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import { BudgetGaugeSkeleton, Skeleton, TableRowsSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';
import { ErrorAlert } from '@/components/ErrorAlert';

export default function BudgetPage() {
  const { currency } = useAuth();
  const { dataVersion } = useTransactionModal();

  const [expenseCategories, setExpenseCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);

  const [analysis, setAnalysis] = useState({
    items: [],
    totalBudget: 0,
    totalSpent: 0,
    overallPercentage: 0
  });
  const [loadingAnalysis, setLoadingAnalysis] = useState(true);
  const [filtering, setFiltering] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [budgetMonth, setBudgetMonth] = useState(getCurrentMonthString());
  const [budgetAmount, setBudgetAmount] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await categoryApi.list('expense');
      setExpenseCategories(cats);
      setSelectedCategory((prev) => prev || cats[0]?.name || '');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load expense categories'));
    } finally {
      setLoadingCats(false);
    }
  }, []);

  const loadAnalysis = useCallback(async (month = '', isRefresh = false) => {
    if (isRefresh) setFiltering(true);
    try {
      const data = await budgetApi.analysis(month || 'all');
      setAnalysis(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load budget analysis'));
    } finally {
      setLoadingAnalysis(false);
      setFiltering(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadAnalysis(filterMonth, !loadingAnalysis);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMonth, dataVersion]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setFormError('');
    const numericAmount = parseFloat(budgetAmount);
    if (!selectedCategory || Number.isNaN(numericAmount) || numericAmount <= 0) {
      const msg = 'Please enter a valid budget amount';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      await budgetApi.save({
        category: selectedCategory,
        amount: numericAmount,
        month: budgetMonth || undefined
      });
      toast.success(
        `Budget limit for ${selectedCategory} saved (${formatCurrency(numericAmount, currency)})`
      );
      setBudgetAmount('');
      await loadAnalysis(filterMonth, true);
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to save budget');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm('Remove this category budget target?')) return;
    setDeletingId(id);
    try {
      await budgetApi.remove(id);
      toast('Budget limit removed', { icon: 'ℹ️' });
      await loadAnalysis(filterMonth, true);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to remove budget'));
    } finally {
      setDeletingId(null);
    }
  };

  const cappedPercent = Math.min(analysis.overallPercentage, 100);
  const badgeClass =
    analysis.overallPercentage > 100
      ? 'badge badge-expense'
      : analysis.overallPercentage >= 75
        ? 'badge badge-warning'
        : 'badge badge-income';
  const badgeLabel =
    analysis.overallPercentage > 100
      ? `Exceeded (${analysis.overallPercentage}%)`
      : analysis.overallPercentage >= 75
        ? `Warning (${analysis.overallPercentage}%)`
        : `Healthy (${analysis.overallPercentage}%)`;
  const gaugeStroke =
    analysis.overallPercentage > 100
      ? 'var(--accent-expense)'
      : analysis.overallPercentage >= 75
        ? 'var(--accent-warning)'
        : 'var(--primary)';

  const showSkeletons = loadingAnalysis || filtering;

  return (
    <>
      <div style={{ marginBottom: '1.75rem' }}>
        <h2 className="text-2xl font-bold">Monthly Budget &amp; Spending Limits</h2>
        <p className="text-muted text-sm">
          Set category targets, control spending spikes, and stay financially disciplined.
        </p>
      </div>

      {/* 2 Column Section */}
      <div
        className="two-col-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-bold">Set Monthly Budget</h3>
            <span className="badge badge-primary">Target Allocation</span>
          </div>

          <form onSubmit={handleSaveBudget}>
            <ErrorAlert message={formError} onDismiss={() => setFormError('')} />

            <div className="form-group">
              <label htmlFor="budgetCategory" className="form-label">
                Category
              </label>
              {loadingCats ? (
                <Skeleton height={42} radius="var(--radius-md)" />
              ) : (
                <select
                  id="budgetCategory"
                  className="form-control"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  required
                >
                  {expenseCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.icon || ''} {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="budgetMonthInput" className="form-label">
                Budget Month
              </label>
              <input
                type="month"
                id="budgetMonthInput"
                className="form-control"
                value={budgetMonth}
                onChange={(e) => setBudgetMonth(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="budgetAmount" className="form-label">
                Budget Limit Amount ({currency.trim()})
              </label>
              <input
                type="number"
                id="budgetAmount"
                className="form-control"
                placeholder="Enter target budget (e.g. 500)"
                min="1"
                step="1"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: '0.5rem', width: '100%' }}
              disabled={submitting || loadingCats}
            >
              {submitting ? (
                <>
                  <Spinner size={16} />
                  <span>Saving Budget...</span>
                </>
              ) : (
                <span>Save Budget Target</span>
              )}
            </button>
          </form>
        </div>

        <div
          className="card"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div className="card-header">
            <h3 className="text-lg font-bold">Budget Overview</h3>
            {showSkeletons ? (
              <Skeleton width={96} height={22} className="skeleton-pill" />
            ) : (
              <span className={badgeClass}>{badgeLabel}</span>
            )}
          </div>

          {showSkeletons ? (
            <BudgetGaugeSkeleton size={150} />
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div
                style={{
                  position: 'relative',
                  width: 150,
                  height: 150,
                  margin: '0 auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <svg width="150" height="150" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                  <path
                    stroke="var(--border-color)"
                    strokeWidth="3"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    stroke={gaugeStroke}
                    strokeDasharray={`${cappedPercent}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {analysis.overallPercentage}%
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>
                    Spent vs Limit
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-around',
                  marginTop: '1.5rem',
                  fontSize: '0.9rem'
                }}
              >
                <div>
                  <span className="text-muted text-xs">Spent:</span>
                  <div className="font-bold text-expense">
                    {formatCurrency(analysis.totalSpent, currency)}
                  </div>
                </div>
                <div style={{ width: 1, background: 'var(--border-color)' }} />
                <div>
                  <span className="text-muted text-xs">Total Budget:</span>
                  <div className="font-bold text-primary">
                    {formatCurrency(analysis.totalBudget, currency)}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              textAlign: 'center',
              paddingTop: '0.5rem',
              borderTop: '1px solid var(--border-color)'
            }}
          >
            * Auto-calculated per category against matching month expense transactions.
          </div>
        </div>
      </div>

      {/* Category Budgets Progress Table */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <h3 className="text-lg font-bold">Category Limits &amp; Consumption</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {filtering && (
              <span className="api-sync-pill">
                <Spinner size={12} />
                <span>Syncing...</span>
              </span>
            )}
            <label htmlFor="budgetFilterMonth" className="text-xs font-semibold text-muted">
              FILTER MONTH:
            </label>
            <input
              type="month"
              id="budgetFilterMonth"
              className="form-control"
              style={{ width: 165, padding: '0.35rem 0.65rem' }}
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              title="Leave blank to view all months"
            />
            <span className="text-xs text-muted">
              {showSkeletons ? 'Loading...' : `${analysis.items.length} Active Limits`}
            </span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Budget Limit</th>
                <th>Current Spent</th>
                <th>Remaining</th>
                <th>Progress Bar</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {showSkeletons ? (
                <TableRowsSkeleton rows={5} columns={6} />
              ) : analysis.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No category budget limits set yet. Use the form above to add your first limit.
                  </td>
                </tr>
              ) : (
                analysis.items.map((item) => {
                  const barColor =
                    item.percentage > 100
                      ? 'var(--accent-expense)'
                      : item.percentage >= 75
                        ? 'var(--accent-warning)'
                        : 'var(--accent-income)';
                  const isDeleting = deletingId === item.id;

                  return (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>
                        {item.category}{' '}
                        <span className="text-xs text-muted">({item.month || ''})</span>
                      </td>
                      <td className="font-bold">{formatCurrency(item.amount, currency)}</td>
                      <td className="text-expense">{formatCurrency(item.spent, currency)}</td>
                      <td className={item.remaining < 0 ? 'text-expense font-bold' : 'text-income'}>
                        {formatCurrency(item.remaining, currency)}
                      </td>
                      <td style={{ width: '28%' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.75rem',
                            marginBottom: '0.25rem'
                          }}
                        >
                          <span>{item.percentage}% used</span>
                          <span>{item.remaining < 0 ? 'Exceeded' : 'Under Limit'}</span>
                        </div>
                        <div className="budget-progress-track">
                          <div
                            className="budget-progress-fill"
                            style={{
                              width: `${Math.min(item.percentage, 100)}%`,
                              background: barColor
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteBudget(item.id)}
                          title="Remove Limit"
                          disabled={isDeleting}
                        >
                          {isDeleting ? <Spinner size={14} /> : '🗑️'}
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
    </>
  );
}
