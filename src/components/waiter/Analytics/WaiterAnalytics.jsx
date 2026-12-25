import React from 'react';
import { TrendingUp, ShoppingBag, DollarSign, Award, Target, Activity } from 'lucide-react';
import WaiterPromotionTimeline from '../PromotionTimeline/WaiterPromotionTimeline';

const RANK_TIERS = [
  { name: 'Rookie', min: 0, next: 6, nextName: 'Active' },
  { name: 'Active', min: 6, next: 21, nextName: 'Expert' },
  { name: 'Expert', min: 21, next: 51, nextName: 'Elite' },
  { name: 'Elite', min: 51, next: null, nextName: null }
];

const WaiterAnalytics = ({ analytics, promotions = [] }) => {
  const totalOrders = Number(analytics?.summary?.totalOrders || 0);
  const totalSales = Number(analytics?.summary?.totalSales || 0);
  const averageValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  const rankInfo =
    totalOrders > 50
      ? RANK_TIERS[3]
      : totalOrders > 20
        ? RANK_TIERS[2]
        : totalOrders > 5
          ? RANK_TIERS[1]
          : RANK_TIERS[0];

  const progressPct = rankInfo.next
    ? Math.min(100, Math.round(((totalOrders - rankInfo.min) / (rankInfo.next - rankInfo.min)) * 100))
    : 100;
  const remainingOrders = rankInfo.next ? Math.max(0, rankInfo.next - totalOrders) : 0;

  const kpis = [
    {
      label: 'Total Sales',
      value: `NPR ${totalSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      hint: 'Cumulative revenue',
      icon: DollarSign,
      iconBg: 'bg-slate-100 text-slate-700'
    },
    {
      label: 'Tables Served',
      value: totalOrders.toLocaleString(),
      hint: 'Completed orders',
      icon: ShoppingBag,
      iconBg: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Avg. Order',
      value: `NPR ${averageValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      hint: 'Per order ticket',
      icon: TrendingUp,
      iconBg: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Current Rank',
      value: rankInfo.name,
      hint: rankInfo.next ? `Next: ${rankInfo.nextName}` : 'Top tier achieved',
      icon: Award,
      iconBg: 'bg-amber-50 text-amber-600'
    }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Clean Neutral Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center shrink-0">
            <Activity size={20} />
          </div>
          <div className="min-w-0">
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Performance Analytics
            </h4>
            <p className="text-xs font-medium text-slate-500 m-0 mt-0.5">
              Track your served orders, sales totals, and career milestones.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Live Summary
        </span>
      </header>

      {/* Light KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl p-4 sm:p-5 bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconBg}`}>
                  <Icon size={17} />
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight truncate tabular-nums">
                  {kpi.value}
                </div>
                <div className="text-[11px] font-medium text-slate-400 mt-0.5">
                  {kpi.hint}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rank Progress + Career Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <Target size={17} />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900 m-0">Rank Milestone</h5>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                  {rankInfo.next
                    ? `${remainingOrders} more orders to reach ${rankInfo.nextName}`
                    : 'Top rank achieved!'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold tabular-nums">
              {progressPct}%
            </span>
          </div>

          <div className="p-5 space-y-4">
            <div className="w-full h-2.5 rounded-full bg-orange-50 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-300 transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {RANK_TIERS.map((tier) => {
                const reached = totalOrders >= tier.min;
                const isCurrent = tier.name === rankInfo.name;
                return (
                  <div
                    key={tier.name}
                    className={`text-center py-2.5 px-1.5 rounded-xl border text-[11px] font-bold transition ${
                      isCurrent
                        ? 'bg-orange-50 border-orange-300 text-orange-700'
                        : reached
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-50 border-slate-100 text-slate-400'
                    }`}
                  >
                    <div>{tier.name}</div>
                    <div className="text-[10px] font-semibold opacity-75">{tier.min}+</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
          <WaiterPromotionTimeline promotions={promotions} />
        </section>
      </div>
    </div>
  );
};

export default WaiterAnalytics;
