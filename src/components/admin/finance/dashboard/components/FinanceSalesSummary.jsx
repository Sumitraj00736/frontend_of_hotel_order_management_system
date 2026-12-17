import React from 'react';

function fmt(n) { return `Rs ${Number(n || 0).toLocaleString()}`; }

/**
 * Sales Collection Summary Component
 */
const FinanceSalesSummary = ({ totalSales, loading }) => {
  const collectionRate = 100; // Would be calculated from actual paid/unpaid data
  const outstanding = 0;

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Sales Collection</h3>
        <p className="text-sm text-slate-500">Settlement breakdown</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center mb-4">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total Volume</div>
        {loading ? (
          <div className="h-8 w-2/3 bg-slate-200 rounded animate-pulse" />
        ) : (
          <div className="text-3xl font-bold text-slate-900">
            {fmt(totalSales)}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            <span className="text-sm text-slate-600">Paid Invoices</span>
          </div>
          {loading ? (
            <div className="h-5 w-20 bg-slate-200 rounded" />
          ) : (
            <span className="text-sm font-semibold text-slate-900">{fmt(totalSales)}</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-slate-300 rounded-full" />
            <span className="text-sm text-slate-600">Outstanding</span>
          </div>
          {loading ? (
            <div className="h-5 w-20 bg-slate-200 rounded" />
          ) : (
            <span className="text-sm font-semibold text-slate-900">{fmt(outstanding)}</span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
          <span>Collection Progress</span>
          <span>{collectionRate}%</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${collectionRate}%`, background: '#16a34a' }}
          />
        </div>
      </div>
    </div>
  );
};

export default FinanceSalesSummary;