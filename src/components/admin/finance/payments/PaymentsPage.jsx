import React, { useEffect, useMemo, useState } from 'react';
import api from '../../../../api/client.js';
import { Plus, ArrowDownLeft, ArrowUpRight, ListOrdered, Search, X, RefreshCw } from 'lucide-react';

const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15';

export default function PaymentsPage() {
  const [tab, setTab] = useState('in');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [form, setForm] = useState({ date: '', party: '', amount: '', mode: 'cash', note: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/payments', { params: { direction: tab } });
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
  }, [tab]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/payments', {
        direction: tab,
        txnDate: form.date,
        partyName: form.party,
        amount: Number(form.amount || 0),
        paymentMethod: form.mode,
        remarks: form.note
      });
      setShowAdd(false);
      setForm({ date: '', party: '', amount: '', mode: 'cash', note: '' });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add payment');
    }
  };

  const total = useMemo(() => rows.reduce((s, r) => s + Number(r.amount || 0), 0), [rows]);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const method = String(r.paymentMethod || r.mode || 'cash').toLowerCase();
      if (modeFilter !== 'all' && method !== modeFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        String(r.partyName || r.party || '').toLowerCase().includes(q) ||
        String(r.remarks || r.note || r.description || '').toLowerCase().includes(q) ||
        String(r.txnNo || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, modeFilter]);

  const isIn = tab === 'in';

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            {isIn ? <ArrowDownLeft size={21} /> : <ArrowUpRight size={21} />}
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Payments
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Track customer collections (Payment In) and supplier/party payouts (Payment Out).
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
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-white text-xs font-bold shadow-sm transition-all ${
              isIn ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
            }`}
          >
            <Plus size={14} /> Add Payment {isIn ? 'In' : 'Out'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex self-start items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
        <button
          type="button"
          onClick={() => setTab('in')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
            isIn ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowDownLeft size={15} /> Payment In
        </button>
        <button
          type="button"
          onClick={() => setTab('out')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
            !isIn ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowUpRight size={15} /> Payment Out
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isIn ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isIn ? <ArrowDownLeft size={19} /> : <ArrowUpRight size={19} />}
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Payment {isIn ? 'In' : 'Out'}
            </div>
            <div className="text-lg font-extrabold text-slate-900">Rs {total.toLocaleString()}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ListOrdered size={19} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Entries
            </div>
            <div className="text-lg font-extrabold text-slate-900">{rows.length}</div>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
              placeholder="Search party, txn no, note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
          >
            <option value="all">All Modes</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="fonepay">Fonepay</option>
            <option value="bank">Bank</option>
          </select>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs font-semibold text-slate-400">Loading payments...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2 text-slate-400">
            {isIn ? <ArrowDownLeft size={26} className="opacity-40" /> : <ArrowUpRight size={26} className="opacity-40" />}
            <div className="text-sm font-bold text-slate-700">No payment {tab} records found</div>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((r, i) => (
                <div key={r._id || i} className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {r.partyName || r.party || '—'}
                    </div>
                    <span className={`text-sm font-extrabold ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
                      Rs {Number(r.amount || 0).toLocaleString()}
                    </span>
                  </div>
                  {(r.remarks || r.note || r.description) && (
                    <div className="text-xs text-slate-600">{r.remarks || r.note || r.description}</div>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="uppercase">{r.paymentMethod || r.mode || 'Cash'}</span>
                    <span>{r.txnDate ? new Date(r.txnDate).toLocaleDateString() : '—'}</span>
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
                    <th className="px-4 py-3 text-left">Party</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-left">Mode</th>
                    <th className="px-4 py-3 text-left">Note</th>
                    <th className="px-4 py-3 text-left">Entry By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r, i) => (
                    <tr key={r._id || i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs font-semibold">{i + 1}</td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {r.txnDate ? new Date(r.txnDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{r.partyName || r.party || '—'}</td>
                      <td className={`px-4 py-3 text-right font-extrabold ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
                        Rs {Number(r.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-semibold uppercase">
                          {r.paymentMethod || r.mode || 'Cash'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.remarks || r.note || r.description || '—'}</td>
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
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isIn ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  {isIn ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 m-0">
                  Add Payment {isIn ? 'In' : 'Out'}
                </h3>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Party</label>
                <input
                  className={inputCls}
                  placeholder="Customer or supplier name"
                  value={form.party}
                  onChange={(e) => setForm((f) => ({ ...f, party: e.target.value }))}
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
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mode</label>
                  <select
                    className={inputCls}
                    value={form.mode}
                    onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="fonepay">Fonepay</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Note</label>
                <input
                  className={inputCls}
                  placeholder="Optional note"
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                />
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
                  className={`px-5 h-9 rounded-xl text-white text-xs font-bold shadow-sm ${
                    isIn ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
                  }`}
                >
                  Save Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
