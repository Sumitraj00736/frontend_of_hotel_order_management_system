import React from 'react';
import { Eye } from 'lucide-react';
import { formatMoney, formatDurationMs } from '../shared/formatMoney.js';

export default function DayBookHistoryTable({ rows = [], loading, onSelectRow }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <div className="animate-pulse space-y-2.5">
          <div className="h-3.5 bg-slate-200 rounded w-1/3" />
          <div className="h-3.5 bg-slate-200 rounded w-full" />
          <div className="h-3.5 bg-slate-200 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (!rows?.length) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 py-10 px-4 text-center">
        <h3 className="text-sm font-semibold text-slate-900 m-0">No History Found</h3>
        <p className="text-xs text-slate-500 mt-1 mb-0">No closed daybook entries match your filter.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-[11px]">
          <thead className="bg-slate-50">
            <tr>
              <th className="border border-slate-200 px-2.5 py-2 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider w-10">SN</th>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Details</th>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Closed By</th>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Closed On</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sales</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Closing Bal</th>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Duration</th>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Remarks</th>
              <th className="border border-slate-200 px-2.5 py-2 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider w-16">View</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const d = row.day ? new Date(row.day) : null;
              const title = d
                ? `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} Report`
                : 'Day Report';
              const closedOn = row.closedAt
                ? `${new Date(row.closedAt).toLocaleDateString('en-CA')} · ${new Date(row.closedAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`
                : '—';
              const by = row.closedBy?.name || row.closedBy?.email || '—';
              const closingBal = Number(row.closingBalance ?? 0);
              return (
                <tr
                  key={row._id || i}
                  onClick={() => onSelectRow?.(row)}
                  className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                >
                  <td className="border border-slate-200 px-2.5 py-1.5 text-center text-slate-500 tabular-nums">{i + 1}</td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-slate-900 font-semibold whitespace-nowrap">{title}</td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-blue-600 font-medium whitespace-nowrap">{by}</td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-slate-600 tabular-nums whitespace-nowrap">{closedOn}</td>
                  <td className="border border-slate-200 px-2.5 py-1.5 font-bold text-slate-900 text-right tabular-nums whitespace-nowrap">
                    {formatMoney(row.salesAmount)}
                  </td>
                  <td
                    className={`border border-slate-200 px-2.5 py-1.5 font-bold text-right tabular-nums whitespace-nowrap ${
                      closingBal < 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatMoney(closingBal)}
                  </td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-slate-600 whitespace-nowrap">{formatDurationMs(row.durationMs)}</td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-slate-500 max-w-[180px] truncate" title={row.remarks || ''}>
                    {row.remarks || '—'}
                  </td>
                  <td className="border border-slate-200 px-2.5 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelectRow?.(row); }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}