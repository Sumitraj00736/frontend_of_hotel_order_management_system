import React from 'react';
import { FileDown } from 'lucide-react';

function formatMoney(n) { return `Rs ${Number(n || 0).toLocaleString()}`; }

/**
 * Format date for display
 */
function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-CA').replace(/-/g, '.');
}

/**
 * Get status color class
 */
function getStatusClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized.includes('paid')) return 'bg-emerald-100 text-emerald-700';
  if (normalized.includes('pending')) return 'bg-amber-100 text-amber-700';
  if (normalized.includes('cancel')) return 'bg-slate-100 text-slate-700';
  return 'bg-slate-100 text-slate-700';
}

/**
 * Get payment mode color
 */
function getPaymentModeColor(mode) {
  const colors = {
    'Cash': 'bg-amber-100 text-amber-700',
    'Card': 'bg-blue-100 text-blue-700',
    'Bank Transfer': 'bg-violet-100 text-violet-700',
    'Online': 'bg-emerald-100 text-emerald-700',
    'Wallet': 'bg-pink-100 text-pink-700',
  };
  return colors[mode || 'Cash'] || 'bg-slate-100 text-slate-700';
}

/**
 * Enhanced Finance Transaction History Component using Tailwind CSS
 */
const FinanceTransactionHistory = ({ rows = [], loading }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-900">Recent Transactions</h3>
        <p className="text-sm text-slate-500">Latest financial activities</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-6">
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-slate-200 rounded animate-pulse" />
              ))}
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="text-4xl mb-2">📋</div>
            <h4 className="text-lg font-semibold text-slate-900 mb-1">No Transactions</h4>
            <p className="text-slate-500">No transactions found for the selected period.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">TXN No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Particular</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mode</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={row.txnNo || idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full ${getStatusClass(row.status)}`}>
                        {row.status || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{formatDate(row.entryDate)}</td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-mono">{row.txnNo || '-'}</td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{row.particular || '-'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700">
                        {row.txnType || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full ${getPaymentModeColor(row.paymentMode)}`}>
                        {row.paymentMode || 'Cash'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 font-semibold text-right">
                      {formatMoney(row.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{row.entryBy || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination / Footer */}
      {rows.length > 0 && (
        <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm text-slate-500">
            Showing {rows.length} recent transactions
          </span>
          <button
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            onClick={() => {
              const params = new URLSearchParams({ format: 'csv' }).toString();
              window.open(`/api/reports/transactions?${params}`, '_blank');
            }}
          >
            <FileDown size={14} />
            Export CSV
          </button>
        </div>
      )}
    </div>
  );
};

export default FinanceTransactionHistory;