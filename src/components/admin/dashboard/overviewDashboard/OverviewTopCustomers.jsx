import React from 'react';
import { UserRound, Download } from 'lucide-react';

const dotColors = ['bg-orange-400', 'bg-amber-400', 'bg-emerald-400', 'bg-blue-400'];

const OverviewTopCustomers = ({ items = [] }) => {
  const topFour = items.slice(0, 4);
  const topTotal = items[0]?.total || 0;

  return (
    <div className="bg-white rounded-md border border-slate-200 p-4 flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <span className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-600">
              <UserRound size={14} />
            </span>
            Top Customers
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-1 mb-0">Customers by spend</p>
        </div>
        <button className="text-xs font-semibold text-orange-600 hover:underline">View All</button>
      </div>

      {items.length === 0 ? (
        <div className="flex items-center justify-center bg-slate-50 rounded border border-slate-200 py-10 text-xs font-medium text-slate-400">
          No customer orders yet.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Donut + Legend */}
          <div className="flex items-center gap-6">
            {/* SVG Donut */}
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                {topFour.map((row, idx) => {
                  const pct = 100 / topFour.length;
                  const colors = ['#fb923c', '#fbbf24', '#34d399', '#60a5fa'];
                  const offset = idx * pct;
                  return (
                    <circle
                      key={row._id || idx}
                      cx="18" cy="18" r="15.9"
                      fill="none"
                      stroke={colors[idx]}
                      strokeWidth="3"
                      strokeDasharray={`${pct} ${100 - pct}`}
                      strokeDashoffset={`${-offset}`}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-400">Top</span>
                <span className="text-lg font-bold text-slate-900">{items.length}</span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-col gap-2 flex-1">
              {topFour.map((row, idx) => (
                <div key={row._id || row.name || idx} className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${dotColors[idx]}`} />
                  <span className="text-xs font-medium text-slate-700 truncate">
                    {row._id || row.name || 'Customer'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Highlight Top Customer */}
          <div className="bg-slate-50 rounded border border-slate-200 p-3.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Top Customer</p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-slate-800">{items[0]?._id || items[0]?.name || 'Customer'}</span>
              <span className="text-sm font-bold text-orange-600 tabular-nums">Rs {Number(topTotal || 0).toLocaleString()}</span>
            </div>
            <button className="flex items-center gap-2 w-full justify-center py-1.5 text-xs font-semibold border border-slate-300 rounded bg-white text-slate-700 hover:bg-slate-100 transition-colors">
              <Download size={13} />
              Export Customer Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverviewTopCustomers;
