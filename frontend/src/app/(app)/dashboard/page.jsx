'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowDown, ArrowUp, CreditCard } from 'lucide-react';
import { budgetApi, extractErrorMessage, transactionApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import {
  BudgetGaugeSkeleton,
  StatCardsSkeleton,
  TableRowsSkeleton
} from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';

export default function DashboardPage() {
  const { user, currency } = useAuth();
  const { openModal, dataVersion } = useTransactionModal();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    remainingBalance: 0,
    expensePercentageOfIncome: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [budget, setBudget] = useState({
    items: [],
    totalBudget: 0,
    totalSpent: 0,
    overallPercentage: 0
  });

  const loadDashboard = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    try {
      const [summaryData, txnsData, budgetData] = await Promise.all([
        transactionApi.summary(),
        transactionApi.list({ limit: 5 }),
        budgetApi.analysis()
      ]);
      setSummary(summaryData);
      setRecentTransactions(txnsData);
      setBudget(budgetData);
      if (isManualRefresh) {
        toast('Dashboard synced with database!', { icon: 'ℹ️' });
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard data'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard, dataVersion]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    setDeletingId(id);
    try {
      await transactionApi.remove(id);
      toast.success('Transaction deleted successfully');
      await loadDashboard(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete transaction'));
    } finally {
      setDeletingId(null);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'User';
  const cappedPercent = Math.min(budget.overallPercentage, 100);
  const gaugeStroke =
    budget.overallPercentage > 90
      ? 'var(--accent-expense)'
      : budget.overallPercentage > 75
        ? 'var(--accent-warning)'
        : 'var(--primary)';

  return (
    <>
      {/* Welcome Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h2 className="text-2xl font-bold">Welcome Back, {firstName}! 👋</h2>
          <p className="text-muted text-sm">
            Here is your live financial activity and spending overview.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadDashboard(true)}
            disabled={refreshing || loading}
            title="Reload latest data from MongoDB"
          >
            {refreshing ? (
              <>
                <Spinner size={14} />
                <span>Syncing...</span>
              </>
            ) : (
              <span>🔄 Refresh Data</span>
            )}
          </button>
          <Link href="/reports" className="btn btn-secondary btn-sm">
            📊 View Analytics
          </Link>
        </div>
      </div>

      {/* 3 Stat Cards */}
      {loading ? (
        <StatCardsSkeleton count={3} showBadge />
      ) : (
        <div
          className="stat-cards-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}
        >
          <div className="stat-card">
            <div className="stat-icon income">
              <ArrowUp size={26} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Total Income</div>
              <div className="stat-value text-income">
                {formatCurrency(summary.totalIncome, currency)}
              </div>
              <span className="badge badge-income" style={{ marginTop: '0.4rem' }}>
                + Steady Inflow
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon expense">
              <ArrowDown size={26} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value text-expense">
                {formatCurrency(summary.totalExpenses, currency)}
              </div>
              <span className="badge badge-expense" style={{ marginTop: '0.4rem' }}>
                - {summary.expensePercentageOfIncome || 0}% of Income
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon balance">
              <CreditCard size={26} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Remaining Balance</div>
              <div className="stat-value text-primary">
                {formatCurrency(summary.remainingBalance, currency)}
              </div>
              <span className="badge badge-primary" style={{ marginTop: '0.4rem' }}>
                Net Savings
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2 Column Layout */}
      <div
        className="dashboard-grid"
        style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}
      >
        {/* Recent Transactions Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="text-lg font-bold">Recent Transactions</h3>
              <p className="text-xs text-muted">
                Latest financial entries recorded in your account
              </p>
            </div>
            <Link href="/transactions" className="btn btn-secondary btn-sm">
              View All &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableRowsSkeleton rows={5} columns={6} />
                ) : recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
                      No transactions recorded yet. Click &quot;+ Add Transaction&quot; to start!
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((txn) => {
                    const isIncome = txn.type === 'income';
                    const isDeleting = deletingId === txn.id;
                    return (
                      <tr key={txn.id}>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {formatDate(txn.date)}
                        </td>
                        <td style={{ fontWeight: 600 }}>{txn.description}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: 'var(--bg-card-subtle)',
                              border: '1px solid var(--border-color)'
                            }}
                          >
                            {txn.category}
                          </span>
                        </td>
                        <td className={`font-bold ${isIncome ? 'text-income' : 'text-expense'}`}>
                          {isIncome ? '+' : '-'}
                          {formatCurrency(txn.amount, currency)}
                        </td>
                        <td>
                          <span className={`badge ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                            {txn.type.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openModal(txn)}
                              title="Edit"
                              disabled={isDeleting}
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(txn.id)}
                              title="Delete"
                              disabled={isDeleting}
                            >
                              {isDeleting ? <Spinner size={14} /> : '🗑️'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side Widgets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-bold">Budget Status</h3>
              <Link href="/budget" className="text-xs text-primary font-semibold">
                Manage
              </Link>
            </div>

            {loading ? (
              <BudgetGaugeSkeleton size={130} />
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div
                  style={{
                    position: 'relative',
                    width: 130,
                    height: 130,
                    margin: '0 auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <svg width="130" height="130" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                    <path
                      stroke="var(--border-color)"
                      strokeWidth="3.5"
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
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      {budget.overallPercentage}%
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>
                      Spent
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-around',
                    marginTop: '1.25rem',
                    fontSize: '0.85rem'
                  }}
                >
                  <div>
                    <span className="text-muted text-xs">Total Spent</span>
                    <div className="font-bold text-expense">
                      {formatCurrency(budget.totalSpent, currency)}
                    </div>
                  </div>
                  <div style={{ width: 1, background: 'var(--border-color)' }} />
                  <div>
                    <span className="text-muted text-xs">Total Budget</span>
                    <div className="font-bold">
                      {formatCurrency(budget.totalBudget, currency)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            className="card"
            style={{ background: 'linear-gradient(135deg, var(--bg-card), var(--primary-light))' }}
          >
            <h3 className="text-lg font-bold" style={{ marginBottom: '0.5rem' }}>
              Quick Transaction
            </h3>
            <p className="text-xs text-muted" style={{ marginBottom: '1.25rem' }}>
              Quickly log an unexpected cash inflow or expense receipt right now.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => openModal()}
            >
              <span>+ Log New Transaction</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
