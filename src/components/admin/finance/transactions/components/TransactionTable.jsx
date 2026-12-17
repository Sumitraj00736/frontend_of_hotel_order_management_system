import React from 'react';
import { FileDown } from 'lucide-react';
import { formatMoney } from '../../shared/formatMoney.js';

const TransactionTable = ({ rows, loading }) => {
  if (loading) return <div className="text-center py-12">Loading transactions...</div>;
  if (!rows?.length) return <div className="text-center py-12">No transactions found for the selected range.</div>;

  const getStatusClass = (status = '') => {
    const normalized = status.toLowerCase();
    if (normalized.includes('paid')) return 'bg-emerald-100 text-emerald-800';
    if (normalized.includes('pending')) return 'bg-amber-100 text-amber-800';
    if (normalized.includes('cancel')) return 'bg-slate-100 text-slate-800';
    return 'bg-slate-100 text-slate-800';
  };

  const getTypeClass = (type = '') => {
    const normalized = type.toLowerCase();
    if (normalized.includes('sales')) return 'bg-green-100 text-green-800';
    if (normalized.includes('expense') || normalized.includes('purchase')) return 'bg-red-100 text-red-800';
    return 'bg-slate-100 text-slate-800';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="text-lg font-semibold text-slate-900">Transactions</h3>
        <p className="text-sm text-slate-500">Recent financial activities</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Ref</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Particular</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getStatusClass(row.status)}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {row.entryDate ? new Date(row.entryDate).toLocaleDateString() : '-'}
                </td>
                <td className="px-4 py-3 text-sm font-mono text-slate-900">{row.txnNo || '-'}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{row.particular || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${getTypeClass(row.txnType)}`}>
                    {row.txnType}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-slate-900 text-right">
                  {formatMoney(row.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;