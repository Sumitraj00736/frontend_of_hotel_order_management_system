import React from 'react';
import { formatMoney } from '../../shared/formatMoney.js';

const ALL_COLS = ['status', 'entryDate', 'txnNo', 'particular', 'txnType', 'parties', 'paymentMode', 'amount', 'entryBy'];

const TransactionTable = ({ rows, loading, visibleCols = ALL_COLS }) => {
  if (loading) return <div className="text-center py-12 text-xs text-slate-500">Loading transactions...</div>;
  if (!rows?.length) return <div className="text-center py-12 text-xs text-slate-500">No transactions found for the selected range.</div>;

  const hasCol = (key) => visibleCols.includes(key);

  const getStatusClass = (status = '') => {
    const normalized = status.toLowerCase();
    if (normalized.includes('paid')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (normalized.includes('pending')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getTypeClass = (type = '') => {
    const normalized = type.toLowerCase();
    if (normalized.includes('sales')) return 'bg-emerald-50 text-emerald-700';
    if (normalized.includes('expense') || normalized.includes('purchase')) return 'bg-orange-50 text-orange-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="bg-white rounded-md border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 m-0">Transactions</h3>
          <p className="text-xs text-slate-500 m-0">Recent financial activities</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr>
              {hasCol('status') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>}
              {hasCol('entryDate') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date</th>}
              {hasCol('txnNo') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ref</th>}
              {hasCol('particular') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Particular</th>}
              {hasCol('txnType') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Type</th>}
              {hasCol('parties') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Parties</th>}
              {hasCol('paymentMode') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">PMT Mode</th>}
              {hasCol('amount') && <th className="px-3 py-2.5 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Amount</th>}
              {hasCol('entryBy') && <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Entry By</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                {hasCol('status') && (
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded border capitalize ${getStatusClass(row.status)}`}>
                      {row.status}
                    </span>
                  </td>
                )}
                {hasCol('entryDate') && (
                  <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                    {row.entryDate ? new Date(row.entryDate).toLocaleDateString() : '-'}
                  </td>
                )}
                {hasCol('txnNo') && (
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-900 whitespace-nowrap">{row.txnNo || '-'}</td>
                )}
                {hasCol('particular') && (
                  <td className="px-3 py-2 font-medium text-slate-900">{row.particular || '-'}</td>
                )}
                {hasCol('txnType') && (
                  <td className="px-3 py-2">
                    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold rounded ${getTypeClass(row.txnType)}`}>
                      {row.txnType}
                    </span>
                  </td>
                )}
                {hasCol('parties') && <td className="px-3 py-2 text-slate-600">{row.parties && row.parties !== '-' ? row.parties : (row.particular || 'Walk-in')}</td>}
                {hasCol('paymentMode') && <td className="px-3 py-2 text-slate-600 uppercase">{row.paymentMode || 'cash'}</td>}
                {hasCol('amount') && (
                  <td className="px-3 py-2 font-bold text-slate-900 text-right tabular-nums whitespace-nowrap">
                    {formatMoney(row.amount)}
                  </td>
                )}
                {hasCol('entryBy') && <td className="px-3 py-2 text-slate-500">{row.entryBy || '-'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;