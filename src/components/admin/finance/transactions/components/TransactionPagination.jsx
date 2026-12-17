import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TransactionPagination = ({ page, limit, total, rowsCount, onPrev, onNext }) => {
  const totalPages = total > 0 ? Math.ceil(total / limit) : 1;

  if (total === 0) return null;

  return (
    <div className="mt-6 flex items-center justify-between px-6 py-3 border-t border-slate-100 bg-slate-50">
      <div className="text-sm text-slate-600">
        Showing <span className="font-semibold text-slate-900">{rowsCount}</span> of{' '}
        <span className="font-semibold text-slate-900">{total}</span> transactions
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={page <= 1}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>
        <button
          onClick={onNext}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
        <select className="px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500">
          {[10, 20, 50].map((size) => (
            <option key={size} value={size}>{size} / page</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TransactionPagination;