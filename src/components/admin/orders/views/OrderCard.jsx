import React from 'react';
import { Plus, Printer, FileText, Utensils, Bike, ShoppingBag, Truck, Clock } from 'lucide-react';

const timeAgo = (dateStr) => {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  return `${diffWeeks}w ago`;
};

const STATUS_STYLES = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  served: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ready: 'bg-blue-50 text-blue-700 border-blue-200',
  preparing: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  pending: 'bg-orange-50 text-orange-700 border-orange-200'
};

const OrderCard = ({ order, onOpen, onPrint }) => {
  let identifierStr = `Table ${order.table?.tableNumber || '?'}`;
  let TypeIcon = Utensils;

  if (order.orderType === 'delivery') {
    identifierStr = `Delivery #${order.invoiceNo || order.kotNo || order._id.slice(-4)}`;
    TypeIcon = Truck;
  } else if (order.orderType === 'takeaway') {
    identifierStr = `Takeaway #${order.invoiceNo || order.kotNo || order._id.slice(-4)}`;
    TypeIcon = ShoppingBag;
  } else if (order.orderType === 'pickup') {
    identifierStr = `Pickup #${order.invoiceNo || order.kotNo || order._id.slice(-4)}`;
    TypeIcon = Bike;
  }

  const typeStr =
    order.orderType === 'dine_in'
      ? 'Dine In'
      : order.orderType === 'delivery'
      ? 'Delivery'
      : order.orderType === 'pickup'
      ? 'Pick Up'
      : 'Takeaway';

  const statusKey = (order.status || 'pending').toLowerCase();
  const statusLabel = statusKey.charAt(0).toUpperCase() + statusKey.slice(1);
  const statusClass = STATUS_STYLES[statusKey] || STATUS_STYLES.pending;

  const timeStr = timeAgo(order.createdAt);
  const items = order.items || [];
  const totalDishes = items.reduce((acc, item) => acc + (item.quantity || 0), 0);
  const totalAmt = order.finalAmount || order.totalAmount || 0;
  const isFinalized = statusKey === 'paid' || statusKey === 'cancelled';

  return (
    <div className="relative flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-orange-300/80 transition-all duration-200 overflow-hidden group">
      {/* Top Status Accent Bar */}
      <div
        className={`h-1 w-full ${
          statusKey === 'paid' || statusKey === 'served'
            ? 'bg-emerald-500'
            : statusKey === 'cancelled'
            ? 'bg-rose-400'
            : 'bg-gradient-to-r from-amber-400 to-orange-500'
        }`}
      />

      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Card Header */}
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0">
            <h3
              className="text-sm font-extrabold text-slate-900 truncate m-0 cursor-pointer hover:text-orange-600 transition-colors"
              title={identifierStr}
              onClick={() => onOpen(order)}
            >
              {identifierStr}
            </h3>
            <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <TypeIcon size={12} className="text-orange-500" />
                {typeStr}
              </span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock size={11} />
                {timeStr}
              </span>
            </div>
          </div>

          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusClass}`}>
            {statusLabel}
          </span>
        </div>

        {/* Items Preview */}
        <div
          className="flex-1 bg-slate-50/90 rounded-xl p-3 border border-slate-100 flex flex-col gap-1.5 min-h-[104px] cursor-pointer hover:bg-orange-50/30 transition-colors"
          onClick={() => onOpen(order)}
        >
          {items.slice(0, 3).map((item, idx) => (
            <div className="flex justify-between items-center text-xs text-slate-600 gap-2" key={item._id || idx}>
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.voided ? 'bg-rose-500' : 'bg-orange-400'}`} />
                <span className={`font-medium truncate ${item.voided ? 'line-through text-rose-600' : ''}`}>
                  {item.menuItem?.name || item.name || 'Item'}
                </span>
                {item.voided && (
                  <span className="rounded bg-rose-100 px-1 py-0.2 text-[9px] font-extrabold text-rose-700 shrink-0">
                    VOID
                  </span>
                )}
              </div>
              <span className="font-bold text-slate-800 shrink-0">x{item.quantity}</span>
            </div>
          ))}
          {items.some((it) => it.voided && it.voidReason) && (
            <div className="text-[10px] font-semibold text-rose-700 truncate pt-0.5">
              Reason: {items.find((it) => it.voided && it.voidReason)?.voidReason}
              {items.find((it) => it.voided && it.voidedByName)?.voidedByName
                ? ` · By ${items.find((it) => it.voided && it.voidedByName).voidedByName}`
                : ''}
            </div>
          )}
          {items.length > 3 && (
            <div className="text-[11px] font-semibold text-orange-600 pl-3.5 mt-auto pt-1">
              +{items.length - 3} more item{items.length - 3 > 1 ? 's' : ''}
            </div>
          )}
          {items.length === 0 && (
            <div className="text-xs text-slate-400 italic m-auto">No items added</div>
          )}
        </div>

        {/* Totals Row */}
        <div className="flex justify-between items-center pt-1">
          <span className="text-xs font-semibold text-slate-500">
            {totalDishes} {totalDishes === 1 ? 'Dish' : 'Dishes'}
          </span>
          <span className="text-base font-black text-slate-900">₹{totalAmt.toLocaleString()}</span>
        </div>

        {/* Always-Visible Action Footer */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 flex items-center justify-center text-slate-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            onClick={() => onOpen(order, true)}
            title="Add Items"
            disabled={isFinalized}
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 flex items-center justify-center text-slate-600 transition-colors shrink-0"
            onClick={() => onPrint?.(order._id, 'bill')}
            title="Print Bill"
          >
            <Printer size={16} />
          </button>
          <button
            type="button"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50/50 flex items-center justify-center text-slate-600 transition-colors shrink-0"
            onClick={() => onOpen(order)}
            title="View Details"
          >
            <FileText size={16} />
          </button>

          {statusKey === 'paid' ? (
            <button
              type="button"
              className="flex-1 h-9 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 font-bold text-xs hover:bg-emerald-100 transition-colors"
              onClick={() => onOpen(order)}
            >
              View Receipt
            </button>
          ) : statusKey === 'cancelled' ? (
            <button
              type="button"
              className="flex-1 h-9 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold text-xs hover:bg-rose-100 transition-colors"
              onClick={() => onOpen(order)}
            >
              View Details
            </button>
          ) : (
            <button
              type="button"
              className="flex-1 h-9 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-sm shadow-orange-500/20 transition-all"
              onClick={() => onOpen(order)}
            >
              Checkout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
