/**
 * ==============================================================================
 * BUDGET PLANNER CONTROLLER (js/budget.js)
 * ==============================================================================
 * Manages monthly category budget limits and spending progress via API.
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initBudgetCategoryDropdown();
  renderBudgetPlanner();

  const budgetForm = document.getElementById('setBudgetForm');
  if (budgetForm) {
    budgetForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const category = document.getElementById('budgetCategory').value;
      const amount = parseFloat(document.getElementById('budgetAmount').value);
      const month = document.getElementById('budgetMonthInput')?.value || '';

      if (!category || isNaN(amount) || amount <= 0) {
        showToast('Please enter a valid budget amount', 'error');
        return;
      }

      const submitBtn = budgetForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        await window.store.saveBudget(category, amount, month);
        showToast(`Budget limit for ${category} saved (${window.store.formatCurrency(amount)})`, 'success');
        budgetForm.reset();
        const monthInput = document.getElementById('budgetMonthInput');
        if (monthInput && month) monthInput.value = month;
        await initBudgetCategoryDropdown();
        await renderBudgetPlanner();
      } catch (err) {
        showToast(err.message || 'Failed to save budget', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const monthInput = document.getElementById('budgetMonthInput');
  if (monthInput && !monthInput.value) {
    monthInput.value = new Date().toISOString().slice(0, 7);
  }

  const filterMonth = document.getElementById('budgetFilterMonth');
  if (filterMonth) {
    filterMonth.addEventListener('change', () => {
      renderBudgetPlanner();
    });
  }

  window.addEventListener('transactionDataChanged', () => {
    renderBudgetPlanner();
  });
});

async function initBudgetCategoryDropdown() {
  const select = document.getElementById('budgetCategory');
  if (!select || !window.store) return;

  try {
    const expenseCategories = await window.store.getCategories('expense');
    select.innerHTML = expenseCategories
      .map((c) => `<option value="${escapeHTML(c.name)}">${escapeHTML(c.icon || '')} ${escapeHTML(c.name)}</option>`)
      .join('');
  } catch (err) {
    showToast(err.message || 'Could not load expense categories', 'error');
  }
}

async function renderBudgetPlanner() {
  const selectedMonth = document.getElementById('budgetFilterMonth')?.value || 'all';
  let analysis;
  try {
    analysis = await window.store.getBudgetAnalysis(selectedMonth);
  } catch (err) {
    showToast(err.message || 'Failed to load budget analysis', 'error');
    return;
  }

  const percentText = document.getElementById('budgetLargePercent');
  const spentText = document.getElementById('budgetLargeSpent');
  const totalText = document.getElementById('budgetLargeTotal');
  const gaugeArc = document.getElementById('budgetGaugeArcBig');
  const badge = document.getElementById('overallBudgetBadge');

  if (percentText) percentText.textContent = `${analysis.overallPercentage}%`;
  if (spentText) spentText.textContent = window.store.formatCurrency(analysis.totalSpent);
  if (totalText) totalText.textContent = window.store.formatCurrency(analysis.totalBudget);

  if (badge) {
    if (analysis.overallPercentage > 100) {
      badge.textContent = `Exceeded (${analysis.overallPercentage}%)`;
      badge.className = 'badge badge-expense';
    } else if (analysis.overallPercentage >= 75) {
      badge.textContent = `Warning (${analysis.overallPercentage}%)`;
      badge.className = 'badge badge-warning';
    } else {
      badge.textContent = `Healthy (${analysis.overallPercentage}%)`;
      badge.className = 'badge badge-income';
    }
  }

  if (gaugeArc) {
    const cappedPercent = Math.min(analysis.overallPercentage, 100);
    gaugeArc.setAttribute('stroke-dasharray', `${cappedPercent}, 100`);

    if (analysis.overallPercentage > 100) {
      gaugeArc.setAttribute('stroke', 'var(--accent-expense)');
    } else if (analysis.overallPercentage >= 75) {
      gaugeArc.setAttribute('stroke', 'var(--accent-warning)');
    } else {
      gaugeArc.setAttribute('stroke', 'var(--primary)');
    }
  }

  renderBudgetCategoryTable(analysis.items);
}

function renderBudgetCategoryTable(items) {
  const tbody = document.getElementById('budgetCategoryTableBody');
  const countEl = document.getElementById('categoryLimitsCount');
  if (!tbody) return;

  if (countEl) countEl.textContent = `${items.length} Active Limits`;

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No category budget limits set yet. Use the form above to add your first limit.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map((item) => {
    let barColor = 'var(--accent-income)';
    if (item.percentage > 100) barColor = 'var(--accent-expense)';
    else if (item.percentage >= 75) barColor = 'var(--accent-warning)';

    const remainingClass = item.remaining < 0 ? 'text-expense font-bold' : 'text-income';

    return `
      <tr>
        <td style="font-weight:600;">${escapeHTML(item.category)} <span class="text-xs text-muted">(${escapeHTML(item.month || '')})</span></td>
        <td class="font-bold">${window.store.formatCurrency(item.amount)}</td>
        <td class="text-expense">${window.store.formatCurrency(item.spent)}</td>
        <td class="${remainingClass}">${window.store.formatCurrency(item.remaining)}</td>
        <td style="width:28%;">
          <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:0.25rem;">
            <span>${item.percentage}% used</span>
            <span>${item.remaining < 0 ? 'Exceeded' : 'Under Limit'}</span>
          </div>
          <div class="budget-progress-track">
            <div class="budget-progress-fill" style="width:${Math.min(item.percentage, 100)}%; background:${barColor};"></div>
          </div>
        </td>
        <td style="text-align:right;">
          <button class="btn btn-danger btn-sm" onclick="deleteCategoryBudget('${item.id}')" title="Remove Limit">
            🗑️
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

window.deleteCategoryBudget = async function(id) {
  if (!confirm('Remove this category budget target?')) return;

  try {
    await window.store.deleteBudget(id);
    showToast('Budget limit removed', 'info');
    await renderBudgetPlanner();
  } catch (err) {
    showToast(err.message || 'Failed to remove budget', 'error');
  }
};
