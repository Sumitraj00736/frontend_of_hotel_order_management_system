import React, { useState } from 'react';
import { Home, Wallet, ShoppingCart, Calendar, BellRing, Search, CircleCheckBig, ChevronDown } from 'lucide-react';
import OverviewDashboard from './overviewDashboard/OverviewDashboard.jsx';
import FinanceDashboard from './financeDashboard/FinanceDashboard.jsx';
import OrderDashboard from './orderDashboard/OrderDashboard.jsx';

const tabs = [
  { id: 'overview', label: 'Dashboard', icon: <Home size={16} /> },
  { id: 'finance', label: 'Finance', icon: <Wallet size={16} /> },
  { id: 'order', label: 'Order', icon: <ShoppingCart size={16} /> }
];

const AdminOverview = ({
  report,
  onNavigate,
  canNavigate,
  overview,
  orderDashboardData,
  overviewDashboardData,
  financeDashboardData,
  transactionHistory,
  transactionMeta,
  transactionFilters,
  onTransactionFilterChange,
  onTransactionPageChange,
  onTransactionLimitChange,
  onTransactionExport,
  dashboardOptions,
  onChangeDashboardOptions
}) => {
  const [tab, setTab] = useState('overview');

  return (
    <div className="flex flex-col h-screen bg-slate-50/60 overflow-hidden">
      {/* Dashboard Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-5 pt-4 pb-0">
        {/* Top Row: Tabs + Alert */}
        <div className="flex items-center justify-between mb-3">
          {/* Tab Navigation */}
          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {/* Alert Pill */}
          <div className="flex items-center gap-2 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded text-[11px] font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <BellRing size={12} />
            Order alerts active
          </div>
        </div>

        {/* Bottom Row: Filters + Tools */}
        <div className="flex items-center justify-between pb-3">
          {/* Filter Chips */}
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-50 transition-colors">
              <Calendar size={12} />
              Today
              <ChevronDown size={12} />
            </button>
            <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-50 transition-colors">
              Daybook: All
              <ChevronDown size={12} />
            </button>
            <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-50 transition-colors">
              <CircleCheckBig size={12} />
              Status: Confirmed
              <ChevronDown size={12} />
            </button>
          </div>

          {/* Right Tools */}
          <div className="flex items-center gap-2.5">
            {/* Dashboard Toggle Options */}
            {dashboardOptions && onChangeDashboardOptions && (
              <div className="flex items-center gap-1.5">
                {[
                  { key: 'includeAnalytics', label: 'Analytics' },
                  { key: 'includeStock', label: 'Inventory' },
                  { key: 'includeHistory', label: 'History' }
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200 rounded cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      className="accent-orange-600 w-3 h-3"
                      checked={dashboardOptions[opt.key]}
                      onChange={(e) =>
                        onChangeDashboardOptions({ ...dashboardOptions, [opt.key]: e.target.checked })
                      }
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            )}

            {/* Search */}
            <label className="flex items-center gap-2 px-2.5 py-1 border border-slate-300 rounded bg-white text-slate-400 focus-within:border-slate-500 transition-colors">
              <Search size={13} />
              <input
                type="search"
                placeholder="Search..."
                aria-label="Search dashboard"
                className="text-xs font-medium bg-transparent outline-none text-slate-700 placeholder-slate-400 w-32"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {tab === 'overview' && (
          <OverviewDashboard
            report={report}
            onNavigate={onNavigate}
            canNavigate={canNavigate}
            data={overviewDashboardData}
            transactions={transactionHistory}
            transactionMeta={transactionMeta}
            transactionFilters={transactionFilters}
            onTransactionFilterChange={onTransactionFilterChange}
            onTransactionPageChange={onTransactionPageChange}
            onTransactionLimitChange={onTransactionLimitChange}
            onTransactionExport={onTransactionExport}
          />
        )}

        {tab === 'finance' && (
          <FinanceDashboard
            report={report}
            data={financeDashboardData}
            transactions={transactionHistory}
            transactionMeta={transactionMeta}
            transactionFilters={transactionFilters}
            onTransactionFilterChange={onTransactionFilterChange}
            onTransactionPageChange={onTransactionPageChange}
            onTransactionLimitChange={onTransactionLimitChange}
            onTransactionExport={onTransactionExport}
          />
        )}

        {tab === 'order' && (
          <OrderDashboard overview={overview} data={orderDashboardData} />
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
