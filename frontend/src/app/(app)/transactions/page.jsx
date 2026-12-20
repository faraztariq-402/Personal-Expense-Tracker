'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { categoryApi, extractErrorMessage, transactionApi } from '@/lib/api';
import { exportTransactionsToCSV, formatCurrency, formatDate } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import { TableRowsSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';

export default function TransactionsPage() {
  const { currency } = useAuth();
  const { openModal, dataVersion } = useTransactionModal();

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    categoryApi
      .list()
      .then(setCategories)
      .catch((err) => toast.error(extractErrorMessage(err, 'Could not load categories')));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadTransactions = useCallback(async (isInitial = false) => {
    if (!isInitial) setFiltering(true);
    try {
      const data = await transactionApi.list({
        search: debouncedSearch || undefined,
        category: categoryFilter || undefined,
        type: typeFilter || undefined
      });
      setTransactions(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load transactions'));
    } finally {
      setLoading(false);
      setFiltering(false);
    }
  }, [debouncedSearch, categoryFilter, typeFilter]);

  useEffect(() => {
    loadTransactions(loading);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, categoryFilter, typeFilter, dataVersion]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction record?')) return;
    setDeletingId(id);
    try {
      await transactionApi.remove(id);
      toast.success('Transaction deleted successfully');
      await loadTransactions(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete transaction'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCategoryFilter('');
    setTypeFilter('');
  };

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error('No transaction data to export!');
      return;
    }
    exportTransactionsToCSV(transactions);
    toast.success('Downloaded transactions CSV report!');
  };

  return (
    <>
      {/* Page Title & Actions */}
      <div
        className="actions-bar"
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
          <h2 className="text-2xl font-bold">Transaction History</h2>
          <p className="text-muted text-sm">Search, filter, edit and manage all logged entries.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCSV}
            disabled={loading || transactions.length === 0}
          >
            📥 Export CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal()}>
            + Add Transaction
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div
          className="filters-group"
          style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div className="search-input-wrapper" style={{ flex: 2, minWidth: 240 }}>
            <input
              type="text"
              className="form-control"
              placeholder="🔍 Search by description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div style={{ flex: 1, minWidth: 180 }}>
            <select
              className="form-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.icon || ''} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1, minWidth: 160 }}>
            <select
              className="form-control"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ height: 38 }}
            onClick={handleResetFilters}
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            gap: '0.75rem'
          }}
        >
          <span className="text-sm font-semibold text-muted">
            {loading
              ? 'Loading transactions...'
              : `Showing ${transactions.length} record${transactions.length === 1 ? '' : 's'}`}
          </span>
          {filtering && (
            <span className="api-sync-pill">
              <Spinner size={12} />
              <span>Updating...</span>
            </span>
          )}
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
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading || filtering ? (
                <TableRowsSkeleton rows={6} columns={6} />
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No transactions found matching your current filter criteria.
                  </td>
                </tr>
              ) : (
                transactions.map((txn) => {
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
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openModal(txn)}
                            title="Edit"
                            disabled={isDeleting}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(txn.id)}
                            title="Delete"
                            disabled={isDeleting}
                          >
                            {isDeleting ? (
                              <>
                                <Spinner size={12} />
                                <span>Del</span>
                              </>
                            ) : (
                              '🗑️ Del'
                            )}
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
    </>
  );
}
