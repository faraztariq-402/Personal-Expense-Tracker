'use client';

import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { categoryApi, extractErrorMessage } from '@/lib/api';
import { sanitizeHexColor } from '@/lib/format';
import { CategoryGridSkeleton } from '@/components/Skeletons';
import { Spinner } from '@/components/Spinner';
import { ErrorAlert } from '@/components/ErrorAlert';

const EMOJI_OPTIONS = [
  { value: '🍔', label: '🍔 Food & Dining' },
  { value: '🚗', label: '🚗 Transport & Fuel' },
  { value: '💡', label: '💡 Utilities & Bills' },
  { value: '🛍️', label: '🛍️ Shopping & Apparel' },
  { value: '🎓', label: '🎓 Education & Study' },
  { value: '🏥', label: '🏥 Medical & Health' },
  { value: '✈️', label: '✈️ Travel & Vacation' },
  { value: '🎮', label: '🎮 Entertainment & Gaming' },
  { value: '💼', label: '💼 Salary & Employment' },
  { value: '💻', label: '💻 Freelance & Gigs' },
  { value: '🎁', label: '🎁 Allowance & Gifts' },
  { value: '📈', label: '📈 Investments' }
];

const COLOR_SWATCHES = [
  { hex: '#f59e0b', title: 'Amber' },
  { hex: '#3b82f6', title: 'Blue' },
  { hex: '#ef4444', title: 'Red' },
  { hex: '#ec4899', title: 'Pink' },
  { hex: '#8b5cf6', title: 'Purple' },
  { hex: '#10b981', title: 'Emerald' },
  { hex: '#06b6d4', title: 'Cyan' },
  { hex: '#4f46e5', title: 'Indigo' }
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [icon, setIcon] = useState('🍔');
  const [color, setColor] = useState('#4f46e5');

  const loadCategories = useCallback(async () => {
    try {
      const data = await categoryApi.list();
      setCategories(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load categories'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = (cat = null) => {
    setFormError('');
    setEditingCat(cat);
    if (cat) {
      setName(cat.name);
      setType(cat.type);
      setIcon(cat.icon || '🍔');
      setColor(sanitizeHexColor(cat.color));
    } else {
      setName('');
      setType('expense');
      setIcon('🍔');
      setColor('#4f46e5');
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCat(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const trimmed = name.trim();
    if (!trimmed) {
      const msg = 'Please enter category name';
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      if (editingCat) {
        await categoryApi.update(editingCat.id, { name: trimmed, type, icon, color });
        toast.success('Category updated successfully!');
      } else {
        await categoryApi.create({ name: trimmed, type, icon, color });
        toast.success('Category created successfully!');
      }
      closeModal();
      await loadCategories();
    } catch (err) {
      const message = extractErrorMessage(err, 'Failed to save category');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;
    setDeletingId(cat.id);
    try {
      await categoryApi.remove(cat.id);
      toast.success(`Deleted category ${cat.name}`);
      await loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete category'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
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
          <h2 className="text-2xl font-bold">Categories Directory</h2>
          <p className="text-muted text-sm">Organize spending with custom color-coded categories.</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal()}>
          + Add Category
        </button>
      </div>

      {loading ? (
        <CategoryGridSkeleton count={6} />
      ) : categories.length === 0 ? (
        <div className="categories-grid">
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            No custom categories found. Click &quot;+ Add Category&quot; to create one.
          </div>
        </div>
      ) : (
        <div className="categories-grid">
          {categories.map((cat) => {
            const isExpense = cat.type === 'expense';
            const accentColor = sanitizeHexColor(cat.color);
            const isDeleting = deletingId === cat.id;

            return (
              <div className="category-card" key={cat.id}>
                <div className="category-card-accent-line" style={{ background: accentColor }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    className="category-icon-bubble"
                    style={{
                      background: 'var(--bg-card-subtle)',
                      border: `2px solid ${accentColor}`
                    }}
                  >
                    {cat.icon || '🏷️'}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                        {cat.name}
                      </span>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: accentColor
                        }}
                        title={`Accent: ${accentColor}`}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.35rem' }}>
                      <span
                        className={`badge ${isExpense ? 'badge-expense' : 'badge-income'}`}
                        style={{ fontSize: '0.7rem' }}
                      >
                        {isExpense ? 'Expense' : 'Income'}
                      </span>
                      <span className="text-xs text-muted">{cat.usageCount || 0} records</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openModal(cat)}
                    title="Edit Category"
                    disabled={isDeleting}
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(cat)}
                    title="Delete Category"
                    disabled={isDeleting}
                  >
                    {isDeleting ? <Spinner size={14} /> : '🗑️'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <div
        className={`modal-overlay ${modalOpen ? 'active' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting) closeModal();
        }}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-content">
          <div className="modal-header">
            <h3 className="text-lg font-bold">
              {editingCat ? 'Edit Category' : 'Add New Category'}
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
              <label htmlFor="catName" className="form-label">
                Category Name
              </label>
              <input
                type="text"
                id="catName"
                className="form-control"
                placeholder="e.g. Travel, Gym, Books"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="catType" className="form-label">
                Category Classification
              </label>
              <select
                id="catType"
                className="form-control"
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
              >
                <option value="expense">Expense Category</option>
                <option value="income">Income Category</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="catIcon" className="form-label">
                Emoji Icon
              </label>
              <select
                id="catIcon"
                className="form-control"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
              >
                {EMOJI_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="catColor" className="form-label">
                Category Accent Color
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <input
                  type="color"
                  id="catColor"
                  className="form-control"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{ width: 50, height: 42, padding: 2, cursor: 'pointer' }}
                />
                <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.9rem' }}>
                  {color}
                </span>
              </div>

              <div className="color-swatch-list">
                {COLOR_SWATCHES.map((swatch) => (
                  <span
                    key={swatch.hex}
                    className={`color-swatch ${color.toLowerCase() === swatch.hex ? 'active' : ''}`}
                    style={{ background: swatch.hex }}
                    onClick={() => setColor(swatch.hex)}
                    title={swatch.title}
                  />
                ))}
              </div>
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
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner size={16} />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Category</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
