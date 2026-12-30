import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import DayBookGrid from './components/DayBookGrid.jsx';
import { closeDaybook } from './dayBookApi.js';

export default function DayBookReportModal({ open, onClose, rowSummary, totals, rangeFrom, rangeTo, dayValue, onSaved }) {
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  if (!open) return null;

  const handleSave = async () => {
    setSaving(true);
    setErr('');
    try {
      await closeDaybook({ day: dayValue, remarks });
      onSaved?.();
      onClose();
      setRemarks('');
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const fromStr = rangeFrom ? new Date(rangeFrom).toLocaleString() : '—';
  const toStr = rangeTo ? new Date(rangeTo).toLocaleString() : '—';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white rounded-md shadow-lg border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50">
          <div>
            <h3 className="text-sm font-bold text-slate-900 m-0">Close Day Book</h3>
            <p className="text-[11px] text-slate-500 m-0 mt-0.5">
              From: {fromStr} &nbsp;•&nbsp; To: {toStr}
            </p>
          </div>
          <button
            type="button"
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Closing Date
              </label>
              <input
                type="date"
                value={dayValue}
                readOnly
                className="w-full h-8 px-2.5 rounded border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-700"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Remarks (Optional)
              </label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Cash counter verified, all shifts settled"
                className="w-full h-8 px-2.5 rounded border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-slate-500"
              />
            </div>
          </div>

          {err && (
            <div className="px-3 py-2 rounded bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {err}
            </div>
          )}

          <div>
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Day Book Closing Preview
            </h4>
            <DayBookGrid summary={rowSummary} totals={totals} />
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            className="px-3.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3.5 py-1.5 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Closing Day…' : 'Confirm & Close Day'}
          </button>
        </div>
      </div>
    </div>
  );
}
