import React from 'react';
import { formatMoney } from '../../shared/formatMoney.js';

const Cell = ({ b, isBold = false }) => {
  const x = b || { bank: 0, counter: 0, owner: 0, total: 0, creditDue: 0 };
  const baseStyle = {
    fontWeight: isBold ? '700' : '500',
    color: isBold ? '#0f172a' : '#334155'
  };

  return (
    <>
      <td style={baseStyle}>{formatMoney(x.bank)}</td>
      <td style={baseStyle}>{formatMoney(x.counter)}</td>
      <td style={baseStyle}>{formatMoney(x.owner)}</td>
      <td style={{ ...baseStyle, color: '#16a34a' }}>{formatMoney(x.total)}</td>
      <td style={{ ...baseStyle, color: x.creditDue && x.creditDue !== 0 ? '#dc2626' : '#64748b' }}>
        {x.creditDue && x.creditDue !== 0 ? formatMoney(x.creditDue) : '—'}
      </td>
    </>
  );
};

const DayBookGrid = ({ summary, totals }) => {
  if (!summary || !totals) {
    return (
      <div className="text-center py-12 px-4">
        <div className="text-4xl mb-2">📊</div>
        <h3 className="text-lg font-semibold text-slate-900 mb-1">No Daybook Data</h3>
        <p className="text-slate-500">No daybook data available for this date.</p>
      </div>
    );
  }

  const {
    totalReceiptsBuckets,
    totalPaymentsBuckets,
    netReceiptBuckets,
    openingBalanceBuckets,
    closingBalanceBuckets
  } = totals;

  const rowsReceipt = [
    { key: 'netSales', label: 'Net Sales' },
    { key: 'purchaseReturn', label: 'Purchase Return' },
    { key: 'paymentIn', label: 'Payment In' },
    { key: 'income', label: 'Income' },
    { key: 'balanceTransferIn', label: 'Balance T/F (IN)' }
  ];

  const rowsPay = [
    { key: 'purchase', label: 'Purchase' },
    { key: 'salesReturn', label: 'Sales Return' },
    { key: 'paymentOut', label: 'Payment Out' },
    { key: 'expenses', label: 'Expenses' },
    { key: 'balanceTransferOut', label: 'Balance T/F (OUT)' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">PMT Accounts</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Bank Account</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Counter</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Owner's Account</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Credit (Due)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr className="bg-slate-100">
              <td colSpan={6} className="px-4 py-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
                Receipts
              </td>
            </tr>
            {rowsReceipt.map(({ key, label }) => (
              <tr key={key}>
                <td className="px-4 py-2 font-medium text-slate-700">{label}</td>
                <Cell b={summary[key]} />
              </tr>
            ))}
            <tr className="bg-emerald-50">
              <td className="px-4 py-2 font-bold text-emerald-600">Total Receipts [A]</td>
              <Cell b={totalReceiptsBuckets} isBold />
            </tr>

            <tr className="bg-slate-100">
              <td colSpan={6} className="px-4 py-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
                Payments
              </td>
            </tr>
            {rowsPay.map(({ key, label }) => (
              <tr key={key}>
                <td className="px-4 py-2 font-medium text-slate-700">{label}</td>
                <Cell b={summary[key]} />
              </tr>
            ))}
            <tr className="bg-rose-50">
              <td className="px-4 py-2 font-bold text-rose-600">Total Payments [B]</td>
              <Cell b={totalPaymentsBuckets} isBold />
            </tr>

            <tr className="bg-amber-50">
              <td className="px-4 py-2 font-bold text-amber-700">Net Receipt [C = A − B]</td>
              <Cell b={netReceiptBuckets} isBold />
            </tr>

            <tr className="border-t-2 border-slate-200">
              <td className="px-4 py-2 font-medium text-slate-600">Opening balance (D)</td>
              <Cell b={openingBalanceBuckets} />
            </tr>
            <tr className="bg-amber-100 border-t border-amber-200">
              <td className="px-4 py-2 font-bold text-amber-900">Closing Balance [E = C + D]</td>
              <Cell b={closingBalanceBuckets} isBold />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DayBookGrid;