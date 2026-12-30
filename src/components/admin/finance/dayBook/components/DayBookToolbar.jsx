import React from 'react';
import { Calendar, FileText, History, Lock } from 'lucide-react';

const formatRangeDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
};

const DayBookToolbar = ({ dayValue, rangeFrom, rangeTo, onDayChange, onSalesSummary, onCloseDay, onHistory, loading }) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* From / To Range & Date Picker */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
        <span className="font-medium text-slate-500">From:</span>
        <span className="font-semibold text-slate-800">{formatRangeDate(rangeFrom)}</span>
        <span className="font-medium text-slate-500 ml-1">To:</span>
        <div
          className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-slate-700 bg-white border border-slate-300 rounded"
          title={rangeTo ? `Ends: ${formatRangeDate(rangeTo)}` : undefined}
        >
          <input
            type="date"
            value={dayValue}
            onChange={(e) => onDayChange(e.target.value)}
            className="bg-transparent border-none text-slate-900 font-semibold text-[11px] focus:outline-none"
          />
          <Calendar className="w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        </div>
      </div>

      <button
        type="button"
        onClick={onSalesSummary}
        className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded hover:bg-slate-200 transition-colors"
      >
        <FileText className="w-3.5 h-3.5 text-slate-500" />
        Sales Summary
      </button>

      <button
        type="button"
        onClick={onHistory}
        className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors"
      >
        <History className="w-3.5 h-3.5 text-slate-500" />
        History
      </button>

      <button
        type="button"
        onClick={onCloseDay}
        disabled={loading}
        className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold text-white bg-orange-600 border border-orange-600 rounded hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <Lock className="w-3.5 h-3.5" />
        Close Day
      </button>
    </div>
  );
};

export default DayBookToolbar;