'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { categoryApi, extractErrorMessage, transactionApi } from '@/lib/api';
import { getTodayDateString } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';
import { useTransactionModal } from '@/context/TransactionModalContext';
import { Spinner } from '@/components/Spinner';
import { Skeleton } from '@/components/Skeletons';
import { ErrorAlert } from '@/components/ErrorAlert';

export function TransactionModal() {
  const { isOpen, editingTransaction, closeModal, notifyDataChanged } = useTransactionModal();
  const { currency } = useAuth();

  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    setLoadingCats(true);
    setFormError('');

    categoryApi
      .list()
      .then((cats) => {
        if (!active) return;
        setCategories(cats);

        const targetType = editingTransaction?.type || 'expense';
        const filtered = cats.filter((c) => c.type === targetType);
        const source = filtered.length > 0 ? filtered : cats;

        if (editingTransaction) {
          setCategory(editingTransaction.category);
        } else if (source.length > 0) {
          setCategory(source[0].name);
        } else {
          setCategory('');
        }
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err, 'Could not load categories'));
      })
      .finally(() => {
        if (active) setLoadingCats(false);
      });

    if (editingTransaction) {
      setType(editingTransaction.type);
      setCategory(editingTransaction.category);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description || '');
    } else {
      setType('expense');
      setAmount('');
      setDate(getTodayDateString());
      setDescription('');
    }

    return () => {
      active = false;
    };
  }, [isOpen, editingTransaction]);

  const filteredCategories = categories.filter((c) => c.type === type);
  const optionsSource = filteredCategories.length > 0 ? filteredCategories : categories;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    const source = matching.length > 0 ? matching : categories;
    setCategory(source[0]?.name || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      toast.error('Please enter a valid amount greater than 0');
      return;
    }
    if (!date) {
      toast.error('Please select a valid date');
      return;
    }
    if (!category) {
      toast.error('Please select a category');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const payload = {
        type,
        category,
        amount: numericAmount,
        date,
        description: description.trim()
      };

      if (editingTransaction) {
        await transactionApi.update(editingTransaction.id, payload);
        toast.success('Transaction updated successfully!');
      } else {
        await transactionApi.create(payload);
        toast.success('Transaction added successfully!');
      }
      closeModal();
      notifyDataChanged();
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to save transaction');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const hasCurrentOption = category && optionsSource.some((opt) => opt.name === category);

  return (
    <div
      className={`modal-overlay ${isOpen ? 'active' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) closeModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTxnTitle"
    >
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="text-lg font-bold" id="modalTxnTitle">
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <button
            type="button"
            className="modal-close"
            aria-label="Close modal"
            onClick={closeModal}
            disabled={submitting}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <ErrorAlert message={formError} onDismiss={() => setFormError('')} />

          <div className="form-group">
            <label htmlFor="txnType" className="form-label">
              Transaction Type
            </label>
            <select
              id="txnType"
              className="form-control"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              required
            >
              <option value="expense">Expense (Money Out)</option>
              <option value="income">Income (Money In)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="txnCategory" className="form-label">
              Category
            </label>
            {loadingCats ? (
              <Skeleton height={42} radius="var(--radius-md)" />
            ) : (
              <select
                id="txnCategory"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {optionsSource.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.icon || ''} {c.name}
                  </option>
                ))}
                {!hasCurrentOption && category && (
                  <option value={category}>{category}</option>
                )}
              </select>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="txnAmount" className="form-label">
              Amount ({currency.trim()})
            </label>
            <input
              type="number"
              id="txnAmount"
              step="0.01"
              min="0.01"
              className="form-control"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="txnDate" className="form-label">
              Date
            </label>
            <input
              type="date"
              id="txnDate"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="txnDescription" className="form-label">
              Description
            </label>
            <input
              type="text"
              id="txnDescription"
              className="form-control"
              placeholder="e.g. Grocery shopping, Salary bonus"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeModal}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingCats}
            >
              {submitting ? (
                <>
                  <Spinner size={16} />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Transaction</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
