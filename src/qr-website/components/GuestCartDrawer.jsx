import React from 'react';
import { X, ShoppingBag, Plus, Minus, Flame, Send, Loader2 } from 'lucide-react';

const SPICE_OPTIONS = [
  { id: 'mild', label: 'Mild' },
  { id: 'medium', label: 'Medium' },
  { id: 'spicy', label: 'Spicy' },
  { id: 'extra_spicy', label: 'Extra Spicy' },
];

const GuestCartDrawer = ({
  open,
  onClose,
  cartItems = [],
  totalAmount = 0,
  activeOrder = null,
  guestName,
  onGuestNameChange,
  spice,
  onSpiceChange,
  note,
  onNoteChange,
  onAdd,
  onRemove,
  onSubmit,
  submitting,
  error,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <ShoppingBag size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 m-0">
                {activeOrder ? 'Add Extra Items' : 'Your Order'}
              </h3>
              <p className="text-xs text-slate-500 m-0">
                {activeOrder
                  ? `Adding to Order #${(activeOrder._id || '').slice(-5).toUpperCase()}`
                  : `${cartItems.length} item(s) selected`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 flex items-center justify-center"
            aria-label="Close cart"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {/* Cart Items */}
          <div className="flex flex-col divide-y divide-slate-100 bg-slate-50 rounded-2xl p-3 border border-slate-100">
            {cartItems.map(({ item, qty, key, unitPrice, variantName, addOns }) => (
              <div key={key} className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-800 truncate">{item.name}</div>
                  <div className="text-xs text-slate-500">{[variantName, ...(addOns || []).map((row) => row.name)].filter(Boolean).join(', ')}</div>
                  <div className="text-xs text-slate-500">Rs {Number(unitPrice || 0).toLocaleString()} each</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
                    <button
                      type="button"
                      onClick={() => onRemove(key)}
                      className="w-6 h-6 rounded-lg hover:bg-slate-100 text-slate-600 flex items-center justify-center"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-xs font-extrabold text-slate-800 min-w-[16px] text-center">{qty}</span>
                    <button
                      type="button"
                      onClick={() => onAdd(key)}
                      className="w-6 h-6 rounded-lg bg-orange-500 text-white hover:bg-orange-600 flex items-center justify-center"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="w-16 text-right text-xs font-extrabold text-slate-900">
                    Rs {(Number(unitPrice || 0) * qty).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Guest Details */}
          <div className="flex flex-col gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Your Name (optional)</label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => onGuestNameChange(e.target.value)}
                placeholder="e.g. Alex"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                <Flame size={13} className="text-orange-500" /> Spice Level
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {SPICE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSpiceChange(opt.id)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      spice === opt.id
                        ? 'bg-orange-50 border-orange-500 text-orange-600'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Special Instructions</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="No onions, less oil, extra sauce..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-orange-500 resize-none"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-500">Total Payable</div>
            <div className="text-lg font-black text-slate-900">Rs {totalAmount.toLocaleString()}</div>
          </div>
          <button
            type="button"
            disabled={submitting || cartItems.length === 0}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-extrabold shadow-md shadow-orange-500/20 disabled:opacity-50 transition-all"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
            {submitting ? 'Sending...' : activeOrder ? 'Add to Order' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GuestCartDrawer;
