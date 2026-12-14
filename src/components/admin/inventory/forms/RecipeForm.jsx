import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Trash2, Soup, AlertCircle, Calculator } from 'lucide-react';
import CustomDropdown from '../../../ui/CustomDropdown.jsx';

const RecipeForm = ({
  open,
  onClose,
  menus = [],
  ingredients = [],
  onSave,
  initialData = null,
  saving = false
}) => {
  const [recipeMenu, setRecipeMenu] = useState('');
  const [recipeItems, setRecipeItems] = useState([{ ingredient: '', quantity: '' }]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialData) {
      setRecipeMenu(initialData.menuItem?._id || initialData.menuItem || '');
      const mapped = (initialData.ingredients || []).map((r) => ({
        ingredient: r.ingredient?._id || r.ingredient || '',
        quantity: r.quantity ?? ''
      }));
      setRecipeItems(mapped.length ? mapped : [{ ingredient: '', quantity: '' }]);
    } else {
      setRecipeMenu('');
      setRecipeItems([{ ingredient: '', quantity: '' }]);
    }
  }, [initialData, open]);

  const ingredientMap = useMemo(() => {
    const map = new Map();
    ingredients.forEach((ing) => map.set(ing._id, ing));
    return map;
  }, [ingredients]);

  const selectedMenuObj = useMemo(
    () => menus.find((m) => m._id === recipeMenu),
    [menus, recipeMenu]
  );

  const estimatedCost = useMemo(() => {
    return recipeItems.reduce((sum, row) => {
      const ing = ingredientMap.get(row.ingredient);
      const qty = Number(row.quantity || 0);
      const price = Number(ing?.defaultPrice || ing?.openingRate || 0);
      return sum + qty * price;
    }, 0);
  }, [recipeItems, ingredientMap]);

  if (!open) return null;

  const addRow = () => {
    setRecipeItems((prev) => [...prev, { ingredient: '', quantity: '' }]);
  };

  const removeRow = (idx) => {
    setRecipeItems((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length ? next : [{ ingredient: '', quantity: '' }];
    });
  };

  const updateRow = (idx, field, value) => {
    if (error) setError('');
    setRecipeItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!recipeMenu) {
      setError('Please select a target menu item.');
      return;
    }
    const validItems = recipeItems.filter(
      (r) => r.ingredient && Number(r.quantity) > 0
    );
    if (validItems.length === 0) {
      setError('Add at least one ingredient with a quantity greater than 0.');
      return;
    }

    setError('');
    await onSave({
      menuItem: recipeMenu,
      ingredients: validItems.map((i) => ({
        ingredient: i.ingredient,
        quantity: Number(i.quantity)
      }))
    });
  };

  return (
    <div className="modal-overlay inv-modal-overlay animate-in" onClick={onClose}>
      <div
        className="modal-panel inv-modal-panel inv-modal-lg animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="inv-modal-head">
          <div className="flex items-center gap-3">
            <div className="inv-modal-icon">
              <Soup size={20} />
            </div>
            <div>
              <div className="inv-modal-eyebrow">Recipe Management</div>
              <h4 className="inv-modal-title">
                {initialData ? 'Edit Dish Recipe' : 'Compose Dish Recipe'}
              </h4>
            </div>
          </div>
          <button
            type="button"
            className="inv-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="inv-form-body">
          {error && (
            <div className="inv-form-alert">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Target Menu Item */}
          <div className="inv-form-section">
            <label className="inv-label">
              Target Menu Item <span className="text-rose-500">*</span>
            </label>
            <CustomDropdown
              value={recipeMenu}
              onChange={(e) => {
                if (error) setError('');
                setRecipeMenu(e.target.value);
              }}
              options={menus.map((m) => ({
                value: m._id,
                label: `${m.name} (${m.category?.name || m.category || 'Uncategorized'}) — Rs ${m.price}`
              }))}
              placeholder="Select a dish from your menu..."
              disabled={!!initialData}
            />
            {initialData && (
              <span className="inv-hint">
                Target menu item is locked while editing an existing recipe.
              </span>
            )}
          </div>

          {/* Ingredient Rows */}
          <div className="inv-form-section">
            <div className="flex items-center justify-between mb-3">
              <div className="inv-form-section-title mb-0">
                Ingredients & Proportions ({recipeItems.length})
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-orange-200 bg-orange-50 text-orange-600 text-xs font-bold hover:bg-orange-100 transition-colors"
                onClick={addRow}
              >
                <Plus size={14} /> Add Row
              </button>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[280px] overflow-y-auto pr-1">
              {recipeItems.map((item, idx) => {
                const selectedIng = ingredientMap.get(item.ingredient);
                return (
                  <div key={idx} className="inv-recipe-row">
                    <div className="flex-1 min-w-0">
                      <CustomDropdown
                        value={item.ingredient}
                        onChange={(e) => updateRow(idx, 'ingredient', e.target.value)}
                        options={ingredients.map((ing) => ({
                          value: ing._id,
                          label: `${ing.name} (${ing.currentStock} ${ing.unit} in stock)`
                        }))}
                        placeholder="Select ingredient..."
                      />
                    </div>
                    <div className="w-32 shrink-0">
                      <div className="inv-input-suffix-wrap">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className="inv-input inv-input-with-suffix"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                        />
                        <span className="inv-input-suffix">
                          {selectedIng?.unit || 'unit'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-icon delete shrink-0"
                      onClick={() => removeRow(idx)}
                      title="Remove ingredient"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cost & Margin Preview */}
          {selectedMenuObj && (
            <div className="inv-cost-summary">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Calculator size={15} className="text-orange-500" />
                <span>Estimated Recipe Cost</span>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span>
                  Cost: <strong className="text-slate-900">Rs {Math.round(estimatedCost * 100) / 100}</strong>
                </span>
                <span>
                  Selling Price: <strong className="text-orange-600">Rs {selectedMenuObj.price}</strong>
                </span>
                {selectedMenuObj.price > 0 && (
                  <span className="badge badge-success">
                    Margin: Rs {Math.round((selectedMenuObj.price - estimatedCost) * 100) / 100}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="inv-modal-foot">
            <div className="text-xs text-slate-400">
              Stock deducts automatically when orders are placed.
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="inv-btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inv-btn-primary"
              >
                {saving ? 'Saving...' : initialData ? 'Update Recipe' : 'Save Recipe'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecipeForm;
