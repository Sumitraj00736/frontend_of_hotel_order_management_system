import React, { useEffect, useState, useMemo } from 'react';
import { ShoppingCart, Package, Users, Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMoney } from '../shared/formatMoney.js';
import { fetchPurchases } from './purchaseApi.js';

const PAGE_SIZE = 10;

const formatBillId = (r) => {
  if (r?.billId && String(r.billId).trim()) return String(r.billId).trim();
  const d = r?.paidAt || r?.billDate || r?.createdAt;
  const dateStr = d && !Number.isNaN(new Date(d).getTime())
    ? new Date(d).toISOString().slice(0, 10).replace(/-/g, '')
    : 'BILL';
  const suffix = r?._id ? String(r._id).slice(-4).toUpperCase() : '0000';
  return `PUR-${dateStr}-${suffix}`;
};

export default function PurchaseBillsTab({ dateFrom, dateTo, refreshKey, setLoading, onAddBill }) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const data = await fetchPurchases(params);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [dateFrom, dateTo, refreshKey, setLoading]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        formatBillId(r).toLowerCase().includes(q) ||
        String(r.referenceNo || r.billReferenceNumber || r._id || '').toLowerCase().includes(q) ||
        String(r.supplierName || '').toLowerCase().includes(q) ||
        String(r.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [rows, search]);

  useEffect(() => {
    setPage(1);
  }, [search, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginated = useMemo(
    () => filtered.slice(startIdx, startIdx + PAGE_SIZE),
    [filtered, startIdx]
  );

  const kpis = useMemo(() => {
    const totalPurchases = rows.reduce((s, r) => s + Number((r.grandTotal ?? r.amount) || 0), 0);
    const qty = rows.reduce((s, r) => {
      const line = Array.isArray(r.items) ? r.items.reduce((a, i) => a + Number(i.qty || i.quantity || 0), 0) : 0;
      return s + line;
    }, 0);
    const supplierCounts = {};
    rows.forEach((r) => {
      const n = r.supplierName || '—';
      supplierCounts[n] = (supplierCounts[n] || 0) + 1;
    });
    const topSupplier = Object.entries(supplierCounts).sort((a, b) => b[1] - a[1])[0];

    return [
      { label: 'Total Quantity', value: qty, icon: Package, cls: 'bg-violet-50 text-violet-600' },
      { label: 'Total Purchases', value: formatMoney(totalPurchases), icon: ShoppingCart, cls: 'bg-emerald-50 text-emerald-600' },
      { label: 'Top Supplier', value: topSupplier ? topSupplier[0] : '—', icon: Users, cls: 'bg-amber-50 text-amber-600' }
    ];
  }, [rows]);

  return (
    <div className="flex flex-col gap-4">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.cls}`}>
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{item.label}</div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 truncate">{item.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
              placeholder="Search bill ID, supplier, mode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {onAddBill && (
            <button
              type="button"
              onClick={onAddBill}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm self-start sm:self-center"
            >
              <Plus size={14} /> Add Bill
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
            <ShoppingCart size={26} className="opacity-40" />
            <div className="text-sm font-bold text-slate-700">No purchase bills found</div>
            <p className="text-xs text-slate-500 m-0">Record supplier bills to track inventory purchases.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginated.map((r, i) => (
                <div key={r._id || i} className="p-4 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-orange-600">{formatBillId(r)}</div>
                      <div className="text-sm font-bold text-slate-900 truncate">{r.supplierName || '—'}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase shrink-0 ${
                        r.amountDue > 0
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {r.amountDue > 0 ? 'Credit' : 'Paid'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 uppercase">{r.paymentMethod}</span>
                    <span className="font-extrabold text-slate-900">{formatMoney(r.grandTotal ?? r.amount)}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {r.paidAt ? new Date(r.paidAt).toLocaleDateString() : '—'}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-3 text-left w-10">SN</th>
                    <th className="px-4 py-3 text-left">Bill ID</th>
                    <th className="px-4 py-3 text-left">Supplier</th>
                    <th className="px-4 py-3 text-left">Bill Ref</th>
                    <th className="px-4 py-3 text-right">TXN Amount</th>
                    <th className="px-4 py-3 text-left">Mode</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">TXN Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((r, i) => (
                    <tr key={r._id || i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs font-semibold tabular-nums">{startIdx + i + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-orange-600">{formatBillId(r)}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{r.supplierName || '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.billReferenceNumber || r.referenceNo || '—'}</td>
                      <td className="px-4 py-3 text-right font-extrabold text-slate-900">{formatMoney(r.grandTotal ?? r.amount)}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold uppercase">
                          {r.paymentMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                            r.amountDue > 0
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {r.amountDue > 0 ? 'Credit' : 'Paid'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {r.paidAt ? new Date(r.paidAt).toLocaleDateString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-4 py-3 text-xs text-slate-600">
              <span className="font-semibold">
                Showing <strong className="text-slate-900">{startIdx + 1}</strong>–
                <strong className="text-slate-900">{Math.min(startIdx + PAGE_SIZE, filtered.length)}</strong> of{' '}
                <strong className="text-slate-900">{filtered.length}</strong> bills
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span className="px-2 font-bold text-slate-700">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
