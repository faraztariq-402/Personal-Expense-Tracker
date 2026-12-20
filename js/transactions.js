/**
 * ==============================================================================
 * TRANSACTIONS PAGE CONTROLLER (js/transactions.js)
 * ==============================================================================
 * Fetches, searches, filters, edits, deletes, and exports transactions via API.
 * ==============================================================================
 */

let userTransactions = [];
let searchDebounceTimer = null;

document.addEventListener('DOMContentLoaded', async () => {
  await initCategoryFilterOptions();
  await loadAndFilterTransactions();

  const searchInput = document.getElementById('searchDescription');
  const catFilter = document.getElementById('filterCategory');
  const typeFilter = document.getElementById('filterType');
  const clearBtn = document.getElementById('btnClearFilters');
  const addBtn = document.getElementById('btnAddTxnBtn');
  const exportBtn = document.getElementById('btnExportCSV');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(loadAndFilterTransactions, 200);
    });
  }
  if (catFilter) catFilter.addEventListener('change', loadAndFilterTransactions);
  if (typeFilter) typeFilter.addEventListener('change', loadAndFilterTransactions);

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (catFilter) catFilter.value = '';
      if (typeFilter) typeFilter.value = '';
      loadAndFilterTransactions();
    });
  }

  if (addBtn) addBtn.addEventListener('click', () => openTransactionModal());
  if (exportBtn) exportBtn.addEventListener('click', exportToCSV);

  window.addEventListener('transactionDataChanged', () => {
    loadAndFilterTransactions();
  });
});

async function initCategoryFilterOptions() {
  const catSelect = document.getElementById('filterCategory');
  if (!catSelect || !window.store) return;

  try {
    const categories = await window.store.getCategories();
    catSelect.innerHTML = `<option value="">All Categories</option>` +
      categories.map((c) => `<option value="${escapeHTML(c.name)}">${escapeHTML(c.icon || '')} ${escapeHTML(c.name)}</option>`).join('');
  } catch (err) {
    showToast(err.message || 'Could not load categories', 'error');
  }
}

async function loadAndFilterTransactions() {
  const search = (document.getElementById('searchDescription')?.value || '').trim();
  const category = document.getElementById('filterCategory')?.value || '';
  const type = document.getElementById('filterType')?.value || '';

  try {
    userTransactions = await window.store.getTransactions({ search, category, type });
    renderTableRows(userTransactions);
  } catch (err) {
    showToast(err.message || 'Failed to load transactions', 'error');
  }
}

function renderTableRows(txns) {
  const tbody = document.getElementById('transactionsTableBody');
  const countEl = document.getElementById('recordsCount');
  if (!tbody) return;

  if (countEl) {
    countEl.textContent = `Showing ${txns.length} record${txns.length === 1 ? '' : 's'}`;
  }

  if (txns.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <div>No transactions found matching your current filter criteria.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = txns.map((txn) => {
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
        <td style="text-align:right;">
          <button class="btn btn-secondary btn-sm" onclick="editTxn('${txn.id}')" title="Edit">
            ✏️ Edit
          </button>
          <button class="btn btn-danger btn-sm" onclick="deleteTxn('${txn.id}')" title="Delete">
            🗑️ Del
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

window.editTxn = function(id) {
  const txn = userTransactions.find((t) => t.id === id);
  if (txn) {
    openTransactionModal(txn);
  }
};

window.deleteTxn = async function(id) {
  if (!confirm('Are you sure you want to delete this transaction record?')) return;

  try {
    await window.store.deleteTransaction(id);
    showToast('Transaction deleted successfully', 'success');
    loadAndFilterTransactions();
  } catch (err) {
    showToast(err.message || 'Failed to delete transaction', 'error');
  }
};

function csvCell(value) {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function exportToCSV() {
  if (userTransactions.length === 0) {
    showToast('No transaction data to export!', 'error');
    return;
  }

  const csvHeaders = ['Transaction ID', 'Date', 'Type', 'Category', 'Amount', 'Description'];
  const csvRows = userTransactions.map((t) => [
    csvCell(t.id),
    csvCell(t.date),
    csvCell(t.type),
    csvCell(t.category || ''),
    csvCell(t.amount),
    csvCell(t.description || '')
  ]);

  const csvContent = [csvHeaders.join(','), ...csvRows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);

  const downloadLink = document.createElement('a');
  downloadLink.setAttribute('href', objectUrl);
  downloadLink.setAttribute('download', `Expense_Report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(objectUrl);

  showToast('Downloaded transactions CSV report!', 'success');
}
