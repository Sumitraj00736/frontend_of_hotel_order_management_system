import React, { useEffect, useState } from 'react';
import api from '../../../../api/client.js';
import {
  Landmark,
  CreditCard,
  Smartphone,
  Building2,
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Scale,
  RefreshCw
} from 'lucide-react';

const METHOD_ICONS = {
  cash: { icon: Landmark, label: 'Cash', color: '#16a34a', badgeCls: 'bg-emerald-50 text-emerald-600' },
  card: { icon: CreditCard, label: 'Card', color: '#2563eb', badgeCls: 'bg-blue-50 text-blue-600' },
  fonepay: { icon: Smartphone, label: 'Fonepay', color: '#7c3aed', badgeCls: 'bg-violet-50 text-violet-600' },
  bank: { icon: Building2, label: 'Bank Transfer', color: '#0891b2', badgeCls: 'bg-cyan-50 text-cyan-600' }
};

export default function CashBanksPage() {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalIn, setTotalIn] = useState(0);
  const [totalOut, setTotalOut] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const [dashRes, paymentsInRes, paymentsOutRes] = await Promise.all([
        api.get('/api/reports/finance-dashboard').catch(() => ({ data: {} })),
        api.get('/api/payments', { params: { direction: 'in' } }).catch(() => ({ data: [] })),
        api.get('/api/payments', { params: { direction: 'out' } }).catch(() => ({ data: [] }))
      ]);

      const dash = dashRes.data || {};
      const inData = Array.isArray(paymentsInRes.data) ? paymentsInRes.data : (paymentsInRes.data?.data || []);
      const outData = Array.isArray(paymentsOutRes.data) ? paymentsOutRes.data : (paymentsOutRes.data?.data || []);

      const tIn = dash.kpis?.paymentIn ?? inData.reduce((s, r) => s + Number(r.amount || 0), 0);
      const tOut = dash.kpis?.paymentOut ?? outData.reduce((s, r) => s + Number(r.amount || 0), 0);
      setTotalIn(tIn);
      setTotalOut(tOut);

      const methodTotals = new Map();
      for (const row of inData) {
        const method = String(row.paymentMethod || 'cash').toLowerCase();
        methodTotals.set(method, (methodTotals.get(method) || 0) + Number(row.amount || 0));
      }
      for (const row of outData) {
        const method = String(row.paymentMethod || 'cash').toLowerCase();
        methodTotals.set(method, (methodTotals.get(method) || 0) - Number(row.amount || 0));
      }

      if (methodTotals.size) {
        setBalances(Array.from(methodTotals.entries()).map(([method, amount]) => ({ method, amount })));
      } else {
        const breakdown = Array.isArray(dash.paymentBreakdown) ? dash.paymentBreakdown : [];
        setBalances(
          breakdown.length
            ? breakdown.map((b) => ({
                method: String(b.method || 'cash').toLowerCase(),
                amount: Number(b.amount || 0)
              }))
            : Object.keys(METHOD_ICONS).map((method) => ({ method, amount: 0 }))
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const netBalance = totalIn - totalOut;
  const accountList = balances.length
    ? balances
    : Object.keys(METHOD_ICONS).map((m) => ({ method: m, amount: 0 }));

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Cash & Banks
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Live balances across Cash, Card, Fonepay, and Bank Transfer accounts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 self-end sm:self-center"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Total Payment In', val: `Rs ${totalIn.toLocaleString()}`, Icon: ArrowDownLeft, cls: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Payment Out', val: `Rs ${totalOut.toLocaleString()}`, Icon: ArrowUpRight, cls: 'bg-rose-50 text-rose-600' },
          {
            label: 'Net Balance',
            val: `Rs ${netBalance.toLocaleString()}`,
            Icon: Scale,
            cls: netBalance >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }
        ].map((k, i) => (
          <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.cls}`}>
              <k.Icon size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {loading ? '—' : k.val}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {accountList.map((b, i) => {
          const cfg = METHOD_ICONS[b.method?.toLowerCase()] || METHOD_ICONS.cash;
          const Icon = cfg.icon;
          return (
            <div
              key={i}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.badgeCls}`}>
                  <Icon size={20} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
                  Account
                </span>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500">{cfg.label}</div>
                <div className="text-xl font-extrabold mt-0.5" style={{ color: cfg.color }}>
                  Rs {Number(b.amount || 0).toLocaleString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Banner */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
        <ArrowRightLeft size={16} className="text-amber-600 shrink-0" />
        <span>
          Use <strong>Balance Transfer</strong> in Daybook to move funds between accounts. All transactions are recorded automatically.
        </span>
      </div>
    </div>
  );
}
