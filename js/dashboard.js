/**
 * ==============================================================================
 * DASHBOARD CONTROLLER (js/dashboard.js)
 * ==============================================================================
 * Fetches live financial summary, recent transactions, and budget gauge from API.
 * ==============================================================================
 */

let dashboardTransactions = [];

document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();

  window.addEventListener('transactionDataChanged', () => {
    renderDashboard();
  });

  const addHeaderBtn = document.getElementById('btnAddTxnHeader');
  const quickAddBtn = document.getElementById('btnQuickAddExpense');
  if (addHeaderBtn) addHeaderBtn.addEventListener('click', () => openTransactionModal());
  if (quickAddBtn) quickAddBtn.addEventListener('click', () => openTransactionModal());

  const seedBtn = document.getElementById('btnSeedDemo');
  if (seedBtn) {
    seedBtn.textContent = '🔄 Refresh Data';
    seedBtn.title = 'Reload latest data from MongoDB';
    seedBtn.addEventListener('click', async () => {
      await renderDashboard();
      showToast('Dashboard synced with database!', 'info');
    });
  }
});

async function renderDashboard() {
  const user = window.store.getCurrentUser();
  if (user) {
    const greetingEl = document.getElementById('greetingUser');
    if (greetingEl) {
      greetingEl.textContent = `Welcome Back, ${user.name.split(' ')[0]}! 👋`;
    }
  }

  try {
    const [summary, recentTxns, budgetAnalysis] = await Promise.all([
      window.store.getFinancialSummary(),
      window.store.getTransactions({ limit: 5 }),
      window.store.getBudgetAnalysis()
    ]);

    const incomeEl = document.getElementById('statTotalIncome');
    const expenseEl = document.getElementById('statTotalExpenses');
    const balanceEl = document.getElementById('statRemainingBalance');
    const expenseBadge = document.querySelector('.stat-card .badge-expense');

    if (incomeEl) incomeEl.textContent = window.store.formatCurrency(summary.totalIncome);
    if (expenseEl) expenseEl.textContent = window.store.formatCurrency(summary.totalExpenses);
    if (balanceEl) balanceEl.textContent = window.store.formatCurrency(summary.remainingBalance);
    if (expenseBadge) {
      expenseBadge.textContent = `- ${summary.expensePercentageOfIncome || 0}% of Income`;
    }

    dashboardTransactions = recentTxns;
    renderRecentTransactions(recentTxns);
    renderBudgetWidget(budgetAnalysis);
  } catch (err) {
    showToast(err.message || 'Failed to load dashboard data', 'error');
  }
}

function renderRecentTransactions(transactions) {
  const tbody = document.getElementById('recentTransactionsBody');
  if (!tbody) return;

  if (!transactions || transactions.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <div>No transactions recorded yet. Click "+ Add Transaction" to start!</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = transactions.map((txn) => {
    const isIncome = txn.type === 'income';
    const sign = isIncome ? '+' : '-';
    const amountColorClass = isIncome ? 'text-income' : 'text-expense';
    const badgeClass = isIncome ? 'badge-income' : 'badge-expense';

    return `
      <tr>
        <td style="font-size:0.85rem; color:var(--text-muted);">${formatDate(txn.date)}</td>
        <td style="font-weight:600;">${escapeHTML(txn.description)}</td>
        <td>
          <span class="badge" style="background:var(--bg-card-subtle); border:1px solid var(--border-color);">
            ${escapeHTML(txn.category)}
          </span>
        </td>
        <td class="font-bold ${amountColorClass}">
          ${sign}${window.store.formatCurrency(txn.amount)}
        </td>
        <td>
          <span class="badge ${badgeClass}">${escapeHTML(txn.type.toUpperCase())}</span>
        </td>
        <td>
          <div style="display:flex; gap:0.4rem;">
            <button class="btn btn-secondary btn-sm" onclick="editTxnFromDashboard('${txn.id}')" title="Edit">
              ✏️
            </button>
            <button class="btn btn-danger btn-sm" onclick="deleteTxnFromDashboard('${txn.id}')" title="Delete">
              🗑️
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderBudgetWidget(analysis) {
  const gaugeArc = document.getElementById('budgetGaugeArc');
  const percentText = document.getElementById('budgetPercentText');
  const spentVal = document.getElementById('budgetSpentVal');
  const totalVal = document.getElementById('budgetTotalVal');

  if (percentText) percentText.textContent = `${analysis.overallPercentage}%`;
  if (spentVal) spentVal.textContent = window.store.formatCurrency(analysis.totalSpent);
  if (totalVal) totalVal.textContent = window.store.formatCurrency(analysis.totalBudget);

  if (gaugeArc) {
    const cappedPercent = Math.min(analysis.overallPercentage, 100);
    gaugeArc.setAttribute('stroke-dasharray', `${cappedPercent}, 100`);

    if (analysis.overallPercentage > 90) {
      gaugeArc.setAttribute('stroke', 'var(--accent-expense)');
    } else if (analysis.overallPercentage > 75) {
      gaugeArc.setAttribute('stroke', 'var(--accent-warning)');
    } else {
      gaugeArc.setAttribute('stroke', 'var(--primary)');
    }
  }
}

window.editTxnFromDashboard = function(id) {
  const txn = dashboardTransactions.find((t) => t.id === id);
  if (txn) {
    openTransactionModal(txn);
  }
};

window.deleteTxnFromDashboard = async function(id) {
  if (!confirm('Are you sure you want to delete this transaction?')) return;

  try {
    await window.store.deleteTransaction(id);
    showToast('Transaction deleted successfully', 'success');
    renderDashboard();
  } catch (err) {
    showToast(err.message || 'Failed to delete transaction', 'error');
  }
};
