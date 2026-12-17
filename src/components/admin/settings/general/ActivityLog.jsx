import React, { useState } from 'react';
import { Activity, Filter, Search, ChevronLeft, ChevronRight, UserRound } from 'lucide-react';

const inputCls =
  'w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-500';

const ActivityLog = ({ logs, filters, onFilterChange, onPageChange, onLimitChange }) => {
  const [filterOpen, setFilterOpen] = useState(false);

  const data = logs?.data || [];
  const total = logs?.total || 0;
  const page = logs?.page || 1;
  const limit = logs?.limit || 50;
  const totalPages = Math.max(Math.ceil(total / limit), 1);

  const activeFilterCount = [
    filters?.search,
    filters?.dateFrom,
    filters?.dateTo,
    filters?.type,
    filters?.action,
    filters?.entityType
  ].filter(Boolean).length;

  const formatMeta = (item) => {
    const parts = [];
    if (item.action) parts.push(`Action: ${item.action}`);
    if (item.entityType || item.entityId) {
      parts.push(`Entity: ${item.entityType || 'record'}${item.entityId ? ` (${item.entityId})` : ''}`);
    }
    if (item.requestId) parts.push(`Request: ${item.requestId}`);
    if (item.metadata?.amount !== undefined) {
      parts.push(`Amount: Rs ${Number(item.metadata.amount || 0).toLocaleString()}`);
    }
    if (item.metadata?.role) parts.push(`Role: ${item.metadata.role}`);
    if (item.metadata?.status) parts.push(`Status: ${item.metadata.status}`);
    if (item.metadata?.paymentMethod) parts.push(`Method: ${item.metadata.paymentMethod}`);
    if (item.metadata?.deviceId) parts.push(`Device: ${item.metadata.deviceId}`);
    if (item.metadata?.matchedCount !== undefined || item.metadata?.modifiedCount !== undefined) {
      parts.push(
        `Subscriptions: ${item.metadata?.modifiedCount ?? 0} updated${
          item.metadata?.matchedCount !== undefined ? ` of ${item.metadata.matchedCount}` : ''
        }`
      );
    }
    if (item.metadata?.successCount !== undefined || item.metadata?.failureCount !== undefined) {
      parts.push(`Push: ${item.metadata?.successCount || 0} success / ${item.metadata?.failureCount || 0} failed`);
    }
    if (Array.isArray(item.metadata?.failureCodes) && item.metadata.failureCodes.length) {
      parts.push(`Errors: ${item.metadata.failureCodes.join(', ')}`);
    }
    return parts.length ? parts.join(' • ') : '—';
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Activity size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Activity Log
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Audit trail of orders, payments, staff updates, and system events ({total} records)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border text-xs font-bold transition-colors self-end sm:self-center ${
            filterOpen || activeFilterCount > 0
              ? 'bg-orange-50 border-orange-300 text-orange-700'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Filter size={14} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-extrabold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Collapsible Filter Bar */}
      {filterOpen && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 animate-in">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputCls} pl-8`}
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => onFilterChange?.({ search: e.target.value })}
            />
          </div>
          <input
            className={inputCls}
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onFilterChange?.({ dateFrom: e.target.value })}
          />
          <input
            className={inputCls}
            type="date"
            value={filters.dateTo}
            onChange={(e) => onFilterChange?.({ dateTo: e.target.value })}
          />
          <select className={inputCls} value={filters.type} onChange={(e) => onFilterChange?.({ type: e.target.value })}>
            <option value="">Type: All</option>
            <option value="Order Created">Order Created</option>
            <option value="Order Updated">Order Updated</option>
            <option value="Order KOT Status Updated">Order KOT Status Updated</option>
            <option value="Order Checkout">Order Checkout</option>
            <option value="Staffs Invited">Staffs Invited</option>
            <option value="Restaurant Created">Restaurant Created</option>
            <option value="Finance Payment">Finance Payment</option>
            <option value="Push Subscription">Push Subscription</option>
            <option value="Push Notification">Push Notification</option>
            <option value="Staff Profile">Staff Profile</option>
            <option value="Staff Status">Staff Status</option>
            <option value="Staff Role">Staff Role</option>
          </select>
          <select className={inputCls} value={filters.action} onChange={(e) => onFilterChange?.({ action: e.target.value })}>
            <option value="">Action: All</option>
            <option value="payment.create">payment.create</option>
            <option value="payment.update">payment.update</option>
            <option value="payment.void">payment.void</option>
            <option value="user.create">user.create</option>
            <option value="user.update">user.update</option>
            <option value="user.status.update">user.status.update</option>
            <option value="user.role.update">user.role.update</option>
            <option value="user.delete">user.delete</option>
            <option value="push.subscribe">push.subscribe</option>
            <option value="push.unsubscribe">push.unsubscribe</option>
            <option value="push.toggle">push.toggle</option>
            <option value="push.test">push.test</option>
          </select>
          <select className={inputCls} value={filters.entityType} onChange={(e) => onFilterChange?.({ entityType: e.target.value })}>
            <option value="">Entity: All</option>
            <option value="payment">payment</option>
            <option value="user">user</option>
            <option value="push-subscription">push-subscription</option>
          </select>
        </div>
      )}

      {/* Activity Table / Cards */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {data.length === 0 ? (
            <div className="p-10 text-center text-xs font-semibold text-slate-400">
              No activity found
            </div>
          ) : (
            data.map((item, idx) => (
              <div key={item._id || idx} className="p-4 flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm text-slate-900">{item.title}</div>
                  <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-bold shrink-0">
                    {item.type}
                  </span>
                </div>
                {item.description && <p className="text-xs text-slate-600 m-0">{item.description}</p>}
                <div className="text-[11px] text-slate-400">{formatMeta(item)}</div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <UserRound size={11} />
                    {item.performedBy?.name || item.performedBy?.email || 'System'}
                  </span>
                  <span>{item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left w-10">SN</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Details</th>
                <th className="px-4 py-3 text-left">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-xs font-semibold text-slate-400">
                    No activity found
                  </td>
                </tr>
              ) : (
                data.map((item, idx) => (
                  <tr key={item._id || idx} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-slate-400 font-semibold">{(page - 1) * limit + idx + 1}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">{item.title}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[11px] font-bold whitespace-nowrap">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{item.description}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 max-w-xs">{formatMeta(item)}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                      {item.performedBy?.name || item.performedBy?.email || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl px-4 py-3 shadow-sm">
        <span className="text-xs font-bold text-slate-500">
          Page {page} of {totalPages}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            onClick={() => onPageChange?.(Math.max(page - 1, 1))}
            disabled={page <= 1}
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            onClick={() => onPageChange?.(Math.min(page + 1, totalPages))}
            disabled={page >= totalPages}
          >
            Next <ChevronRight size={14} />
          </button>
          <select
            className="h-8 px-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700"
            value={limit}
            onChange={(e) => onLimitChange?.(Number(e.target.value))}
          >
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
