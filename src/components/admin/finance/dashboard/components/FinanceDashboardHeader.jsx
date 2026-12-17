import React from 'react';
import { RefreshCw } from 'lucide-react';

const RANGES = [
  { key: 'today', label: 'Today', sub: "today's data" },
  { key: 'week', label: '7 days', sub: 'the last 7 days' },
  { key: 'month', label: '30 days', sub: 'the last 30 days' },
];

/**
 * Fixed finance dashboard header component using Tailwind CSS
 */
const FinanceDashboardHeader = ({ range, setRange, loading, onRefresh }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Title Section */}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Finance Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Real-time financial performance and analytics
            </p>
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-3">
            {/* Date Range Tabs */}
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  aria-pressed={range === r.key}
                  onClick={() => setRange(r.key)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    range === r.key
                      ? 'bg-orange-50 text-orange-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label={loading ? 'Refreshing' : 'Refresh data'}
              className={`inline-flex items-center justify-center rounded-lg w-10 h-10 text-slate-600 hover:text-orange-600 hover:bg-slate-100 transition-colors disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2`}
            >
              <RefreshCw
                size={20}
                className={loading ? 'animate-spin' : ''}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default FinanceDashboardHeader;