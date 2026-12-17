import React from 'react';
import {
  TrendingUp, ShoppingCart, DollarSign, Receipt,
  ArrowDownCircle, ArrowUpCircle
} from 'lucide-react';

const KPI_CONFIG = [
  { key: 'sales',      label: 'Sales',       icon: TrendingUp,      tone: 'sales' },
  { key: 'purchase',   label: 'Purchase',    icon: ShoppingCart,    tone: 'purchase' },
  { key: 'income',     label: 'Income',      icon: DollarSign,      tone: 'income' },
  { key: 'expenses',   label: 'Expenses',    icon: Receipt,         tone: 'expenses' },
  { key: 'paymentIn',  label: 'Payment In',  icon: ArrowDownCircle, tone: 'paymentIn' },
  { key: 'paymentOut', label: 'Payment Out', icon: ArrowUpCircle,   tone: 'paymentOut' },
];

function fmt(n) { return `Rs ${Number(n || 0).toLocaleString()}`; }

/**
 * Modern KPI Grid Component using Tailwind CSS with color-coded sections
 * Top row = Money coming in (blue, green, cyan)
 * Bottom row = Money going out (amber, rose, violet)
 */
const FinanceKpiGrid = ({ kpis, loading, tones = {} }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {KPI_CONFIG.map((cfg, index) => {
        const Icon = cfg.icon;
        const val = kpis?.[cfg.key] ?? 0;
        const toneClass = tones[cfg.tone] || 'bg-slate-50 border-slate-100 text-slate-600';
        const [bgClass, borderClass, textClass] = toneClass.split(' ');

        return (
          <div
            key={cfg.key}
            className={`${bgClass} border ${borderClass} rounded-xl p-4 flex items-center gap-3 transition-all duration-200 hover:shadow-md`}
          >
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg">
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                {cfg.label}
              </p>
              {loading ? (
                <div className="h-6 w-3/4 bg-slate-200 rounded animate-pulse" />
              ) : (
                <p className={`text-xl font-bold ${textClass} mt-1`}>
                  {fmt(val)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FinanceKpiGrid;