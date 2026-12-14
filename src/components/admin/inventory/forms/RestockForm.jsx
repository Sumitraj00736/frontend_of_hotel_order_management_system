import React from 'react';
import { X, ArrowUpCircle, AlertCircle } from 'lucide-react';

const RestockForm = ({
  restockTarget,
  restockAmount,
  setRestockAmount,
  restockError,
  setRestockError,
  restocking,
  onClose,
  onSubmit
}) => {
  if (!restockTarget) return null;

  const added = Number(restockAmount || 0);
  const nextStock = Math.round(((Number(restockTarget.currentStock) || 0) + (added > 0 ? added : 0)) * 100) / 100;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="modal-overlay inv-modal-overlay animate-in" onClick={onClose}>
      <div
        className="modal-panel inv-modal-panel inv-modal-sm animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="inv-modal-head">
          <div className="flex items-center gap-3">
            <div className="inv-modal-icon">
              <ArrowUpCircle size={20} />
            </div>
            <div>
              <div className="inv-modal-eyebrow">Quick Restock</div>
              <h4 className="inv-modal-title">{restockTarget.name}</h4>
            </div>
          </div>
          <button
            type="button"
            className="inv-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="inv-form-body">
          {/* Current Stock Summary */}
          <div className="inv-restock-summary">
            <div>
              <div className="text-[11px] uppercase font-bold text-slate-400">Current Stock</div>
              <div className="text-base font-extrabold text-slate-800">
                {restockTarget.currentStock} {restockTarget.unit}
              </div>
            </div>
            <div className="text-center text-slate-300 font-bold">→</div>
            <div className="text-right">
              <div className="text-[11px] uppercase font-bold text-slate-400">After Restock</div>
              <div className="text-base font-extrabold text-emerald-600">
                {nextStock} {restockTarget.unit}
              </div>
            </div>
          </div>

          <div>
            <label className="inv-label">
              Add Quantity ({restockTarget.unit}) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              autoFocus
              className="inv-input"
              placeholder={`Enter amount in ${restockTarget.unit}`}
              value={restockAmount}
              onChange={(e) => {
                setRestockAmount(e.target.value);
                if (restockError) setRestockError('');
              }}
            />
          </div>

          <div className="inv-quick-chips">
            {[5, 10, 25, 50, 100].map((val) => (
              <button
                key={val}
                type="button"
                className="inv-quick-chip"
                onClick={() => {
                  setRestockAmount(String((Number(restockAmount) || 0) + val));
                  if (restockError) setRestockError('');
                }}
              >
                +{val} {restockTarget.unit}
              </button>
            ))}
          </div>

          {restockError && (
            <div className="inv-form-alert">
              <AlertCircle size={15} className="shrink-0" />
              <span>{restockError}</span>
            </div>
          )}

          <div className="inv-modal-foot">
            <span className="text-xs text-slate-400">
              Reorder level: {restockTarget.reorderLevel} {restockTarget.unit}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inv-btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inv-btn-primary"
                disabled={restocking}
              >
                {restocking ? 'Updating...' : 'Confirm Restock'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RestockForm;
