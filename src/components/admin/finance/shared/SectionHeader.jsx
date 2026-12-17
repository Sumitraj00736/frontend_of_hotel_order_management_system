import React from 'react';
import { RefreshCw, Calendar } from 'lucide-react';

export default function SectionHeader({
  title,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onRefresh,
  loading,
  children
}) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex items-center gap-3">
              {children}

              {/* Date Filter */}
              <div className="hidden lg:flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-300 shadow-sm">
                <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-100">
                  <span className="text-xs font-medium text-slate-500 uppercase">From</span>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => onDateFromChange(e.target.value)}
                    className="bg-transparent border-none text-sm font-medium text-slate-900 focus:outline-none"
                  />
                </div>

                <span className="text-slate-400">|</span>

                <div className="flex items-center gap-2 px-2 py-1 rounded bg-slate-100">
                  <span className="text-xs font-medium text-slate-500 uppercase">To</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => onDateToChange(e.target.value)}
                    className="bg-transparent border-none text-sm font-medium text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Refresh Button */}
              <button
                onClick={onRefresh}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}