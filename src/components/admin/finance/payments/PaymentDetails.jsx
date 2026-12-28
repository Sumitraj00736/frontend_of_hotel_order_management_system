import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const money = (n) => 'Rs ' + Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PaymentDetails({ payment, onClose }) {
  useEffect(() => {
    const handle = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [onClose]);
  const paid = payment.paidAmount ?? (payment.paymentStatus === 'unpaid_credit' ? 0 : payment.amount);
  const fields = [
    ['Transaction number', payment.txnNo], ['Type', payment.direction === 'in' ? 'Payment in' : 'Payment out'],
    ['Party', payment.partyName], ['Party type', payment.partyType], ['Amount', money(payment.amount)],
    ['Paid amount', money(paid)], ['Outstanding', money(Number(payment.amount) - Number(paid))],
    ['Booked as advance', money(payment.advanceAmount)], ['Mode', payment.paymentMethod], ['Account', payment.accountName],
    ['Status', payment.paymentStatus === 'unpaid_credit' ? 'Unpaid' : payment.paymentStatus],
    ['Reference', payment.referenceNo], ['Transaction date', payment.txnDate && new Date(payment.txnDate).toLocaleString()],
    ['Entry date', payment.createdAt && new Date(payment.createdAt).toLocaleString()], ['Entry by', payment.createdBy?.name],
    ['Remarks', payment.remarks], ['Source', payment.invoiceId ? 'Sales invoice' : 'Standalone']
  ];
  return <div className="fixed inset-0 z-[1400] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label="Payment details" className="max-h-[95dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl">
      <header className="mb-4 flex items-center justify-between"><h2 className="m-0 text-lg font-bold text-slate-900">Payment details</h2>
        <button type="button" onClick={onClose} aria-label="Close details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></header>
      <dl className="grid grid-cols-2 gap-3">{fields.map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-3">
        <dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="m-0 mt-1 break-words text-sm font-semibold text-slate-800">{value || '—'}</dd>
      </div>)}</dl>
      {(payment.attachments || []).filter((a) => /^https:\/\//i.test(a.url || '')).map((a, i) =>
        <a key={i} href={a.url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-semibold text-orange-700 underline">View attachment {i + 1}</a>)}
    </section>
  </div>;
}
