/**
 * ==============================================================================
 * REPORTS & ANALYTICS CONTROLLER (js/reports.js)
 * ==============================================================================
 * Fetches monthly/all-time financial summaries & category breakdown from API.
 * ==============================================================================
 */

let categoryChartInstance = null;
let cashflowChartInstance = null;
let lastReportData = null;

document.addEventListener('DOMContentLoaded', () => {
  renderReports();

  const monthPicker = document.getElementById('reportMonthPicker');
  if (monthPicker) {
    monthPicker.addEventListener('change', () => {
      renderReports(monthPicker.value);
    });
  }

  window.addEventListener('transactionDataChanged', () => {
    const picker = document.getElementById('reportMonthPicker');
    renderReports(picker ? picker.value : '');
  });

  window.addEventListener('themeChanged', () => {
    if (lastReportData) {
      drawReportCharts(lastReportData);
    }
  });
});

function formatMonthLabel(ym) {
  if (ym === 'all') return 'All Time';
  const [year, month] = ym.split('-').map(Number);
  if (!year || !month) return ym;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function syncMonthPickerOptions(availableMonths, activePeriod) {
  const monthPicker = document.getElementById('reportMonthPicker');
  if (!monthPicker) return;

  const months = availableMonths && availableMonths.length > 0 ? availableMonths : [];
  const optionsHtml = months
    .map((m) => `<option value="${escapeHTML(m)}">${escapeHTML(formatMonthLabel(m))}</option>`)
    .join('') + `<option value="all">All Time</option>`;

  monthPicker.innerHTML = optionsHtml;
  monthPicker.value = activePeriod || (months[0] || 'all');
}

async function renderReports(requestedPeriod = '') {
  try {
    const report = await window.store.getReports(requestedPeriod);
    lastReportData = report;

    syncMonthPickerOptions(report.availableMonths, report.period);

    const { totalIncome, totalExpense, netBalance } = report.summary;
    const incEl = document.getElementById('repIncome');
    const expEl = document.getElementById('repExpense');
    const balEl = document.getElementById('repBalance');
    const countLabel = document.getElementById('categoryCountLabel');

    if (incEl) incEl.textContent = window.store.formatCurrency(totalIncome);
    if (expEl) expEl.textContent = window.store.formatCurrency(totalExpense);
    if (balEl) balEl.textContent = window.store.formatCurrency(netBalance);
    if (countLabel) {
      const count = report.categoryBreakdown.length;
      countLabel.textContent = `${count} Categor${count === 1 ? 'y' : 'ies'} Active`;
    }

    drawReportCharts(report);
    renderCategoryBreakdownTable(report.categoryBreakdown);
  } catch (err) {
    showToast(err.message || 'Failed to load reports', 'error');
  }
}

function drawReportCharts(report) {
  const { totalIncome, totalExpense } = report.summary;
  renderCategoryDoughnut(report.categoryBreakdown, totalExpense);
  renderCashflowBar(totalIncome, totalExpense);
}

function renderCategoryDoughnut(breakdown, totalExpense) {
  const ctx = document.getElementById('categoryChart')?.getContext('2d');
  if (!ctx) return;

  const labels = breakdown.map((b) => b.category);
  const data = breakdown.map((b) => b.amount);
  const colors = [
    '#f59e0b', '#3b82f6', '#ef4444', '#ec4899',
    '#8b5cf6', '#10b981', '#06b6d4', '#6366f1'
  ];

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  const hasExpenses = labels.length > 0;
  if (!hasExpenses) {
    labels.push('No Expenses');
    data.push(1);
    colors.splice(0, colors.length, '#94a3b8');
  }

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#f8fafc' : '#0f172a';

  if (typeof Chart !== 'undefined') {
    categoryChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: labels.map((_, i) => colors[i % colors.length]),
          borderWidth: 2,
          borderColor: isDark ? '#111827' : '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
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
                const val = item.raw;
                const pct = totalExpense > 0 ? ((val / totalExpense) * 100).toFixed(1) : 0;
                return ` ${item.label}: ${window.store.formatCurrency(val)} (${pct}%)`;
              }
            }
          }
        },
        cutout: '65%'
      }
    });
  }
}

function renderCashflowBar(income, expense) {
  const ctx = document.getElementById('cashflowBarChart')?.getContext('2d');
  if (!ctx) return;

  if (cashflowChartInstance) {
    cashflowChartInstance.destroy();
  }

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';

  const netBalance = income - expense;

  if (typeof Chart !== 'undefined') {
    cashflowChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Total Income', 'Total Expenses', 'Net Balance'],
        datasets: [{
          label: 'Amount',
          data: [income, expense, netBalance],
          backgroundColor: ['#10b981', '#f43f5e', netBalance >= 0 ? '#4f46e5' : '#f59e0b'],
          borderRadius: 8,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label(item) {
                return ` ${window.store.formatCurrency(item.raw)}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: textColor,
              callback(v) { return window.store.formatCurrency(v); }
            },
            grid: { color: gridColor }
          },
          x: {
            ticks: { color: textColor, font: { family: 'Outfit', weight: '600' } },
            grid: { display: false }
          }
        }
      }
    });
  }
}

function renderCategoryBreakdownTable(breakdown) {
  const tbody = document.getElementById('categoryDetailTableBody');
  if (!tbody) return;

  if (!breakdown || breakdown.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No expense breakdown available for this period.</td></tr>`;
    return;
  }

  tbody.innerHTML = breakdown.map(({ category, amount, percentage }) => `
    <tr>
      <td style="font-weight:600;">${escapeHTML(category)}</td>
      <td class="font-bold text-expense">${window.store.formatCurrency(amount)}</td>
      <td>
        <span class="badge badge-warning">${percentage}% of total</span>
      </td>
      <td style="width:30%;">
        <div style="background:var(--bg-card-subtle); height:8px; border-radius:999px; overflow:hidden;">
          <div style="background:var(--primary); width:${percentage}%; height:100%; border-radius:999px;"></div>
        </div>
      </td>
    </tr>
  `).join('');
}
