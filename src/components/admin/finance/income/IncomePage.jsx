import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../../api/client.js';
import { Plus, Search, Wallet, ListOrdered, Calendar, X, RefreshCw } from 'lucide-react';

const INCOME_CATEGORIES = ['Service Charge', 'Tips', 'Catering', 'Other'];
const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15';

export default function IncomePage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [form, setForm] = useState({ date: '', category: '', description: '', amount: '', paymentMode: 'cash' });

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
      await api.post('/api/incomes', form);
      setShowAdd(false);
      setForm({ date: '', category: '', description: '', amount: '', paymentMode: 'cash' });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add income');
    }
  };

  const total = useMemo(() => rows.reduce((s, r) => s + Number(r.amount || 0), 0), [rows]);
  const thisMonth = useMemo(
    () =>
      rows
        .filter((r) => new Date(r.date || r.createdAt).getMonth() === new Date().getMonth())
        .reduce((s, r) => s + Number(r.amount || 0), 0),
    [rows]
  );

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (catFilter !== 'all' && (r.category || '') !== catFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        String(r.category || '').toLowerCase().includes(q) ||
        String(r.description || r.note || '').toLowerCase().includes(q) ||
        String(r.entryBy || r.createdBy?.name || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, catFilter]);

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
              {filtered.map((r, i) => (
                <div key={r._id || i} className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                      {r.category || 'Income'}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600">
                      Rs {Number(r.amount || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-800">{r.description || r.note || '—'}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="uppercase">{r.paymentMode || r.paymentMethod || 'Cash'}</span>
                    <span>{r.date ? new Date(r.date).toLocaleDateString() : '—'}</span>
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
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-left">Payment Mode</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Entry By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r, i) => (
                    <tr key={r._id || i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs font-semibold">{i + 1}</td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {r.date ? new Date(r.date).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                          {r.category || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{r.description || r.note || '—'}</td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase text-slate-600">
                        {r.paymentMode || r.paymentMethod || 'Cash'}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-emerald-600">
                        Rs {Number(r.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{r.entryBy || r.createdBy?.name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  className={inputCls}
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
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
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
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
                    value={form.paymentMode}
                    onChange={(e) => setForm((f) => ({ ...f, paymentMode: e.target.value }))}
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
