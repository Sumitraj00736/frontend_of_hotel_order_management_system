/**
 * kitchen/orders/KitchenOrdersGrid.jsx
 * Responsive grid wrapper for kitchen order cards.
 * AnimatePresence ensures slide-in runs on each new card mount.
 * All styling via Tailwind CSS (no custom CSS imports).
 */
import React from 'react';
import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import KitchenOrderCard from './KitchenOrderCard.jsx';

const EmptyState = ({ mode, hasFilters, onClearFilters }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center px-4">
    <div
      className={`w-16 h-16 rounded-2xl border flex items-center justify-center mb-4 ${
        mode === 'paid'
          ? 'bg-emerald-50 border-emerald-100 text-emerald-500'
          : 'bg-orange-50 border-orange-100 text-orange-400'
      }`}
    >
      {mode === 'paid' ? <CheckCircle2 size={28} /> : <ShoppingBag size={28} />}
    </div>
    <h3 className="text-[15px] font-extrabold text-slate-700 m-0">
      {hasFilters
        ? 'No orders match your filters'
        : mode === 'paid'
        ? 'No paid orders yet'
        : 'No active orders right now'}
    </h3>
    <p className="text-[13px] text-slate-400 mt-1 mb-0 max-w-xs">
      {hasFilters
        ? 'Try clearing your search, status, or order mode filters.'
        : mode === 'paid'
        ? 'Paid orders will move here automatically once settled.'
        : 'New orders will appear here automatically.'}
    </p>
    {hasFilters && onClearFilters && (
      <button
        type="button"
        onClick={onClearFilters}
        className="mt-4 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-orange-300 hover:text-orange-600 shadow-sm transition-colors"
      >
        Clear Filters
      </button>
    )}
  </div>
);

const KitchenOrdersGrid = ({
  orders,
  mode = 'active',
  hasFilters = false,
  onClearFilters,
  onUpdateStatus,
  onUpdateItemStatus
}) => {
  if (!orders || orders.length === 0) {
    return <EmptyState mode={mode} hasFilters={hasFilters} onClearFilters={onClearFilters} />;
  }

  return (
    <div
      className="grid w-full justify-items-start items-start gap-4 p-4 sm:gap-5 sm:p-5 lg:p-6"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))' }}
    >
      <AnimatePresence>
        {orders.map((order) => (
          <KitchenOrderCard
            key={order._id}
            order={order}
            onUpdateStatus={onUpdateStatus}
            onUpdateItemStatus={onUpdateItemStatus}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default KitchenOrdersGrid;
