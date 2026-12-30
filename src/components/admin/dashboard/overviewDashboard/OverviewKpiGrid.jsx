import React from 'react';
import { DollarSign, ArrowDownUp, TrendingUp, TrendingDown, ArrowDownRight, ArrowUpRight } from 'lucide-react';

const toneMap = {
  orange: 'bg-orange-50 border-orange-200 text-orange-600',
  sand:   'bg-amber-50 border-amber-200 text-amber-600',
  mint:   'bg-emerald-50 border-emerald-200 text-emerald-600',
  cream:  'bg-rose-50 border-rose-200 text-rose-600',
};

const OverviewKpiGrid = ({ report, onNavigate, canNavigate }) => {
  const formatCurrency = (value) => `Rs ${Number(value || 0).toLocaleString()}`;
  const items = [
    { title: 'Sales', value: report?.totalSales || 0, tone: 'orange', icon: <DollarSign size={16} />, noteIcon: <ArrowUpRight size={13} />, action: 'View Breakdowns', section: 'finance:sales' },
    { title: 'Purchase', value: report?.purchase || 0, tone: 'sand', icon: <ArrowDownUp size={16} />, noteIcon: <ArrowDownRight size={13} />, action: 'View Purchases', section: 'finance:purchase' },
    { title: 'Income', value: report?.income || 0, tone: 'mint', icon: <TrendingUp size={16} />, noteIcon: <ArrowUpRight size={13} />, section: 'finance:income' },
    { title: 'Expenses', value: report?.expenses || 0, tone: 'cream', icon: <TrendingDown size={16} />, noteIcon: <ArrowDownRight size={13} />, section: 'finance:expenses' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {items.map((item) => (
        <button
          type="button"
          key={item.title}
          disabled={!onNavigate || (canNavigate && !canNavigate(item.section))}
          onClick={() => onNavigate?.(item.section)}
          className="text-left bg-white border border-slate-200 rounded-md p-4 flex flex-col gap-2.5 hover:border-slate-300 transition-colors disabled:cursor-not-allowed"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span className={`p-1.5 rounded border ${toneMap[item.tone]}`}>{item.icon}</span>
              {item.title}
            </div>
            {item.action && (
              <span className="text-[10px] font-semibold text-slate-500 border border-slate-200 bg-slate-50 px-2 py-0.5 rounded">
                {item.action}
              </span>
            )}
          </div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{formatCurrency(item.value)}</div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
            {item.noteIcon}
            No change
          </div>
        </button>
      ))}
    </div>
  );
};

export default OverviewKpiGrid;
