import React from 'react';
import { formatMoney, formatDurationMs } from '../shared/formatMoney.js';

export default function DayBookHistoryTable({ rows = [], loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 text-center">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-4 bg-slate-200 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!rows?.length) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6 text-center">
          <div className="text-4xl mb-2">📅</div>
          <h3 className="text-lg font-semibold text-slate-900 mb-1">No History</h3>
          <p className="text-slate-500">No daybook history found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-900">Daybook History</h3>
        <p className="text-sm text-slate-500">View past entries</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">SN</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Closed By</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Closed On</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Sales</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Duration</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => {
              const d = row.day ? new Date(row.day) : null;
              const title = d
                ? `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}'s Day Report`
                : 'Day Report';
              const closedOn = row.closedAt
                ? `${new Date(row.closedAt).toLocaleDateString('en-CA')} | ${new Date(row.closedAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`
                : '—';
              const by = row.closedBy?.name || row.closedBy?.email || '—';
              return (
                <tr key={row._id || i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-700">{i + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{title}</td>
                  <td className="px-4 py-3 text-sm text-blue-600">{by}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{closedOn}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-slate-900 text-right">{formatMoney(row.salesAmount)}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{formatDurationMs(row.durationMs)}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{row.remarks || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}