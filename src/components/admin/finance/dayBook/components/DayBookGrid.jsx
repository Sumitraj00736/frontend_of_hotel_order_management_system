import React from 'react';
import { formatMoney } from '../../shared/formatMoney.js';

const Cell = ({ b, isBold = false, tone = 'default' }) => {
  const x = b || { bank: 0, counter: 0, owner: 0, total: 0, creditDue: 0 };
  const weightClass = isBold ? 'font-bold text-slate-900' : 'font-medium text-slate-700';
  const totalClass =
    tone === 'negative' || Number(x.total || 0) < 0
      ? 'text-rose-600'
      : 'text-emerald-600';

  return (
    <>
      <td className={`border border-slate-200 px-2.5 py-1.5 text-right text-[11px] tabular-nums whitespace-nowrap ${weightClass}`}>
        {formatMoney(x.bank)}
      </td>
      <td className={`border border-slate-200 px-2.5 py-1.5 text-right text-[11px] tabular-nums whitespace-nowrap ${weightClass}`}>
        {formatMoney(x.counter)}
      </td>
      <td className={`border border-slate-200 px-2.5 py-1.5 text-right text-[11px] tabular-nums whitespace-nowrap ${weightClass}`}>
        {formatMoney(x.owner)}
      </td>
      <td className={`border border-slate-200 px-2.5 py-1.5 text-right text-[11px] tabular-nums whitespace-nowrap font-bold ${totalClass}`}>
        {formatMoney(x.total)}
      </td>
      <td
        className={`border border-slate-200 px-2.5 py-1.5 text-right text-[11px] tabular-nums whitespace-nowrap font-semibold ${
          x.creditDue && x.creditDue !== 0 ? 'text-rose-600' : 'text-slate-400'
        }`}
      >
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
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-[11px]">
          <thead className="bg-slate-50">
            <tr>
              <th className="border border-slate-200 px-2.5 py-2 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">PMT Accounts</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bank Account</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Counter</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Owner's Account</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total</th>
              <th className="border border-slate-200 px-2.5 py-2 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Credit (Due)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-slate-100/90">
              <td colSpan={6} className="border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                Receipts
              </td>
            </tr>
            {rowsReceipt.map(({ key, label }) => (
              <tr key={key} className="hover:bg-slate-50/80 transition-colors">
                <td className="border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 whitespace-nowrap">{label}</td>
                <Cell b={summary[key]} />
              </tr>
            ))}
            <tr className="bg-emerald-50/90">
              <td className="border border-slate-200 px-2.5 py-1.5 font-bold text-emerald-700 whitespace-nowrap">Total Receipts [A]</td>
              <Cell b={totalReceiptsBuckets} isBold />
            </tr>

            <tr className="bg-slate-100/90">
              <td colSpan={6} className="border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                Payments
              </td>
            </tr>
            {rowsPay.map(({ key, label }) => (
              <tr key={key} className="hover:bg-slate-50/80 transition-colors">
                <td className="border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 whitespace-nowrap">{label}</td>
                <Cell b={summary[key]} />
              </tr>
            ))}
            <tr className="bg-rose-50/90">
              <td className="border border-slate-200 px-2.5 py-1.5 font-bold text-rose-600 whitespace-nowrap">Total Payments [B]</td>
              <Cell b={totalPaymentsBuckets} isBold tone="negative" />
            </tr>

            <tr className="bg-amber-50/90">
              <td className="border border-slate-200 px-2.5 py-1.5 font-bold text-amber-800 whitespace-nowrap">Net Receipt [C = A − B]</td>
              <Cell b={netReceiptBuckets} isBold />
            </tr>

            <tr className="bg-slate-50/60">
              <td className="border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-600 whitespace-nowrap">Opening balance (D)</td>
              <Cell b={openingBalanceBuckets} />
            </tr>
            <tr className="bg-amber-100/90">
              <td className="border border-slate-200 px-2.5 py-1.5 font-bold text-amber-900 whitespace-nowrap">Closing Balance [E = C + D]</td>
              <Cell b={closingBalanceBuckets} isBold />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DayBookGrid;