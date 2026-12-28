import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../../api/client.js';
import { Plus, Search, Wallet, ListOrdered, Calendar, X, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 10;

const INCOME_CATEGORIES = ['Service Charge', 'Tips', 'Catering', 'Other'];
const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15';

export default function IncomePage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ txnDate: '', accountHead: '', remarks: '', amount: '', paymentMethod: 'cash' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/incomes');
      const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setRows(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/incomes', {
        txnDate: form.txnDate ? new Date(form.txnDate).toISOString() : new Date().toISOString(),
        accountHead: form.accountHead,
        remarks: form.remarks,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod
      });
      setShowAdd(false);
      setForm({ txnDate: '', accountHead: '', remarks: '', amount: '', paymentMethod: 'cash' });
      setPage(1);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add income');
    }
  };

  const total = useMemo(() => rows.reduce((s, r) => s + Number(r.amount || 0), 0), [rows]);
  const thisMonth = useMemo(() => {
    const now = new Date();
    return rows
      .filter((r) => {
        const d = new Date(r.txnDate || r.date || r.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, r) => s + Number(r.amount || 0), 0);
  }, [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const cat = r.accountHead || r.category || '';
      if (catFilter !== 'all' && cat !== catFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        String(cat).toLowerCase().includes(q) ||
        String(r.remarks || r.description || r.note || '').toLowerCase().includes(q) ||
        String(r.entryBy || r.createdBy?.name || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, catFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, catFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginated = useMemo(
    () => filtered.slice(startIdx, startIdx + PAGE_SIZE),
    [filtered, startIdx]
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 shrink-0">
            <Wallet size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Income
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Track non-POS earnings such as catering, service charges, and tips.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold shadow-sm transition-all"
          >
            <Plus size={14} /> Add Income
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Total Income', val: `Rs ${total.toLocaleString()}`, Icon: Wallet, cls: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Entries', val: rows.length, Icon: ListOrdered, cls: 'bg-blue-50 text-blue-600' },
          { label: 'This Month', val: `Rs ${thisMonth.toLocaleString()}`, Icon: Calendar, cls: 'bg-orange-50 text-orange-600' }
        ].map((k, i) => (
          <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.cls}`}>
              <k.Icon size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 truncate">{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              placeholder="Search description, category, staff..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {INCOME_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs font-semibold text-slate-400">Loading income records...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
            <Wallet size={26} className="opacity-40" />
            <div className="text-sm font-bold text-slate-700">No income entries found</div>
            <p className="text-xs text-slate-500 m-0">Add a new income entry to get started.</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {paginated.map((r, i) => {
                const displayDate = r.txnDate || r.date || r.createdAt;
                const displayCat = r.accountHead || r.category || '';
                const displayDesc = r.remarks || r.description || r.note || '—';
                const displayMode = r.paymentMethod || r.paymentMode || 'cash';
                return (
                  <div key={r._id || i} className="p-4 flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        {displayCat || 'Income'}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-600">
                        Rs {Number(r.amount || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800">{displayDesc}</div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="uppercase">{displayMode}</span>
                      <span>{displayDate ? new Date(displayDate).toLocaleDateString() : '—'}</span>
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
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Payment Mode</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Entry By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((r, i) => {
                    const displayDate = r.txnDate || r.date || r.createdAt;
                    const displayCat = r.accountHead || r.category || '';
                    const displayDesc = r.remarks || r.description || r.note || '—';
                    const displayMode = r.paymentMethod || r.paymentMode || 'cash';
                    const displayEntryBy = r.createdBy?.name || r.entryBy || '—';
                    return (
                      <tr key={r._id || i} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3 text-slate-400 text-xs font-semibold tabular-nums">{startIdx + i + 1}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {displayDate ? new Date(displayDate).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                            {displayCat || '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">{displayDesc}</td>
                        <td className="px-4 py-3 text-xs font-semibold uppercase text-slate-600">
                          {displayMode}
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-emerald-600 tabular-nums">
                          Rs {Number(r.amount || 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">{displayEntryBy}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-4 py-3 text-xs text-slate-600">
              <span className="font-semibold">
                Showing <strong className="text-slate-900">{startIdx + 1}</strong>–
                <strong className="text-slate-900">{Math.min(startIdx + PAGE_SIZE, filtered.length)}</strong> of{' '}
                <strong className="text-slate-900">{filtered.length}</strong> entries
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

      {/* Add Modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
          onClick={() => setShowAdd(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wallet size={17} />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 m-0">Add Income</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-5 flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  className={inputCls}
                  value={form.txnDate}
                  onChange={(e) => setForm((f) => ({ ...f, txnDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  className={inputCls}
                  value={form.accountHead}
                  onChange={(e) => setForm((f) => ({ ...f, accountHead: e.target.value }))}
                >
                  <option value="">Select category</option>
                  {INCOME_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <input
                  className={inputCls}
                  placeholder="Description"
                  value={form.remarks}
                  onChange={(e) => setForm((f) => ({ ...f, remarks: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Amount (Rs) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    className={inputCls}
                    placeholder="0"
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Payment Mode</label>
                  <select
                    className={inputCls}
                    value={form.paymentMethod}
                    onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="fonepay">Fonepay</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 h-9 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm"
                >
                  Add Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
