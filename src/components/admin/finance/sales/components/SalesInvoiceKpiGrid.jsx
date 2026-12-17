import React from 'react';
import { ShoppingBag, TrendingUp, CreditCard, Layers } from 'lucide-react';
import { formatMoney } from '../../shared/formatMoney.js';

const SalesInvoiceKpiGrid = ({ summary }) => {
  if (!summary) return null;

  const items = [
    {
      label: 'Total Orders',
      value: summary.totalOrders ?? 0,
      icon: ShoppingBag,
      cls: 'bg-violet-50 text-violet-600'
    },
    {
      label: 'Total Sales',
      value: formatMoney(summary.totalSales),
      icon: TrendingUp,
      cls: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Top Payment',
      value: summary.leadingPaymentMode || '—',
      icon: CreditCard,
      cls: 'bg-amber-50 text-amber-600'
    },
    {
      label: 'Top Order Type',
      value: summary.mostUsedOrderType || '—',
      icon: Layers,
      cls: 'bg-sky-50 text-sky-600'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
      {items.map((item, idx) => {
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
              <div className="text-base sm:text-lg font-extrabold text-slate-900 truncate capitalize">
                {item.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SalesInvoiceKpiGrid;
