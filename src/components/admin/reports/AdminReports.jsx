import React, { useMemo, useState } from 'react';
import { BarChart3, Building2, Layers, ChefHat, Boxes } from 'lucide-react';
import CompanyReportTab from './CompanyReportTab.jsx';
import PerformanceReportTab from './PerformanceReportTab.jsx';
import StockReportTab from './StockReportTab.jsx';

const TAB_OPTIONS = [
  { value: 'company', label: 'Company', Icon: Building2 },
  { value: 'waiter', label: 'Waiter', Icon: Layers },
  { value: 'kitchen', label: 'Kitchen', Icon: ChefHat },
  { value: 'stock', label: 'Stock', Icon: Boxes }
];

const AdminReports = ({
  analytics,
  salesSummary,
  onLoadPromotions,
  promotionUser,
  promotionList,
  view = 'company',
  onChangeView,
  stock,
  purchases = [],
  expenses = [],
  financeFilters = {},
  onChangeFinanceFilters,
  onCreatePurchase,
  onCreateExpense
}) => {
  const [selectedWaiterId, setSelectedWaiterId] = useState('');
  const [selectedKitchenId, setSelectedKitchenId] = useState('');
  const [trendRange, setTrendRange] = useState('month6');

  const currentView = view || 'company';
  const handleViewChange = onChangeView || (() => {});

  const waiterRanks = analytics?.waiterRanking || [];
  const kitchenRanks = analytics?.kitchenRanking || [];
  const waiterList = analytics?.waiterList || [];
  const kitchenList = analytics?.kitchenList || [];

  const waiterPie = waiterRanks.map((w) => ({ name: w.name || 'Unknown', value: w.sales }));
  const kitchenPie = kitchenRanks.map((k) => ({ name: k.name || 'Unknown', value: k.sales }));

  const waiterBars = waiterRanks.map((w) => ({
    name: w.name || 'Unknown',
    sales: w.sales,
    orders: w.orders,
    tables: w.tablesBooked
  }));
  const kitchenBars = kitchenRanks.map((k) => ({
    name: k.name || 'Unknown',
    sales: k.sales,
    orders: k.orders,
    tables: k.tablesBooked
  }));

  const waiterLine = useMemo(() => {
    if (!selectedWaiterId) return [];
    if (trendRange === 'week') return analytics?.waiterDaily?.[selectedWaiterId] || [];
    if (trendRange === 'month1') return (analytics?.waiterMonthly?.[selectedWaiterId] || []).slice(-1);
    if (trendRange === 'month3') return (analytics?.waiterMonthly?.[selectedWaiterId] || []).slice(-3);
    return analytics?.waiterMonthly?.[selectedWaiterId] || [];
  }, [analytics, selectedWaiterId, trendRange]);

  const kitchenLine = useMemo(() => {
    if (!selectedKitchenId) return [];
    if (trendRange === 'week') return analytics?.kitchenDaily?.[selectedKitchenId] || [];
    if (trendRange === 'month1') return (analytics?.kitchenMonthly?.[selectedKitchenId] || []).slice(-1);
    if (trendRange === 'month3') return (analytics?.kitchenMonthly?.[selectedKitchenId] || []).slice(-3);
    return analytics?.kitchenMonthly?.[selectedKitchenId] || [];
  }, [analytics, selectedKitchenId, trendRange]);

  const waiterOptions = useMemo(
    () => waiterList.map((w) => ({ id: w._id, name: w.name || 'Unknown' })),
    [waiterList]
  );
  const kitchenOptions = useMemo(
    () => kitchenList.map((k) => ({ id: k._id, name: k.name || 'Unknown' })),
    [kitchenList]
  );

  const financeSeries = useMemo(() => {
    const toKey = (d) => new Date(d).toISOString().slice(0, 10);
    const start = financeFilters?.dateFrom
      ? new Date(financeFilters.dateFrom)
      : new Date(Date.now() - 6 * 86400000);
    const end = financeFilters?.dateTo ? new Date(financeFilters.dateTo) : new Date();
    const days = [];
    const cursor = new Date(start);
    while (cursor <= end) {
      days.push(toKey(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    const purchaseMap = new Map();
    purchases.forEach((p) => {
      const key = toKey(p.paidAt || p.createdAt || new Date());
      purchaseMap.set(key, (purchaseMap.get(key) || 0) + (p.amount || 0));
    });
    const expenseMap = new Map();
    expenses.forEach((e) => {
      const key = toKey(e.paidAt || e.createdAt || new Date());
      expenseMap.set(key, (expenseMap.get(key) || 0) + (e.amount || 0));
    });
    return days.map((d) => ({
      day: d,
      purchase: purchaseMap.get(d) || 0,
      expense: expenseMap.get(d) || 0
    }));
  }, [purchases, expenses, financeFilters]);

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header + Tabs */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <BarChart3 size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Reports & Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Company sales, waiter & kitchen rankings, and stock consumption insights.
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start md:self-center">
          {TAB_OPTIONS.map(({ value, label, Icon }) => {
            const active = currentView === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleViewChange(value)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  active
                    ? 'bg-white text-orange-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {currentView === 'company' && (
        <CompanyReportTab
          analytics={analytics}
          salesSummary={salesSummary}
          topWaiter={waiterRanks[0]}
          topKitchen={kitchenRanks[0]}
          frequentItems={analytics?.frequentItems || []}
          financeSeries={financeSeries}
          purchases={purchases}
          expenses={expenses}
          financeFilters={financeFilters}
          onChangeFinanceFilters={onChangeFinanceFilters}
          onCreatePurchase={onCreatePurchase}
          onCreateExpense={onCreateExpense}
        />
      )}

      {currentView === 'waiter' && (
        <PerformanceReportTab
          roleType="waiter"
          performance={analytics?.waiterPerformance || {}}
          pieData={waiterPie}
          barData={waiterBars}
          lineData={waiterLine}
          options={waiterOptions}
          selectedId={selectedWaiterId}
          onSelectId={(id) => {
            setSelectedWaiterId(id);
            if (id) onLoadPromotions?.(id);
          }}
          trendRange={trendRange}
          onChangeTrendRange={setTrendRange}
          promotionUser={promotionUser}
          promotionList={promotionList}
        />
      )}

      {currentView === 'kitchen' && (
        <PerformanceReportTab
          roleType="kitchen"
          performance={analytics?.kitchenPerformance || {}}
          pieData={kitchenPie}
          barData={kitchenBars}
          lineData={kitchenLine}
          options={kitchenOptions}
          selectedId={selectedKitchenId}
          onSelectId={setSelectedKitchenId}
          trendRange={trendRange}
          onChangeTrendRange={setTrendRange}
        />
      )}

      {currentView === 'stock' && <StockReportTab stockData={stock || {}} />}
    </div>
  );
};

export default AdminReports;
