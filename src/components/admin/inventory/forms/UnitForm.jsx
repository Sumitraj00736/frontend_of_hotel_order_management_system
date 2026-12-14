import React from 'react';
import { Ruler, RotateCcw, AlertCircle, Check } from 'lucide-react';

const UnitForm = ({
  unitForm,
  setUnitForm,
  editingUnit,
  unitError,
  setUnitError,
  onReset,
  onSave
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave();
  };

  return (
    <form onSubmit={handleSubmit} className="inv-unit-form-card">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
            <Ruler size={16} />
          </div>
          <div>
            <h6 className="font-bold text-sm text-slate-800 m-0">
              {editingUnit ? `Editing Unit: ${editingUnit.name}` : 'Add Measuring Unit'}
            </h6>
            <p className="text-[11px] text-slate-400 m-0">
              Define units like kg, g, ml, pcs, or crate for stock tracking.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-4">
          <label className="inv-label">
            Unit Key <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            className="inv-input"
            placeholder="e.g. kg"
            value={unitForm.name}
            onChange={(e) => {
              if (unitError) setUnitError('');
              setUnitForm({ ...unitForm, name: e.target.value });
            }}
          />
        </div>
        <div className="md:col-span-4">
          <label className="inv-label">Display Label</label>
          <input
            type="text"
            className="inv-input"
            placeholder="e.g. Kilogram"
            value={unitForm.label}
            onChange={(e) => setUnitForm({ ...unitForm, label: e.target.value })}
          />
        </div>
        <div className="md:col-span-2">
          <label className="inv-label">Symbol</label>
          <input
            type="text"
            className="inv-input"
            placeholder="e.g. kg"
            value={unitForm.symbol}
            onChange={(e) => setUnitForm({ ...unitForm, symbol: e.target.value })}
          />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button
            type="button"
            className="inv-btn-secondary flex-1 justify-center"
            onClick={() => {
              onReset();
              setUnitError('');
            }}
            title="Reset form"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="submit"
            className="inv-btn-primary flex-1 justify-center"
          >
            <Check size={14} /> {editingUnit ? 'Update' : 'Save'}
          </button>
        </div>
      </div>

      {unitError && (
        <div className="inv-form-alert mt-3">
          <AlertCircle size={15} className="shrink-0" />
          <span>{unitError}</span>
        </div>
      )}
    </form>
  );
};

export default UnitForm;
