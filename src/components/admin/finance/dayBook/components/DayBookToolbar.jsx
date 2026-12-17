import React from 'react';
import { Calendar, FileText, History, Lock } from 'lucide-react';

const DayBookToolbar = ({ dayValue, onDayChange, onSalesSummary, onCloseDay, onHistory, loading }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      {/* Date Picker */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 bg-slate-100 border border-slate-300 rounded-lg">
          <Calendar className="w-4 h-4" />
          <span>Date:</span>
          <input
            type="date"
            value={dayValue}
            onChange={(e) => onDayChange(e.target.value)}
            className="bg-transparent border-none text-slate-900 font-medium focus:outline-none"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={onSalesSummary}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <FileText className="w-4 h-4" />
          Sales
        </button>

        <button
          onClick={onHistory}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors"
        >
          <History className="w-4 h-4" />
          History
        </button>

        <button
          onClick={onCloseDay}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-amber-600 border border-amber-600 rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Lock className="w-4 h-4" />
          Close Day
        </button>
      </div>
    </div>
  );
};

export default DayBookToolbar;