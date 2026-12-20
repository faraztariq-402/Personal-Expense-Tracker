export function formatCurrency(amount, currencySymbol = '$') {
  return `${currencySymbol}${Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const match = String(dateString).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const dateObj = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateString);
  if (Number.isNaN(dateObj.getTime())) return dateString;
  return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatMonthLabel(ym) {
  if (ym === 'all') return 'All Time';
  const [year, month] = ym.split('-').map(Number);
  if (!year || !month) return ym;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

export function getInitials(name) {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export function sanitizeHexColor(color, fallback = '#4f46e5') {
  return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color.trim())
    ? color.trim()
    : fallback;
}

export function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

export function getCurrentMonthString() {
  return new Date().toISOString().slice(0, 7);
}

function csvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function exportTransactionsToCSV(transactions) {
  const csvHeaders = ['Transaction ID', 'Date', 'Type', 'Category', 'Amount', 'Description'];
  const csvRows = transactions.map((t) => [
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
  downloadLink.setAttribute('download', `Expense_Report_${getTodayDateString()}.csv`);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(objectUrl);
}
