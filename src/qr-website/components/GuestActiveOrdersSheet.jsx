import React, { useEffect, useState } from 'react';
import {
  X,
  Clock,
  Flame,
  CheckCircle2,
  ChefHat,
  Receipt,
  ArrowLeft,
  Utensils,
  Radio
} from 'lucide-react';

const STATUS_STEPS = [
  { key: 'pending', label: 'Pending', desc: 'Order received by kitchen', Icon: Clock },
  { key: 'preparing', label: 'Preparing', desc: 'Chef is cooking your dishes', Icon: ChefHat },
  { key: 'ready', label: 'Ready', desc: 'Ready to be served', Icon: Flame },
  { key: 'served', label: 'Served', desc: 'Delivered to your table', Icon: CheckCircle2 }
];

const GuestActiveOrdersSheet = ({ open, onClose, orders = [], initialOrderId = null }) => {
  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);

  useEffect(() => {
    if (open) {
      setSelectedOrderId(initialOrderId || (orders.length === 1 ? orders[0]._id : null));
    }
  }, [open, initialOrderId, orders]);

  if (!open) return null;

  const selectedOrder = orders.find((o) => o._id === selectedOrderId) || null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {selectedOrder && orders.length > 1 ? (
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="w-9 h-9 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center shrink-0"
                aria-label="Back to all orders"
              >
                <ArrowLeft size={16} />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Receipt size={18} />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-slate-900 m-0 truncate">
                {selectedOrder
                  ? `Order #${(selectedOrder._id || '').slice(-5).toUpperCase()}`
                  : 'Track Table Orders'}
              </h3>
              <p className="text-[11px] text-emerald-600 font-semibold m-0 inline-flex items-center gap-1">
                <Radio size={11} className="animate-pulse" /> Live status · Auto-updating
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 flex items-center justify-center shrink-0"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {orders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              No active orders at this table yet.
            </div>
          ) : selectedOrder ? (
            /* ── Individual Order Detailed Tracker ── */
            (() => {
              const stepIdx = Math.max(
                0,
                STATUS_STEPS.findIndex((s) => s.key === selectedOrder.status)
              );
              const currentMeta = STATUS_STEPS[stepIdx] || STATUS_STEPS[0];
              return (
                <div className="flex flex-col gap-4">
                  {/* Status Banner */}
                  <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider opacity-90">
                        Current Stage
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold capitalize">
                        {selectedOrder.status}
                      </span>
                    </div>
                    <div className="text-base font-extrabold mt-1">{currentMeta.desc}</div>
                    <div className="text-[11px] opacity-85 mt-1">
                      Placed at{' '}
                      {new Date(selectedOrder.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      {selectedOrder.guestName ? ` • By ${selectedOrder.guestName}` : ''}
                    </div>
                  </div>

                  {/* Step-by-Step Vertical Timeline */}
                  <div className="rounded-2xl border border-slate-200 p-4 bg-white flex flex-col gap-3">
                    <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                      Order Progress
                    </div>
                    <div className="flex flex-col gap-3">
                      {STATUS_STEPS.map((step, idx) => {
                        const StepIcon = step.Icon;
                        const isDone = idx < stepIdx;
                        const isCurrent = idx === stepIdx;
                        return (
                          <div key={step.key} className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                                isCurrent
                                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-200'
                                  : isDone
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                              }`}
                            >
                              <StepIcon size={15} />
                            </div>
                            <div className="flex-1 min-w-0 pt-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-xs font-extrabold ${
                                    isCurrent
                                      ? 'text-orange-600'
                                      : isDone
                                      ? 'text-emerald-700'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {step.label}
                                </span>
                                {isCurrent && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-600">
                                    In Progress
                                  </span>
                                )}
                                {isDone && (
                                  <span className="text-[10px] font-bold text-emerald-600">Done</span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500">{step.desc}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Individual Items Breakdown */}
                  <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/70 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        <Utensils size={13} className="text-orange-500" />
                        Order Items ({selectedOrder.items?.length || 0})
                      </span>
                      {selectedOrder.spiceLevel && (
                        <span className="text-[11px] font-bold text-orange-600 capitalize">
                          Spice: {selectedOrder.spiceLevel.replace('_', ' ')}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col divide-y divide-slate-200/70">
                      {(selectedOrder.items || []).map((it, idx) => {
                        const itemSt = it.kitchenStatus || selectedOrder.status || 'pending';
                        const badgeCls =
                          itemSt === 'served'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : itemSt === 'ready'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : itemSt === 'preparing'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200';
                        return (
                          <div key={it._id || idx} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-800 truncate">
                                  {it.menuItem?.name || it.name || 'Item'}
                                </span>
                                <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border capitalize ${badgeCls}`}>
                                  {itemSt}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                Qty: {it.quantity}
                                {it.priceAtOrderTime != null ? ` × Rs ${it.priceAtOrderTime}` : ''}
                              </div>
                            </div>
                            <div className="font-extrabold text-slate-900 shrink-0">
                              Rs{' '}
                              {(
                                Number(it.priceAtOrderTime ?? it.menuItem?.price ?? 0) *
                                Number(it.quantity || 1)
                              ).toLocaleString()}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {selectedOrder.specialInstructions && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 font-medium">
                        <strong>Note:</strong> {selectedOrder.specialInstructions}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm font-black text-slate-900">
                      <span>Order Total</span>
                      <span>Rs {Number(selectedOrder.totalAmount || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            /* ── List of All Individual Orders (tap any to track) ── */
            orders.map((order) => {
              const stepIdx = Math.max(
                0,
                STATUS_STEPS.findIndex((s) => s.key === order.status)
              );
              return (
                <button
                  type="button"
                  key={order._id}
                  onClick={() => setSelectedOrderId(order._id)}
                  className="w-full text-left rounded-2xl border border-slate-200 hover:border-orange-300 p-4 bg-slate-50/60 hover:bg-orange-50/30 flex flex-col gap-3 transition-all"
                >
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <span className="text-xs font-extrabold text-slate-900">
                        Order #{(order._id || '').slice(-5).toUpperCase()}
                      </span>
                      {order.guestName && (
                        <span className="ml-2 text-[11px] font-medium text-slate-500">• {order.guestName}</span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 capitalize">
                      {order.status}
                    </span>
                  </div>

                  {/* Progress Steps */}
                  <div className="grid grid-cols-4 gap-1.5 w-full">
                    {STATUS_STEPS.map((st, idx) => {
                      const done = idx <= stepIdx;
                      return (
                        <div key={st.key} className="flex flex-col items-center gap-1">
                          <div className={`h-1.5 w-full rounded-full ${done ? 'bg-orange-500' : 'bg-slate-200'}`} />
                          <span className={`text-[10px] font-bold capitalize ${done ? 'text-orange-600' : 'text-slate-400'}`}>
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center text-xs font-bold text-slate-900 pt-1 border-t border-slate-200/70 w-full">
                    <span className="text-slate-500 font-medium inline-flex items-center gap-1">
                      <Clock size={11} />
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {' · '}
                      {(order.items || []).length} item(s)
                    </span>
                    <span className="text-orange-600 font-extrabold">
                      Rs {Number(order.totalAmount || 0).toLocaleString()} →
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default GuestActiveOrdersSheet;
