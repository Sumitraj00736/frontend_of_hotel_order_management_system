/**
 * kitchen/orders/KitchenOrderCard.jsx
 * Enhanced kitchen ticket card with order type, urgency timer,
 * item variants/notes, active stage highlighting, and paid state.
 */
import React, { useEffect, useState } from 'react';
import {
  ChefHat,
  Flame,
  AlertTriangle,
  Clock,
  CheckCheck,
  Play,
  Utensils,
  Bike,
  ShoppingBag,
  Truck
} from 'lucide-react';
import { motion } from 'framer-motion';
import KitchenStatusBadge from '../common/KitchenStatusBadge.jsx';

/* ─── Top accent strip color per status ─── */
const ACCENT = {
  pending:   'from-orange-400 to-amber-400',
  preparing: 'from-blue-500   to-indigo-500',
  ready:     'from-amber-400  to-orange-500',
  served:    'from-emerald-400 to-emerald-500',
  paid:      'from-emerald-500 to-teal-500',
  cancelled: 'from-rose-500 to-red-600',
};

/* ─── Action button config ─── */
const ACTIONS = [
  {
    label: 'Prep',
    status: 'preparing',
    icon: Play,
    idleClass: 'border border-blue-200 text-blue-700 hover:bg-blue-50 bg-white',
    activeClass: 'bg-blue-600 text-white border border-blue-600 shadow-sm shadow-blue-200',
  },
  {
    label: 'Ready',
    status: 'ready',
    icon: Flame,
    idleClass: 'border border-amber-200 text-amber-700 hover:bg-amber-50 bg-white',
    activeClass: 'bg-amber-500 text-white border border-amber-500 shadow-sm shadow-amber-200',
  },
  {
    label: 'Served',
    status: 'served',
    icon: CheckCheck,
    idleClass: 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-white',
    activeClass: 'bg-emerald-600 text-white border border-emerald-600 shadow-sm shadow-emerald-200',
  },
];

const getOrderTypeMeta = (order) => {
  if (order.orderType === 'delivery') {
    return { short: 'DLV', label: 'Delivery', Icon: Truck, badge: `#${order.kotNo?.split('-')[1] || (order._id || '').slice(-3).toUpperCase()}` };
  }
  if (order.orderType === 'pickup') {
    return { short: 'PKP', label: 'Pick Up', Icon: Bike, badge: `#${order.kotNo?.split('-')[1] || (order._id || '').slice(-3).toUpperCase()}` };
  }
  if (order.orderType === 'takeaway') {
    return { short: 'T/A', label: 'Takeaway', Icon: ShoppingBag, badge: `#${order.kotNo?.split('-')[1] || (order._id || '').slice(-3).toUpperCase()}` };
  }
  return { short: 'TBL', label: 'Dine In', Icon: Utensils, badge: order.table?.tableNumber || '—' };
};

