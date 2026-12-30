import React, { useMemo, useState } from 'react';
import { Search, FileText } from 'lucide-react';
import { formatMoney } from '../shared/formatMoney.js';

const STATUS_BADGES = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  partial: 'bg-amber-50 text-amber-700 border-amber-200',
  unpaid: 'bg-rose-50 text-rose-700 border-rose-200'
};

export default function SalesInvoiceTable({
  rows = [],
  page = 1,
  limit = 20,
  total = 0,
  onPageChange,
  onLimitChange
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const totalPages = Math.max(1, Math.ceil((total || rows.length) / limit));
  const startEntry = total === 0 ? 0 : (page - 1) * limit + 1;
  const endEntry = Math.min(page * limit, total || rows.length);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter !== 'all' && (row.status || '').toLowerCase() !== statusFilter) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        String(row.id || '').toLowerCase().includes(q) ||
        String(row.parties || '').toLowerCase().includes(q) ||
        String(row.billedBy || '').toLowerCase().includes(q) ||
        String(row.mode || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
            placeholder="Search invoice, customer, waiter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-center">
          {[
            { key: 'all', label: 'All' },
            { key: 'paid', label: 'Paid' },
            { key: 'partial', label: 'Partial' },
            { key: 'unpaid', label: 'Unpaid' }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                statusFilter === tab.key
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
          <FileText size={26} className="opacity-40" />
          <div className="text-sm font-bold text-slate-700">No sales invoices found</div>
          <p className="text-xs text-slate-500 m-0">
            Try adjusting your date range, search term, or payment status filter.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-slate-100">
            {filtered.map((row) => {
              const badgeCls = STATUS_BADGES[(row.status || '').toLowerCase()] || 'bg-slate-100 text-slate-600 border-slate-200';
              return (
                <div key={`${row.id}-${row.txnDate}`} className="p-4 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-orange-600">{row.id}</div>
                      <div className="text-sm font-bold text-slate-900 truncate">{row.parties}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase shrink-0 ${badgeCls}`}>
                      {row.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500">
                      {row.orderType} • {row.mode}
                    </span>
                    <span className="font-extrabold text-slate-900">{formatMoney(row.txnAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Paid: <strong className="text-emerald-600">{formatMoney(row.amountPaid)}</strong></span>
                    <span>Due: <strong className={row.amountDue > 0 ? 'text-rose-600' : 'text-slate-400'}>{formatMoney(row.amountDue)}</strong></span>
                    <span>{row.txnDate ? new Date(row.txnDate).toLocaleDateString() : '—'}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left w-10">SN</th>
                  <th className="px-4 py-3 text-left">Invoice ID</th>
                  <th className="px-4 py-3 text-left">Customer / Table</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-right">Grand Total</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Due</th>
                  <th className="px-4 py-3 text-left">Mode</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">TXN Date</th>
                  <th className="px-4 py-3 text-left">Billed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => {
                  const badgeCls = STATUS_BADGES[(row.status || '').toLowerCase()] || 'bg-slate-100 text-slate-600 border-slate-200';
                  return (
                    <tr key={`${row.id}-${row.txnDate}`} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs font-semibold">{row.sn}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-orange-600">{row.id}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{row.parties}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-bold capitalize">
                          {row.orderType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-slate-900">
                        {formatMoney(row.txnAmount)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-600">
                        {formatMoney(row.amountPaid)}
                      </td>
                      <td className={`px-4 py-3 text-right font-semibold ${row.amountDue > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                        {formatMoney(row.amountDue)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold uppercase">
                          {row.mode}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold capitalize ${badgeCls}`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {row.txnDate ? new Date(row.txnDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{row.billedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-slate-900">{startEntry}</strong>–<strong className="text-slate-900">{endEntry}</strong> of <strong className="text-slate-900">{total}</strong> invoices
            </span>
            {onLimitChange && (
              <select
                value={limit}
                onChange={(e) => onLimitChange(Number(e.target.value))}
                className="ml-2 px-2 py-1 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none"
                aria-label="Invoices per page"
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange?.(Math.max(1, page - 1))}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 text-xs font-semibold text-slate-700">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(Math.min(totalPages, page + 1))}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
