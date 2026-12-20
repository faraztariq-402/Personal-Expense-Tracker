'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { DollarSign, TrendingDown, TrendingUp } from 'lucide-react';
import { extractErrorMessage, reportApi } from '@/lib/api';
import { formatCurrency, formatMonthLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import { ChartSkeleton, StatCardsSkeleton, TableRowsSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const DOUGHNUT_COLORS = [
  '#f59e0b',
  '#3b82f6',
  '#ef4444',
  '#ec4899',
  '#8b5cf6',
  '#10b981',
  '#06b6d4',
  '#6366f1'
];

export default function ReportsPage() {
  const { currency } = useAuth();
  const { theme } = useTheme();
  const { dataVersion } = useTransactionModal();

  const [report, setReport] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [loading, setLoading] = useState(true);
  const [switchingPeriod, setSwitchingPeriod] = useState(false);

  const loadReports = useCallback(async (period = '', isSwitch = false) => {
    if (isSwitch) setSwitchingPeriod(true);
    try {
      const data = await reportApi.get(period || undefined);
      setReport(data);
      setSelectedPeriod(data.period || 'all');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load reports'));
    } finally {
      setLoading(false);
      setSwitchingPeriod(false);
    }
  }, []);

  useEffect(() => {
    loadReports(selectedPeriod, Boolean(report));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataVersion]);

  const handlePeriodChange = (nextPeriod) => {
    setSelectedPeriod(nextPeriod);
    loadReports(nextPeriod, true);
  };

  const isDark = theme === 'dark';
  const textColor = isDark ? '#f8fafc' : '#0f172a';
  const mutedTextColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';

  const breakdown = useMemo(() => report?.categoryBreakdown ?? [], [report]);
  const summary = report?.summary ?? { totalIncome: 0, totalExpense: 0, netBalance: 0 };
  const hasExpenses = breakdown.length > 0;

  const doughnutData = useMemo(
    () => ({
      labels: hasExpenses ? breakdown.map((b) => b.category) : ['No Expenses'],
      datasets: [
        {
          data: hasExpenses ? breakdown.map((b) => b.amount) : [1],
          backgroundColor: hasExpenses
            ? breakdown.map((_, i) => DOUGHNUT_COLORS[i % DOUGHNUT_COLORS.length])
            : ['#94a3b8'],
          borderWidth: 2,
          borderColor: isDark ? '#111827' : '#ffffff'
        }
      ]
    }),
    [breakdown, hasExpenses, isDark]
  );

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            font: { family: 'Outfit', size: 12 },
            padding: 14
          }
        },
        tooltip: {
          callbacks: {
            label(item) {
              if (!hasExpenses) return ' No expenses recorded';
              const val = Number(item.raw || 0);
              const pct =
                summary.totalExpense > 0
                  ? ((val / summary.totalExpense) * 100).toFixed(1)
                  : '0';
              return ` ${item.label}: ${formatCurrency(val, currency)} (${pct}%)`;
            }
          }
        }
      }
    }),
    [currency, hasExpenses, summary.totalExpense, textColor]
  );

  const barData = useMemo(
    () => ({
      labels: ['Total Income', 'Total Expenses', 'Net Balance'],
      datasets: [
        {
          label: 'Amount',
          data: [summary.totalIncome, summary.totalExpense, summary.netBalance],
          backgroundColor: [
            '#10b981',
            '#f43f5e',
            summary.netBalance >= 0 ? '#4f46e5' : '#f59e0b'
          ],
          borderRadius: 8,
          borderSkipped: false
        }
      ]
    }),
    [summary]
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(item) {
              return ` ${formatCurrency(Number(item.raw || 0), currency)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            color: mutedTextColor,
            callback(value) {
              return formatCurrency(Number(value), currency);
            }
          },
          grid: { color: gridColor }
        },
        x: {
          ticks: { color: mutedTextColor, font: { family: 'Outfit', weight: 600 } },
          grid: { display: false }
        }
      }
    }),
    [currency, gridColor, mutedTextColor]
  );

  const showSkeletons = loading || switchingPeriod;

  return (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h2 className="text-2xl font-bold">Monthly Spending Reports</h2>
          <p className="text-muted text-sm">Visual summaries and spending distribution analysis.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {switchingPeriod && (
            <span className="api-sync-pill">
              <Spinner size={12} />
              <span>Loading...</span>
            </span>
          )}
          <label htmlFor="reportMonthPicker" className="text-xs font-semibold text-muted">
            SELECT PERIOD:
          </label>
          <select
            id="reportMonthPicker"
            className="form-control"
            style={{ width: 170 }}
            value={selectedPeriod || 'all'}
            onChange={(e) => handlePeriodChange(e.target.value)}
            disabled={loading}
          >
            {(report?.availableMonths || []).map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* 3 Stat Cards */}
      {showSkeletons ? (
        <StatCardsSkeleton count={3} showBadge={false} />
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
              <TrendingUp size={24} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Total Income</div>
              <div className="stat-value text-income">
                {formatCurrency(summary.totalIncome, currency)}
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon expense">
              <TrendingDown size={24} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-value text-expense">
                {formatCurrency(summary.totalExpense, currency)}
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon balance">
              <DollarSign size={24} strokeWidth={2.5} />
            </div>
            <div className="stat-info">
              <div className="stat-label">Net Balance</div>
              <div className="stat-value text-primary">
                {formatCurrency(summary.netBalance, currency)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2 Chart Cards */}
      <div
        className="two-col-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}
      >
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-bold">Category Distribution</h3>
            <span className="badge badge-primary">Expense Shares</span>
          </div>
          {showSkeletons ? (
            <ChartSkeleton height={280} />
          ) : (
            <div style={{ position: 'relative', height: 280 }}>
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-bold">Cash Flow (Income vs Expenses)</h3>
            <span className="badge badge-income">Financial Trend</span>
          </div>
          {showSkeletons ? (
            <ChartSkeleton height={280} />
          ) : (
            <div style={{ position: 'relative', height: 280 }}>
              <Bar data={barData} options={barOptions} />
            </div>
          )}
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-bold">Detailed Spending Breakdown</h3>
          <span className="text-xs text-muted">
            {showSkeletons
              ? 'Loading...'
              : `${breakdown.length} Categor${breakdown.length === 1 ? 'y' : 'ies'} Active`}
          </span>
        </div>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Total Spent</th>
                <th>Share of Expenses</th>
                <th>Relative Proportion</th>
              </tr>
            </thead>
            <tbody>
              {showSkeletons ? (
                <TableRowsSkeleton rows={4} columns={4} />
              ) : breakdown.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No expense breakdown available for this period.
                  </td>
                </tr>
              ) : (
                breakdown.map(({ category, amount, percentage }) => (
                  <tr key={category}>
                    <td style={{ fontWeight: 600 }}>{category}</td>
                    <td className="font-bold text-expense">
                      {formatCurrency(amount, currency)}
                    </td>
                    <td>
                      <span className="badge badge-warning">{percentage}% of total</span>
                    </td>
                    <td style={{ width: '30%' }}>
                      <div
                        style={{
                          background: 'var(--bg-card-subtle)',
                          height: 8,
                          borderRadius: 999,
                          overflow: 'hidden'
                        }}
                      >
                        <div
                          style={{
                            background: 'var(--primary)',
                            width: `${percentage}%`,
                            height: '100%',
                            borderRadius: 999
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
