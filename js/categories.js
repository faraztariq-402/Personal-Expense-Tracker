/**
 * ==============================================================================
 * CATEGORIES MANAGEMENT CONTROLLER (js/categories.js)
 * ==============================================================================
 * Manages expense/income categories via Backend API.
 * ==============================================================================
 */

let categoriesList = [];

document.addEventListener('DOMContentLoaded', () => {
  renderCategories();

  const addBtn = document.getElementById('btnOpenAddCategory');
  if (addBtn) {
    addBtn.addEventListener('click', () => openCategoryModal());
  }

  const colorInput = document.getElementById('catColor');
  if (colorInput) {
    colorInput.addEventListener('input', (e) => {
      document.getElementById('catColorCode').textContent = e.target.value;
    });
  }

  const categoryForm = document.getElementById('categoryForm');
  if (categoryForm) {
    categoryForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const id = document.getElementById('catId').value;
      const name = document.getElementById('catName').value.trim();
      const type = document.getElementById('catType').value;
      const icon = document.getElementById('catIcon').value;
      const color = document.getElementById('catColor').value;

      if (!name) {
        showToast('Please enter category name', 'error');
        return;
      }

      const submitBtn = categoryForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        if (id) {
          await window.store.updateCategory(id, { name, type, icon, color });
          showToast('Category updated successfully!', 'success');
        } else {
          await window.store.addCategory({ name, type, icon, color });
          showToast('Category created successfully!', 'success');
        }

        closeCategoryModal();
        categoryForm.reset();
        await renderCategories();
      } catch (err) {
        showToast(err.message || 'Failed to save category', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});

async function renderCategories() {
  const container = document.getElementById('categoriesContainer');
  if (!container || !window.store) return;

  try {
    categoriesList = await window.store.getCategories();
  } catch (err) {
    showToast(err.message || 'Failed to load categories', 'error');
    return;
  }

  if (categoriesList.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div>No custom categories found. Click "+ Add Category" to create one.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = categoriesList.map((cat) => {
    const usageCount = cat.usageCount || 0;
    const isExpense = cat.type === 'expense';
    const badgeClass = isExpense ? 'badge-expense' : 'badge-income';
    const accentColor = sanitizeHexColor(cat.color);
    const safeId = escapeHTML(cat.id);

    return `
      <div class="category-card">
        <div class="category-card-accent-line" style="background:${accentColor};"></div>

        <div style="display:flex; align-items:center; gap:1rem;">
          <div class="category-icon-bubble" style="background:var(--bg-card-subtle); border: 2px solid ${accentColor};">
            ${escapeHTML(cat.icon || '🏷️')}
          </div>

          <div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span style="font-weight:700; font-size:1rem; color:var(--text-main);">${escapeHTML(cat.name)}</span>
              <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${accentColor};" title="Accent: ${escapeHTML(accentColor)}"></span>
            </div>

            <div style="display:flex; gap:0.5rem; align-items:center; margin-top:0.35rem;">
              <span class="badge ${badgeClass}" style="font-size:0.7rem;">${isExpense ? 'Expense' : 'Income'}</span>
              <span class="text-xs text-muted">${usageCount} records</span>
            </div>
          </div>
        </div>

        <div style="display:flex; gap:0.4rem;">
          <button class="btn btn-secondary btn-sm" onclick="editCategory('${safeId}')" title="Edit Category">
            ✏️
          </button>
          <button class="btn btn-danger btn-sm" onclick="deleteCategory('${safeId}')" title="Delete Category">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function openCategoryModal(cat = null) {
  const modal = document.getElementById('categoryModal');
  const title = document.getElementById('categoryModalTitle');
  const idInput = document.getElementById('catId');
  const nameInput = document.getElementById('catName');
  const typeInput = document.getElementById('catType');
  const iconInput = document.getElementById('catIcon');
  const colorInput = document.getElementById('catColor');
  const colorCode = document.getElementById('catColorCode');

  if (cat) {
    title.textContent = 'Edit Category';
    idInput.value = cat.id;
    nameInput.value = cat.name;
    typeInput.value = cat.type;
    iconInput.value = cat.icon || '🍔';
    colorInput.value = cat.color || '#4f46e5';
    if (colorCode) colorCode.textContent = cat.color || '#4f46e5';
  } else {
    title.textContent = 'Add New Category';
    idInput.value = '';
    nameInput.value = '';
    typeInput.value = 'expense';
    iconInput.value = '🍔';
    colorInput.value = '#4f46e5';
    if (colorCode) colorCode.textContent = '#4f46e5';
  }

  modal.classList.add('active');
}

function closeCategoryModal() {
  const modal = document.getElementById('categoryModal');
  if (modal) modal.classList.remove('active');
}

window.selectColorSwatch = function(hexColor) {
  const colorInput = document.getElementById('catColor');
  const colorCode = document.getElementById('catColorCode');
  if (colorInput) colorInput.value = hexColor;
  if (colorCode) colorCode.textContent = hexColor;
};

window.editCategory = function(id) {
  const cat = categoriesList.find((c) => c.id === id);
  if (cat) openCategoryModal(cat);
};

window.deleteCategory = async function(id) {
  const cat = categoriesList.find((c) => c.id === id);
  const label = cat ? cat.name : 'this category';
  if (!confirm(`Are you sure you want to delete category "${label}"?`)) return;

  try {
    await window.store.deleteCategory(id);
    showToast(`Deleted category ${label}`, 'success');
    await renderCategories();
  } catch (err) {
    showToast(err.message || 'Failed to delete category', 'error');
  }
};
