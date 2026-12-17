import React from 'react';
import { TrendingUp, ShoppingBag, DollarSign, Award, Sparkles, Target } from 'lucide-react';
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

  return (
    <div className="w-full max-w-6xl mx-auto px-1 sm:px-2 lg:px-4 py-1 sm:py-3 flex flex-col gap-4 sm:gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-white border border-slate-200/80 rounded-2xl p-4 sm:px-5 shadow-sm">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
            Waiter Performance
          </span>
          <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
            My Performance Stats
          </h4>
          <p className="text-xs text-slate-500 m-0 mt-0.5">
            Track your served orders, total sales, and career milestones.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-bold shrink-0">
          <Sparkles size={13} />
          <span>Real-time Updates</span>
        </div>
      </div>

      {/* KPI Grid: 2 cols on mobile & tablet, 4 cols on laptop/desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Sales */}
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white/90">
              Total Sales
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <DollarSign size={17} />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-extrabold tracking-tight truncate">
            NPR {totalSales.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>

        {/* Tables Served */}
        <div className="rounded-2xl p-4 sm:p-5 bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
              Tables Served
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <ShoppingBag size={17} />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-slate-900">
            {totalOrders}
          </div>
        </div>

        {/* Avg Order */}
        <div className="rounded-2xl p-4 sm:p-5 bg-white border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
              Avg. Order
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp size={17} />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-slate-900 truncate">
            NPR {averageValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>

        {/* Current Rank */}
        <div className="rounded-2xl p-4 sm:p-5 bg-white border border-slate-200/80 border-l-4 border-l-orange-500 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
              Current Rank
            </span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Award size={17} />
            </div>
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-orange-600">
            {rankInfo.name}
          </div>
        </div>
      </div>

      {/* Rank Progress + Career Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Rank Milestone Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Target size={18} />
              </div>
              <div>
                <h5 className="text-sm font-extrabold text-slate-900 m-0">Rank Milestone</h5>
                <p className="text-xs text-slate-500 m-0">
                  {rankInfo.next
                    ? `${remainingOrders} more orders to reach ${rankInfo.nextName}`
                    : 'Top rank achieved!'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-extrabold">
              {progressPct}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>

          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {RANK_TIERS.map((tier) => {
              const reached = totalOrders >= tier.min;
              return (
                <div
                  key={tier.name}
                  className={`text-center py-2 px-1 rounded-xl border text-[11px] font-bold ${
                    reached
                      ? 'bg-orange-50 border-orange-200 text-orange-700'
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

        {/* Timeline Section */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
          <WaiterPromotionTimeline promotions={promotions} />
        </div>
      </div>
    </div>
  );
};

export default WaiterAnalytics;
