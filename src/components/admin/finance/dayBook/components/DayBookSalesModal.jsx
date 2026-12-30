import React from 'react';
import { FileText, X } from 'lucide-react';
import { formatMoney } from '../../shared/formatMoney.js';

const DayBookSalesModal = ({ open, onClose, netSales }) => {
  if (!open) return null;

  const rows = [
    { label: 'Bank Account (Card / Fonepay / Bank)', value: netSales?.bank || 0 },
    { label: 'Counter (Cash)', value: netSales?.counter || 0 },
    { label: "Owner's Account", value: netSales?.owner || 0 },
    { label: 'Total Paid Sales', value: netSales?.total || 0, highlight: 'emerald' },
    { label: 'Credit (Due)', value: netSales?.creditDue || 0, highlight: 'rose' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <FileText size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 m-0">Net Sales Breakdown</h3>
              <p className="text-[11px] text-slate-500 m-0">Selected day summary by payment channel</p>
            </div>
          </div>
          <button
            type="button"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-2">
          {netSales ? (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs ${
                    r.highlight === 'emerald'
                      ? 'bg-emerald-50/80 font-bold text-emerald-800'
                      : r.highlight === 'rose'
                      ? 'bg-rose-50/60 font-semibold text-rose-700'
                      : 'bg-white text-slate-700 font-medium'
                  }`}
                >
                  <span>{r.label}</span>
                  <span className="tabular-nums font-bold">{formatMoney(r.value)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-400">No net sales data found.</div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/70 flex justify-end">
          <button
            type="button"
            className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default DayBookSalesModal;
