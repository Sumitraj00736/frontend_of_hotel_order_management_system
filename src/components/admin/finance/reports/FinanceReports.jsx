import React, { useEffect, useState } from 'react';
import api from '../../../../api/client.js';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, TrendingUp, TrendingDown, ShoppingCart, Wallet, Receipt, BarChart3 } from 'lucide-react';

const fmt = (n) => `Rs ${Number(n || 0).toLocaleString()}`;

export default function FinanceReports() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;

      const [summaryRes, dashRes] = await Promise.all([
        api.get('/api/reports/summary', { params }),
        api.get('/api/reports/finance-dashboard', { params }).catch(() => ({ data: {} }))
      ]);

      const s = summaryRes.data || {};
      const d = dashRes.data || {};

      setSummary({
        revenue: s.totalSales ?? d.kpis?.sales ?? 0,
        expenses: s.expenses ?? d.kpis?.expenses ?? 0,
        purchases: s.purchase ?? d.kpis?.purchase ?? 0,
        income: s.income ?? d.kpis?.income ?? 0,
        profit:
          (s.totalSales ?? d.kpis?.sales ?? 0) -
          (s.expenses ?? d.kpis?.expenses ?? 0) -
          (s.purchase ?? d.kpis?.purchase ?? 0) +
          (s.income ?? d.kpis?.income ?? 0),
        orders: s.totalOrders ?? 0,
        avgOrder: s.totalOrders ? (s.totalSales ?? 0) / s.totalOrders : 0
      });

      const series = Array.isArray(d.salesSeries) ? d.salesSeries : [];
      setChartData(
        series.map((row) => ({
          label: row.label || row.month || row.day || '—',
          revenue: Number(row.sales || 0),
          expenses: Number(row.expenses || 0)
        }))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const isProfit = (summary?.profit ?? 0) >= 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <BarChart3 size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Finance Reports
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Profit & Loss summary, revenue comparisons, and period analytics.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 h-9">
            <Calendar size={13} className="text-slate-400 shrink-0" />
            <input
              type="date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span className="text-slate-300 text-xs">→</span>
            <input
              type="date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="px-4 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Apply'}
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Total Revenue', val: fmt(summary?.revenue), Icon: TrendingUp, cls: 'bg-violet-50 text-violet-600' },
          { label: 'Total Expenses', val: fmt(summary?.expenses), Icon: TrendingDown, cls: 'bg-rose-50 text-rose-600' },
          { label: 'Purchases', val: fmt(summary?.purchases), Icon: ShoppingCart, cls: 'bg-orange-50 text-orange-600' },
          { label: 'Other Income', val: fmt(summary?.income), Icon: Wallet, cls: 'bg-emerald-50 text-emerald-600' },
          {
            label: 'Net Profit',
            val: fmt(summary?.profit),
            Icon: BarChart3,
            cls: isProfit ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600',
            valCls: isProfit ? 'text-emerald-600' : 'text-rose-600'
          },
          { label: 'Total Orders', val: summary?.orders ?? '—', Icon: Receipt, cls: 'bg-cyan-50 text-cyan-600' }
        ].map((k, i) => (
          <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.cls}`}>
              <k.Icon size={18} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
              <div className={`text-base sm:text-lg font-extrabold truncate ${k.valCls || 'text-slate-900'}`}>
                {loading ? '—' : k.val}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + P&L Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Revenue vs Expenses Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-extrabold text-slate-900 m-0">Revenue vs Expenses</h2>
            <p className="text-xs text-slate-500 m-0">Comparison for selected period</p>
          </div>
          {chartData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs font-semibold text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No chart data for selected period
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `Rs ${v}`}
                />
                <Tooltip
                  contentStyle={{ border: 'none', borderRadius: 10, boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }}
                  formatter={(v, n) => [`Rs ${v}`, n]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Profit / Loss Statement */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
            <h2 className="text-sm font-extrabold text-slate-900 m-0">Profit / Loss Statement</h2>
            <p className="text-xs text-slate-500 m-0">Net operating summary</p>
          </div>
          <div className="p-5 divide-y divide-slate-100">
            {[
              { label: 'Total Revenue (Sales)', val: summary?.revenue, cls: 'text-emerald-600' },
              { label: '(-) Total Expenses', val: -(summary?.expenses || 0), cls: 'text-rose-600' },
              { label: '(-) Total Purchases', val: -(summary?.purchases || 0), cls: 'text-rose-600' },
              { label: '(+) Other Income', val: summary?.income, cls: 'text-emerald-600' }
            ].map((row, i) => (
              <div key={i} className="py-3 flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-slate-600">{row.label}</span>
                <span className={`font-bold ${row.cls}`}>{loading ? '—' : fmt(row.val)}</span>
              </div>
            ))}
            <div className="pt-4 mt-1 flex items-center justify-between border-t-2 border-slate-200">
              <span className="font-extrabold text-slate-900 text-sm sm:text-base">Net Profit / Loss</span>
              <span className={`font-extrabold text-base sm:text-lg ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
                {loading ? '—' : fmt(summary?.profit)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
