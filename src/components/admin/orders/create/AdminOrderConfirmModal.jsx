import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, X, ShoppingCart, User, UtensilsCrossed } from 'lucide-react';

const AdminOrderConfirmModal = ({
  open,
  onClose,
  onConfirm,
  items = [],
  staff = [],
  assignedStaffId,
  tableNumber
}) => {
  if (!open) return null;

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.priceAtOrderTime || 0) * Number(item.quantity || 1),
    0
  );
  const totalCount = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const selectedStaff = staff.find((s) => s._id === assignedStaffId);

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90dvh]"
          initial={{ y: '100%', opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0.9 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile grabber */}
          <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white">
            <span className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <ShoppingCart size={19} />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-slate-900 m-0 leading-tight">
                  Confirm New Order
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[11px] font-bold">
                    <UtensilsCrossed size={10} />
                    Table {tableNumber || '—'}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    • {totalCount} {totalCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
            {/* Items Overview */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Items Overview
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {items.length} {items.length === 1 ? 'line' : 'lines'}
                </span>
              </div>

              <div className="divide-y divide-slate-200/70">
                {items.map((item, idx) => {
                  const lineTotal = Number(item.priceAtOrderTime || 0) * Number(item.quantity || 1);
                  return (
                    <div
                      key={idx}
                      className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-800 leading-snug">
                          <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 mr-1.5 rounded-md bg-orange-100 text-orange-700 text-xs font-extrabold">
                            {item.quantity}x
                          </span>
                          {item.menuItem?.name || 'Item'}
                          {item.variantName && (
                            <span className="text-xs font-medium text-slate-400 ml-1">
                              ({item.variantName})
                            </span>
                          )}
                        </div>
                        {item.addOns?.length > 0 && <div className="text-xs text-slate-500 pl-7">Extras: {item.addOns.map((row) => row.name).join(', ')}</div>}
                        {item.itemNote && (
                          <div className="text-[11px] text-slate-400 mt-0.5 pl-7">
                            Note: {item.itemNote}
                          </div>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-800 shrink-0">
                        Rs {lineTotal.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Total Amount</span>
                <span className="text-lg font-extrabold text-orange-600">
                  Rs {totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Assigned Waiter */}
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <User size={17} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    Assigned Waiter
                  </div>
                  <div className="text-sm font-bold text-slate-800 truncate">
                    {selectedStaff?.name || 'Unassigned'}
                  </div>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                  selectedStaff
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {selectedStaff ? 'Assigned' : 'Optional'}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-4 pb-[calc(16px+env(safe-area-inset-bottom))] bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-sm font-bold transition-colors"
            >
              Back to Items
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <CheckCircle size={17} />
              <span>Confirm Order</span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default AdminOrderConfirmModal;
