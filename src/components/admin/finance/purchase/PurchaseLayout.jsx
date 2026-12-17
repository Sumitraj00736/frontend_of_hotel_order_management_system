import React, { useState } from 'react';
import { Plus, ShoppingBag, RotateCw, RefreshCw, Calendar } from 'lucide-react';
import PurchaseBillsTab from './PurchaseBillsTab.jsx';
import PurchaseReturnsTab from './PurchaseReturnsTab.jsx';
import PurchaseBillFormModal from './PurchaseBillFormModal.jsx';
import PurchaseReturnFormModal from './PurchaseReturnFormModal.jsx';

const TABS = [
  { id: 'bills', label: 'Purchase Bills', icon: ShoppingBag },
  { id: 'returns', label: 'Purchase Returns', icon: RotateCw }
];

export default function PurchaseLayout({ activeTab, onTabChange }) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const [showAddBill, setShowAddBill] = useState(false);
  const [showAddReturn, setShowAddReturn] = useState(false);

  const currentTab = activeTab || 'bills';
  const handleRefresh = () => setRefreshKey((prev) => prev + 1);

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <ShoppingBag size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Purchase Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Record supplier purchase bills, stock receipts, and purchase return debit notes.
            </p>
          </div>
        </div>

        {/* Date Range + Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 h-9">
            <Calendar size={13} className="text-slate-400 shrink-0" />
            <input
              type="date"
              aria-label="From date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span className="text-slate-300 text-xs">→</span>
            <input
              type="date"
              aria-label="To date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                }}
                className="text-[11px] font-bold text-orange-600 hover:underline ml-1"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {currentTab === 'bills' && (
            <button
              type="button"
              onClick={() => setShowAddBill(true)}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm transition-all"
            >
              <Plus size={14} />
              <span>Add Purchase Bill</span>
            </button>
          )}
          {currentTab === 'returns' && (
            <button
              type="button"
              onClick={() => setShowAddReturn(true)}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white text-xs font-bold shadow-sm transition-all"
            >
              <Plus size={14} />
              <span>Add Purchase Return</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Bar */}
      <div className="inline-flex self-start items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                isActive
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div>
        {currentTab === 'bills' && (
          <PurchaseBillsTab
            dateFrom={dateFrom}
            dateTo={dateTo}
            refreshKey={refreshKey}
            setLoading={setLoading}
            onAddBill={() => setShowAddBill(true)}
          />
        )}
        {currentTab === 'returns' && (
          <PurchaseReturnsTab
            dateFrom={dateFrom}
            dateTo={dateTo}
            refreshKey={refreshKey}
            setLoading={setLoading}
            onAddReturn={() => setShowAddReturn(true)}
          />
        )}
      </div>

      <PurchaseBillFormModal open={showAddBill} onClose={() => setShowAddBill(false)} onSaved={handleRefresh} />
      <PurchaseReturnFormModal open={showAddReturn} onClose={() => setShowAddReturn(false)} onSaved={handleRefresh} />
    </div>
  );
}
