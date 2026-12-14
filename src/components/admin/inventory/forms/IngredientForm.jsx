import React, { useState, useEffect } from 'react';
import { X, Package, Layers, DollarSign, AlertCircle, Sparkles, RotateCcw } from 'lucide-react';

const GROUPS = [
  'Raw Materials',
  'Vegetables',
  'Dairy',
  'Spices',
  'Beverages',
  'Meat & Poultry',
  'Packaging',
  'Other'
];

const EMPTY_FORM = {
  name: '',
  unit: '',
  currentStock: '',
  reorderLevel: '10',
  defaultPrice: '',
  group: '',
  sku: '',
  openingQty: '',
  openingRate: '',
  openingValue: ''
};

const IngredientForm = ({
  open,
  onClose,
  form,
  setForm,
  onSave,
  isEdit = false,
  units = [],
  saving = false
}) => {
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) setError('');
  }, [open, isEdit]);

  if (!open) return null;

  const set = (key, value) => {
    if (error) setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleOpeningChange = (key, value) => {
    if (error) setError('');
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      const qty = Number(key === 'openingQty' ? value : prev.openingQty || 0);
      const rate = Number(key === 'openingRate' ? value : prev.openingRate || 0);
      updated.openingValue = qty && rate ? String(Math.round(qty * rate * 100) / 100) : '';
      if (!isEdit && key === 'openingQty') {
        updated.currentStock = value;
      }
      if (key === 'openingRate' && !prev.defaultPrice) {
        updated.defaultPrice = value;
      }
      return updated;
    });
  };

  const handleCurrentStockChange = (value) => {
    if (error) setError('');
    setForm((prev) => {
      const updated = { ...prev, currentStock: value };
      if (!isEdit) {
        updated.openingQty = value;
        const qty = Number(value || 0);
        const rate = Number(prev.openingRate || prev.defaultPrice || 0);
        updated.openingValue = qty && rate ? String(Math.round(qty * rate * 100) / 100) : '';
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!form.name?.trim()) {
      setError('Ingredient name is required.');
      return;
    }
    if (!form.unit) {
      setError('Please select a measuring unit.');
      return;
    }
    setError('');
    await onSave();
  };

  const handleReset = () => {
    setError('');
    setForm({ ...EMPTY_FORM });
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
              <Package size={20} />
            </div>
            <div>
              <div className="inv-modal-eyebrow">Stock Catalog</div>
              <h4 className="inv-modal-title">
                {isEdit ? 'Edit Ingredient' : 'Add New Ingredient'}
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

          {/* Section 1: Basic Info */}
          <div className="inv-form-section">
            <div className="inv-form-section-title">
              <Layers size={14} /> Basic Details
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="inv-label">
                  Ingredient Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  autoFocus
                  className="inv-input"
                  placeholder="e.g. Basmati Rice, Mozzarella Cheese"
                  value={form.name || ''}
                  onChange={(e) => set('name', e.target.value)}
                />
              </div>

              <div>
                <label className="inv-label">
                  Measuring Unit <span className="text-rose-500">*</span>
                </label>
                <select
                  className="inv-input"
                  value={form.unit || ''}
                  onChange={(e) => set('unit', e.target.value)}
                >
                  <option value="" disabled>
                    Select measuring unit...
                  </option>
                  {units.map((u) => (
                    <option key={u._id} value={u.name}>
                      {u.label || u.name} {u.symbol ? `(${u.symbol})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="inv-label">Category / Group</label>
                <select
                  className="inv-input"
                  value={form.group || ''}
                  onChange={(e) => set('group', e.target.value)}
                >
                  <option value="">Select group...</option>
                  {GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="inv-label">SKU / Item Code</label>
                <input
                  type="text"
                  className="inv-input"
                  placeholder="e.g. ING-001"
                  value={form.sku || ''}
                  onChange={(e) => set('sku', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Stock & Thresholds */}
          <div className="inv-form-section">
            <div className="inv-form-section-title">
              <Sparkles size={14} /> Stock & Alert Thresholds
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="inv-label">
                  {isEdit ? 'Current Stock' : 'Initial Stock'}{' '}
                  {form.unit && <span className="text-slate-400 font-normal">({form.unit})</span>}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="inv-input"
                  placeholder="0"
                  value={form.currentStock ?? ''}
                  onChange={(e) => handleCurrentStockChange(e.target.value)}
                />
              </div>

              <div>
                <label className="inv-label">
                  Reorder Level{' '}
                  {form.unit && <span className="text-slate-400 font-normal">({form.unit})</span>}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="inv-input"
                  placeholder="10"
                  value={form.reorderLevel ?? ''}
                  onChange={(e) => set('reorderLevel', e.target.value)}
                />
                <span className="inv-hint">Low stock alert triggers at or below this level</span>
              </div>

              <div>
                <label className="inv-label">Default Unit Price</label>
                <div className="inv-input-prefix-wrap">
                  <span className="inv-input-prefix">Rs</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="inv-input inv-input-with-prefix"
                    placeholder="0.00"
                    value={form.defaultPrice ?? ''}
                    onChange={(e) => set('defaultPrice', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Opening Valuation */}
          <div className="inv-form-section inv-form-section-muted">
            <div className="inv-form-section-title">
              <DollarSign size={14} /> Opening Stock Valuation
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="inv-label">Opening Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="inv-input"
                  placeholder="0"
                  value={form.openingQty ?? ''}
                  onChange={(e) => handleOpeningChange('openingQty', e.target.value)}
                />
              </div>
              <div>
                <label className="inv-label">Rate per Unit</label>
                <div className="inv-input-prefix-wrap">
                  <span className="inv-input-prefix">Rs</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="inv-input inv-input-with-prefix"
                    placeholder="0.00"
                    value={form.openingRate ?? ''}
                    onChange={(e) => handleOpeningChange('openingRate', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="inv-label">Total Value</label>
                <div className="inv-input-prefix-wrap">
                  <span className="inv-input-prefix">Rs</span>
                  <input
                    type="number"
                    readOnly
                    className="inv-input inv-input-with-prefix inv-input-readonly"
                    placeholder="0.00"
                    value={form.openingValue ?? ''}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="inv-modal-foot">
            <button
              type="button"
              className="inv-btn-ghost"
              onClick={handleReset}
            >
              <RotateCcw size={14} /> Reset
            </button>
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
                {saving ? 'Saving...' : isEdit ? 'Update Ingredient' : 'Save Ingredient'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default IngredientForm;
