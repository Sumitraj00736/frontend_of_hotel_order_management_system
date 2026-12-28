import React from 'react';
import { Clock, ChefHat, History, Ban, BarChart3 } from 'lucide-react';

const TABS = [
  { id: 'active', label: 'Recent Orders', icon: Clock, isActive: (f) => f === 'active' },
  { id: 'kot', label: 'KOT Tab', icon: ChefHat, isActive: (f) => f === 'kot' },
  { id: 'all', label: 'Order History', icon: History, isActive: (f) => ['paid', 'all'].includes(f) },
  { id: 'voided', label: 'Voided Orders', icon: Ban, isActive: (f) => ['voided', 'cancelled'].includes(f) },
  { id: 'analytics', label: 'Order Analytics', icon: BarChart3, isActive: (f) => f === 'analytics' }
];

const OrdersFilterTabs = ({ filter, onChange }) => {
  return (
    <div className="inline-flex items-center gap-1.5 p-1 bg-slate-100/90 border border-slate-200/70 rounded-xl overflow-x-auto max-w-full scrollbar-none">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.isActive(filter);
        return (
          <button
            key={tab.id}
            type="button"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all duration-150 flex-shrink-0 ${
              active
                ? 'bg-white text-orange-600 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
            }`}
            onClick={() => onChange(tab.id)}
          >
            <Icon size={14} className={active ? 'text-orange-500' : 'text-slate-400'} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default OrdersFilterTabs;
