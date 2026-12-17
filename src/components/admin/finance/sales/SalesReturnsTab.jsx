import React, { useEffect, useState, useMemo } from 'react';
import { RotateCcw, DollarSign, Package, Plus, Search } from 'lucide-react';
import { formatMoney } from '../shared/formatMoney.js';
import { fetchSalesReturns } from './salesApi.js';

export default function SalesReturnsTab({ dateFrom, dateTo, refreshKey, setLoading, onAddReturn }) {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const data = await fetchSalesReturns(params);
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
        String(r.billReferenceNumber || r._id || '').toLowerCase().includes(q) ||
        String(r.customerName || '').toLowerCase().includes(q) ||
        String(r.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [rows, search]);

  const kpis = useMemo(() => {
    const totalAmt = rows.reduce((s, r) => s + Number(r.netAmount ?? r.totalAmount ?? 0), 0);
    const totalQty = rows.reduce(
      (s, r) => s + (r.items || []).reduce((acc, it) => acc + Number(it.returnQty || 0), 0),
      0
    );
    return [
      { label: 'Total Returns', value: rows.length, icon: RotateCcw, cls: 'bg-orange-50 text-orange-600' },
      { label: 'Return Amount', value: formatMoney(totalAmt), icon: DollarSign, cls: 'bg-rose-50 text-rose-600' },
      { label: 'Returned Qty', value: totalQty || (rows.length ? '—' : 0), icon: Package, cls: 'bg-violet-50 text-violet-600' }
    ];
  }, [rows]);

  return (
    <div className="flex flex-col gap-4">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.cls}`}>
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.label}
                </div>
                <div className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  {item.value}
                </div>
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
              placeholder="Search bill ref, customer, mode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {onAddReturn && (
            <button
              type="button"
              onClick={onAddReturn}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-sm self-start sm:self-center transition-colors"
            >
              <Plus size={14} /> New Sales Return
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
            <RotateCcw size={26} className="opacity-40" />
            <div className="text-sm font-bold text-slate-700">No sales returns found</div>
            <p className="text-xs text-slate-500 m-0">
              Record a credit note when items are returned or refunded.
            </p>
            {onAddReturn && (
              <button
                type="button"
                onClick={onAddReturn}
                className="mt-2 inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold"
              >
                <Plus size={14} /> Add Sales Return
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((r, i) => (
                <div key={r._id || i} className="p-4 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-bold text-rose-600">
                        {r.billReferenceNumber || r._id}
                      </div>
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {r.customerName || 'Walk-in Customer'}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase shrink-0 ${
                        r.paymentStatus === 'unpaid_credit'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {r.paymentStatus === 'unpaid_credit' ? 'Credit' : 'Paid'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 uppercase">{r.paymentMethod}</span>
                    <span className="font-extrabold text-rose-600">
                      {formatMoney(r.netAmount ?? r.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{r.txnDate ? new Date(r.txnDate).toLocaleDateString() : '—'}</span>
                    <span>{r.status === 'void' ? 'Voided' : 'Active'}</span>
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
                    <th className="px-4 py-3 text-left">Return Ref</th>
                    <th className="px-4 py-3 text-left">Customer</th>
                    <th className="px-4 py-3 text-right">Net Amount</th>
                    <th className="px-4 py-3 text-left">Mode</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">TXN Date</th>
                    <th className="px-4 py-3 text-left">State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r, i) => (
                    <tr key={r._id || i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs font-semibold">{i + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-rose-600">
                        {r.billReferenceNumber || r._id}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {r.customerName || '—'}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-rose-600">
                        {formatMoney(r.netAmount ?? r.totalAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold uppercase">
                          {r.paymentMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${
                            r.paymentStatus === 'unpaid_credit'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {r.paymentStatus === 'unpaid_credit' ? 'Credit' : 'Paid'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {r.txnDate ? new Date(r.txnDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {r.status === 'void' ? 'Voided' : 'Active'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