const ITEM_STATUS_BADGE = {
  pending:   'bg-slate-100 text-slate-600 border-slate-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  ready:     'bg-amber-50 text-amber-700 border-amber-200',
  served:    'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const KitchenOrderCard = ({ order, onUpdateStatus, onUpdateItemStatus }) => {
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [updatingItemKey, setUpdatingItemKey] = useState(null);
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const items = order.items || [];
  const activeItems = items.filter((it) => !it.voided);
  const isPaid = order?.status === 'paid' || order?.paymentStatus === 'paid';
  const isCancelled = order?.status === 'cancelled' || (items.length > 0 && activeItems.length === 0);
  const displayStatus = isPaid ? 'paid' : isCancelled ? 'cancelled' : order.status;
  const accent = ACCENT[displayStatus] || ACCENT.pending;

  const orderTime = new Date(order.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const elapsedMin = Math.max(0, Math.floor((nowTs - new Date(order.createdAt).getTime()) / 60000));
  const isUrgent = !isPaid && !isCancelled && order.status !== 'served' && elapsedMin >= 20;

  const chefName = order.kitchenAssigned?.name || null;
  const typeMeta = getOrderTypeMeta(order);
  const TypeIcon = typeMeta.Icon;

  const totalQty = activeItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const completedItems = activeItems.filter((it) => {
    const st = it.kitchenStatus || (isPaid ? 'served' : 'pending');
    return st === 'ready' || st === 'served';
  }).length;
  const progressPct = activeItems.length ? Math.round((completedItems / activeItems.length) * 100) : 0;
  const totalAmt = order.finalAmount || order.totalAmount || 0;

  const handleAction = async (status) => {
    if (updatingStatus || order.status === status) return;
    setUpdatingStatus(status);
    try {
      await onUpdateStatus?.(order._id, status);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleItemAction = async (itemKey, status) => {
    if (updatingItemKey) return;
    setUpdatingItemKey(`${itemKey}:${status}`);
    try {
      await onUpdateItemStatus?.(order._id, itemKey, status);
    } finally {
      setUpdatingItemKey(null);
    }
  };

  return (
    <motion.div
      layout
      initial={{ y: 12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ scale: 0.96, opacity: 0 }}
      transition={{ duration: 0.22 }}
      className={`relative w-full h-full rounded-2xl bg-white border overflow-hidden flex flex-col shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${
        isUrgent
          ? 'border-rose-300 ring-2 ring-rose-100'
          : isPaid
          ? 'border-emerald-200/80'
          : 'border-slate-200/90 hover:border-orange-300'
      }`}
    >
      {/* ─── Status accent top strip ─── */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${accent} shrink-0`} />

      {/* ─── Card Header ─── */}
      <div className="flex items-start justify-between gap-2.5 px-4 pt-3.5 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          {/* Table / Type Badge */}
          <div
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl text-white shadow-sm shrink-0 ${
              isPaid
                ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                : 'bg-gradient-to-br from-orange-500 to-amber-500'
            }`}
          >
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-85 leading-none">
              {typeMeta.short}
            </span>
            <span className="text-[15px] font-extrabold leading-tight mt-0.5 truncate max-w-[44px]">
              {typeMeta.badge}
            </span>
          </div>

          {/* Order # + Type + Time */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-extrabold text-slate-900 leading-tight">
                #KO{(order.kotNo || order._id || '').slice(-5).toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                <TypeIcon size={10} className="text-orange-500" />
                {typeMeta.label}
              </span>
            </div>

            <div className="flex items-center gap-1.5 mt-1">
              <Clock size={11} className="text-slate-400 shrink-0" />
              <span className="text-[11px] text-slate-500 font-medium">{orderTime}</span>
              {!isPaid && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    elapsedMin >= 20
                      ? 'bg-rose-100 text-rose-700 animate-pulse'
                      : elapsedMin >= 10
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {elapsedMin >= 20 ? `URGENT · ${elapsedMin}m` : `${elapsedMin}m`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Status badge */}
        <KitchenStatusBadge status={displayStatus} />
      </div>

      {/* ─── Chef / Spice / Guest Meta Strip ─── */}
      {(chefName || order.spiceLevel || order.customerName) && (
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 bg-slate-50/80 border-b border-slate-100">
          {chefName && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
              <ChefHat size={11} className="text-orange-500" />
              {chefName}
            </span>
          )}
          {order.spiceLevel && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-md">
              <Flame size={11} className="text-orange-500" />
              {order.spiceLevel}
            </span>
          )}
          {order.customerName && (
            <span className="inline-flex items-center text-[11px] font-medium text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md truncate max-w-[140px]">
              {order.customerName}
            </span>
          )}
        </div>
      )}

      {/* ─── Items List ─── */}
      <div className="flex-1 px-4 py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          <span>Items · {activeItems.length} ({totalQty} qty)</span>
          {!isPaid && activeItems.length > 0 && (
            <span className={completedItems === activeItems.length ? 'text-emerald-600' : 'text-orange-600'}>
              {completedItems}/{activeItems.length} ready
            </span>
          )}
        </div>

        {/* Item completion progress bar */}
        {!isPaid && activeItems.length > 0 && (
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completedItems === activeItems.length ? 'bg-emerald-500' : 'bg-orange-500'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <div className="flex flex-col divide-y divide-dashed divide-slate-100 max-h-[340px] overflow-y-auto pr-1 overscroll-contain">
          {items.map((item, idx) => {
            const itemKey = item._id || idx;
            const isVoided = Boolean(item.voided);
            const itemStatus = item.kitchenStatus || (isPaid ? 'served' : order.status === 'cancelled' ? 'pending' : 'pending');
            const badgeStyle = isVoided
              ? 'bg-rose-100 text-rose-700 border-rose-200'
              : ITEM_STATUS_BADGE[itemStatus] || ITEM_STATUS_BADGE.pending;
            return (
              <div
                key={item._id || `${order._id}-${idx}`}
                className={`py-2 first:pt-1 last:pb-0 flex flex-col gap-1.5 ${isVoided ? 'opacity-80 bg-rose-50/40 rounded-lg px-2' : ''}`}
              >
                <div className="flex items-start gap-2.5">
                  <span className={`w-6 h-6 rounded-lg border text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                    isVoided
                      ? 'bg-rose-100 text-rose-700 border-rose-200'
                      : 'bg-orange-500/10 text-orange-600 border-orange-200/80'
                  }`}>
                    {item.quantity}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`text-[13px] font-semibold leading-snug break-words ${
                        isVoided ? 'line-through text-rose-700' : 'text-slate-800'
                      }`}>
                        {item.menuItem?.name || item.name || 'Item'}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border capitalize shrink-0 ${badgeStyle}`}>
                        {isVoided ? 'VOIDED' : itemStatus}
                      </span>
                    </div>
                    {isVoided && (
                      <div className="text-[11px] font-semibold text-rose-700 mt-0.5">
                        Reason: {item.voidReason || '—'}{item.voidedByName ? ` · By ${item.voidedByName}` : ''}
                      </div>
                    )}
                    {(item.variantName || item.itemNote || item.addOns?.length > 0) && (
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                        {item.variantName && <span className="font-medium text-orange-600">{item.variantName}</span>}
                        {item.addOns?.length > 0 && <span className="font-semibold text-orange-700"> · Extras: {item.addOns.map((row) => row.name).join(', ')}</span>}
                        {item.variantName && item.itemNote && <span> · </span>}
                        {item.itemNote && <span className="italic">{item.itemNote}</span>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Per-item quick status controls */}
                {!isPaid && !isVoided && onUpdateItemStatus && (
                  <div className="inline-flex items-center gap-1 pl-8">
                    <div className="inline-flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/60 gap-0.5">
                      {[
                        { status: 'preparing', label: 'Prep', cls: 'text-slate-600 hover:text-blue-700 hover:bg-white', activeCls: 'bg-blue-600 text-white shadow-sm' },
                        { status: 'ready', label: 'Ready', cls: 'text-slate-600 hover:text-amber-700 hover:bg-white', activeCls: 'bg-amber-500 text-white shadow-sm' },
                        { status: 'served', label: 'Served', cls: 'text-slate-600 hover:text-emerald-700 hover:bg-white', activeCls: 'bg-emerald-600 text-white shadow-sm' },
                      ].map((btn) => {
                        const isCurrent = itemStatus === btn.status;
                        const isBusy = updatingItemKey === `${itemKey}:${btn.status}`;
                        return (
                          <button
                            key={btn.status}
                            type="button"
                            disabled={Boolean(updatingItemKey) || isCurrent}
                            onClick={() => handleItemAction(itemKey, btn.status)}
                            className={`min-w-12 px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all ${
                              isCurrent ? btn.activeCls : btn.cls
                            } ${isBusy ? 'opacity-60' : ''}`}
                          >
                            {isBusy ? '...' : btn.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Special Instructions ─── */}
      {order.specialInstructions && (
        <div className="mx-4 mb-3 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <AlertTriangle size={13} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11.5px] text-amber-900 font-medium leading-snug m-0">
            {order.specialInstructions}
          </p>
        </div>
      )}

      {/* ─── Footer: Paid Summary, Voided Summary, or Stage Actions ─── */}
      {isPaid ? (
        <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-emerald-50/30">
          <div className="w-full py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-bold flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <CheckCheck size={14} strokeWidth={2.5} />
              Paid{order.paymentMethod ? ` · ${String(order.paymentMethod).toUpperCase()}` : ''}
            </span>
            {totalAmt > 0 && <span className="font-extrabold">Rs {Number(totalAmt).toLocaleString()}</span>}
          </div>
        </div>
      ) : isCancelled ? (
        <div className="px-4 pb-4 pt-2 border-t border-rose-100 bg-rose-50/40">
          <div className="w-full py-2 px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle size={14} strokeWidth={2.5} />
              All Items Voided · Table Freed
            </span>
            <span className="font-extrabold">Rs 0</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 px-4 pb-4 pt-2.5 border-t border-slate-100 bg-slate-50/50">
          {ACTIONS.map(({ label, status, icon: Icon, idleClass, activeClass }) => {
            const isCurrent = order.status === status;
            const isBusy = updatingStatus === status;
            return (
              <button
                key={status}
                type="button"
                disabled={Boolean(updatingStatus) || isCurrent}
                onClick={() => handleAction(status)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold transition-all duration-150 active:scale-95 disabled:cursor-default ${
                  isCurrent ? activeClass : idleClass
                } ${isBusy ? 'opacity-60' : ''}`}
              >
                <Icon size={13} strokeWidth={2.5} />
                {isBusy ? '...' : label}
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default KitchenOrderCard;
