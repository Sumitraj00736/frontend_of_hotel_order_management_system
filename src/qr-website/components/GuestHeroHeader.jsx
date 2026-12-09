import React from 'react';
import { UtensilsCrossed, RefreshCw, Receipt, Sparkles, BellRing, Check } from 'lucide-react';

const DEFAULT_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';

const GuestHeroHeader = ({
  table,
  branch,
  activeOrdersCount = 0,
  onOpenOrders,
  onRefresh,
  refreshing,
  onRequestWaiter,
  requestingWaiter,
  waiterRequested,
}) => {
  const isOccupied = table?.status === 'occupied';
  const bannerSrc = branch?.bannerUrl || table?.imageUrl || DEFAULT_BANNER_IMAGE;

  return (
    <>
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">
              <UtensilsCrossed size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight truncate">
                {table?.name || `Table ${table?.tableNumber || '...'}`}
              </div>
              <div className="text-[10px] font-semibold text-slate-400 truncate">
                {branch?.name || 'Self-Order Dining'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onRequestWaiter}
              disabled={requestingWaiter || waiterRequested}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                waiterRequested
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                  : 'bg-orange-50 border border-orange-200 text-orange-600 hover:bg-orange-100'
              }`}
              title="Request a waiter to your table"
            >
              {waiterRequested ? <Check size={14} /> : <BellRing size={14} className={requestingWaiter ? 'animate-bounce' : ''} />}
              <span>{requestingWaiter ? 'Calling...' : waiterRequested ? 'Notified' : 'Call Waiter'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-sm"
            >
              <Receipt size={14} className="text-orange-500" />
              <span className="hidden sm:inline">My Orders</span>
              <span className="px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold">
                {activeOrdersCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors"
              title="Refresh menu & order status"
              aria-label="Refresh"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin text-orange-500' : ''} />
            </button>
          </div>
        </div>
      </header>

      {/* Header Banner Image */}
      <div className="max-w-5xl mx-auto px-3 sm:px-4 pt-3">
        <div className="relative h-36 sm:h-48 rounded-2xl overflow-hidden shadow-md border border-slate-200/80 bg-gradient-to-r from-slate-900 via-orange-950 to-amber-900">
          <img
            src={bannerSrc}
            alt={branch?.name || 'Restaurant Dining Banner'}
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-white bg-orange-500/90 px-2 py-0.5 rounded-full">
                  <Sparkles size={10} /> Scan &amp; Order
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isOccupied
                      ? 'bg-amber-400/90 text-slate-950'
                      : 'bg-emerald-400/90 text-slate-950'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-950/70" />
                  {isOccupied ? 'Occupied' : 'Ready'}
                </span>
              </div>
              <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight m-0 truncate">
                Welcome to {table?.name || `Table ${table?.tableNumber || '...'}`}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-200/90 m-0 mt-0.5">
                Browse categories below and order directly to your table
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default GuestHeroHeader;
