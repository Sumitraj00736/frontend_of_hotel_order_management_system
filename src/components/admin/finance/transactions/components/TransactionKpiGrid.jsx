import React from 'react';
import {
  TrendingUp, ShoppingCart, DollarSign,
  ArrowDownCircle, ArrowUpCircle, Wallet
} from 'lucide-react';
import { formatMoney } from '../../shared/formatMoney.js';

const KPI_CONFIG = [
  { key: 'sales',      label: 'Sales',       icon: TrendingUp,      tone: 'sales' },
  { key: 'purchase',   label: 'Purchase',    icon: ShoppingCart,    tone: 'purchase' },
  { key: 'income',     label: 'Income',      icon: DollarSign,      tone: 'income' },
  { key: 'expenses',   label: 'Expenses',    icon: ArrowDownCircle, tone: 'expenses' },
  { key: 'paymentIn',  label: 'Payment In',  icon: ArrowUpCircle,   tone: 'paymentIn' },
  { key: 'paymentOut', label: 'Payment Out', icon: Wallet,          tone: 'paymentOut' },
];

// Color tones mapping
const TONE_COLORS = {
  sales: 'bg-blue-50 border-blue-100 text-blue-600',
  income: 'bg-emerald-50 border-emerald-100 text-emerald-600',
  paymentIn: 'bg-cyan-50 border-cyan-100 text-cyan-600',
  purchase: 'bg-amber-50 border-amber-100 text-amber-600',
  expenses: 'bg-rose-50 border-rose-100 text-rose-600',
  paymentOut: 'bg-violet-50 border-violet-100 text-violet-600',
};

const TransactionKpiGrid = ({ kpis, loading, visibleCards }) => {
  if (!kpis) return null;

  const cardsToShow = visibleCards
    ? KPI_CONFIG.filter((item) => visibleCards.includes(item.key))
    : KPI_CONFIG;

  if (!cardsToShow.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-5">
      {cardsToShow.map((item) => {
        const Icon = item.icon;
        const val = kpis[item.key] ?? 0;
        const toneClass = TONE_COLORS[item.tone] || 'bg-slate-50 border-slate-200 text-slate-600';
        const [bgClass, borderClass, textClass] = toneClass.split(' ');

        return (
          <div
            key={item.key}
            className={`${bgClass} ${borderClass} border rounded-md p-4 flex items-center gap-3`}
          >
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg">
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                {item.label}
              </p>
              {loading ? (
                <div className="h-6 w-3/4 bg-slate-200 rounded animate-pulse" />
              ) : (
                <p className={`text-xl font-bold ${textClass} mt-1`}>
                  {formatMoney(val)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TransactionKpiGrid;