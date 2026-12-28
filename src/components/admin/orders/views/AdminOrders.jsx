import React, { useState, useMemo, useLayoutEffect, useRef } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import OrderDetailModal from "../checkout/OrderDetailModal.jsx";
import OrderHeader from "./OrderHeader.jsx";
import OrdersFilterTabs from "./OrdersFilterTabs.jsx";
import OrdersGrid from "./OrdersGrid.jsx";
import OrderAnalytics from "./OrderAnalytics.jsx";
import { isOrderNewerOrEqual } from "../../../../utils/orders/orderSync.js";

const AdminOrders = ({
  orders = [],
  loading = false,
  refreshing = false,
  loadError = false,
  onRetry,
  onRefresh,
  onRequestMenu,
  liveOrderState = { connection: 'connecting', lastEventAt: null },
  kots = [],
  customers = [],
  menus = [],
  staff = [],
  paymentMethods = {},
  onChangePaymentMethod,
  onPay,
  onPrint,
  onKotPrint,
  onUpdateOrder,
  onAddOrderItems,
  onKotStatusUpdate,
  page = 1,
  limit = 12,
  total = 0,
  filter = "active",
  onFilterChange,
  onPageChange,
  onLimitChange,
  onNewOrder,
  onAddTable,
  categories = [],
  orderTypeFilter = "",
  onOrderTypeChange,
}) => {
  const [selected, setSelected] = useState(null);
  const [autoAddItem, setAutoAddItem] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const stickyHeaderRef = useRef(null);

  useLayoutEffect(() => {
    const topbar = document.querySelector('.mobile-admin-topbar');
    const updateOffset = () => {
      const height = topbar && getComputedStyle(topbar).position === 'sticky'
        ? topbar.getBoundingClientRect().height : 0;
      stickyHeaderRef.current?.style.setProperty('--orders-sticky-top', `${height}px`);
    };
    updateOffset();
    const observer = topbar && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateOffset) : null;
    if (topbar) observer?.observe(topbar);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  const openDetails = (order, triggerAdd = false) => {
    onRequestMenu?.();
    if (!paymentMethods[order._id] && order.paymentMethod) {
      onChangePaymentMethod(order._id, order.paymentMethod);
    }
    setAutoAddItem(triggerAdd);
    setSelected(order);
  };
  const closeDetails = () => setSelected(null);

  const filterLabels = {
    active: "Active Orders",
    kot: "KOTs & Bills",
    paid: "Paid History",
    cancelled: "Cancelled Records",
    voided: "Voided Orders",
    all: "All Order History",
    analytics: "Analytics",
  };

  const countLabel = `${total} ${filterLabels[filter] || "Orders"}`;
  const totalPages = total > 0 ? Math.ceil(total / limit) : 1;

  const displayOrders = useMemo(() => {
    if (!searchTerm) return orders;
    const q = searchTerm.toLowerCase();
    return orders.filter(
      (o) =>
        (o.customerName || "").toLowerCase().includes(q) ||
        (o.table?.tableNumber?.toString() || "").includes(q) ||
        (o.invoiceNo || o.kotNo || "").toLowerCase().includes(q),
    );
  }, [orders, searchTerm]);

  return (
    <div className="flex flex-col min-h-full bg-slate-50/40 p-4 md:p-6 gap-4">
      {/* Header & Filter Tabs */}
      <div ref={stickyHeaderRef} className="sticky top-[var(--orders-sticky-top,0px)] z-40 flex flex-col gap-3 bg-slate-50 pb-3 pt-2">
        <OrderHeader
          title="Orders"
          countLabel={countLabel}
          onNewOrder={onNewOrder}
          onAddTable={onAddTable}
          onFilterChange={onFilterChange}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <OrdersFilterTabs filter={filter} onChange={onFilterChange} />
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || refreshing}
            aria-label="Refresh orders"
            title="Refresh orders"
            className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          </button>

          {/* Mode Filters (for History filters) */}
          {["all", "paid", "cancelled", "voided"].includes(filter) && (
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {[
                { id: "", label: "All Modes" },
                { id: "dine_in", label: "Dine In" },
                { id: "delivery", label: "Delivery" },
                { id: "takeaway", label: "Takeaway" },
                { id: "pickup", label: "Pickup" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all flex-shrink-0 ${
                    orderTypeFilter === t.id
                      ? "bg-orange-500 border-orange-500 text-white shadow-sm"
                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                  onClick={() => onOrderTypeChange?.(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 pb-8">
        <div role="status" className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium">
            <span className={`h-2 w-2 rounded-full ${liveOrderState.connection === 'live' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {liveOrderState.connection === 'live' ? 'Live orders connected' : 'Live orders connecting · periodic refresh'}
          </span>
          {liveOrderState.lastEventAt && (
            <span>Last order event {new Date(liveOrderState.lastEventAt).toLocaleTimeString()}</span>
          )}
        </div>
        {refreshing && (
          <div role="status" className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500">
            <Loader2 className="animate-spin text-orange-500" size={14} />
            Updating orders…
          </div>
        )}
        {loadError && (
          <div role="alert" className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            <span>Could not refresh orders. Please retry.</span>
            <button type="button" onClick={onRetry} className="font-semibold underline">Retry</button>
          </div>
        )}
        <div className="relative z-0 min-h-[360px] w-full">
          {loading && (
            <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] rounded-2xl z-10 flex items-center justify-center transition-all">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-orange-500" size={34} />
                <div className="text-xs font-bold text-slate-600">
                  Fetching latest orders...
                </div>
              </div>
            </div>
          )}

          {filter === "analytics" ? (
            <OrderAnalytics orders={orders} />
          ) : filter === "kot" ? (
            <OrdersGrid
              orders={kots}
              onOpen={openDetails}
              filter="kot"
              onPrint={onKotPrint}
              onStatusChange={onKotStatusUpdate}
            />
          ) : (
            <>
              <OrdersGrid
                orders={displayOrders}
                onOpen={openDetails}
                filter={filter}
                onPrint={onPrint}
                onStatusChange={async (orderId, status) => {
                  await onUpdateOrder({ orderId, status });
                }}
              />

              {/* Pagination Controls */}
              {filter !== "active" && (
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mt-8 border-t border-slate-100 pt-6">
                  <div className="text-xs font-bold text-slate-400">
                    Page {page} of {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="px-3.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-50 transition-colors"
                      disabled={page <= 1}
                      onClick={() => onPageChange?.(Math.max(1, page - 1))}
                    >
                      Prev
                    </button>
                    <button
                      className="px-3.5 py-1.5 text-xs font-bold border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-50 transition-colors"
                      disabled={page >= totalPages}
                      onClick={() =>
                        onPageChange?.(Math.min(totalPages, page + 1))
                      }
                    >
                      Next
                    </button>
                    <select
                      className="text-xs font-bold border border-slate-200 rounded-lg bg-white px-2 py-1.5 text-slate-600 focus:outline-none focus:border-orange-500 transition-colors"
                      value={limit}
                      onChange={(e) => onLimitChange?.(Number(e.target.value))}
                    >
                      {[6, 12, 24, 48].map((size) => (
                        <option key={size} value={size}>
                          {size} / page
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        {/* Details Modal */}
        {selected && (
          <OrderDetailModal
            order={selected}
            menus={menus}
            categories={categories}
            staff={staff}
            customers={customers}
            paymentMethods={paymentMethods}
            initialShowAddItem={autoAddItem}
            onChangePaymentMethod={onChangePaymentMethod}
            onPay={async (id) => {
              const result = await onPay(id);
              return result;
            }}
            onPrint={onPrint}
            onUpdateOrder={async (payload) => {
              const updated = await onUpdateOrder?.(payload);
              if (updated) {
                setSelected((prev) => (isOrderNewerOrEqual(updated, prev) ? updated : prev));
              }
              return updated;
            }}
            onAddOrderItems={async (orderId, itemsToAdd) => {
              const updated = await onAddOrderItems?.(orderId, itemsToAdd);
              if (updated) {
                setSelected((prev) => (isOrderNewerOrEqual(updated, prev) ? updated : prev));
              }
              return updated;
            }}
            onClose={closeDetails}
          />
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
