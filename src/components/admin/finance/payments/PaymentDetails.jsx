import React, { useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, ExternalLink, X } from 'lucide-react';

const money = (n) =>
  'Rs ' +
  Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const statusLabel = (s) => ({ paid: 'Paid', unpaid_credit: 'Unpaid', partial: 'Partial' }[s] || 'Paid');

export default function PaymentDetails({ payment, onClose }) {
  useEffect(() => {
    const handle = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [onClose]);

  const isIn = payment.direction === 'in';
  const paid =
    payment.paidAmount ?? (payment.paymentStatus === 'unpaid_credit' ? 0 : payment.amount);
  const outstanding = Math.max(0, Number(payment.amount || 0) - Number(paid || 0));

  const fields = [
    ['Party', payment.partyName],
    ['Party type', payment.partyType],
    ['Mode', payment.paymentMethod],
    ['Account', payment.accountName],
    ['Reference', payment.referenceNo],
    ['Source', payment.invoiceId ? 'Sales invoice' : 'Standalone'],
    ['Transaction date', payment.txnDate && new Date(payment.txnDate).toLocaleString()],
    ['Entry date', payment.createdAt && new Date(payment.createdAt).toLocaleString()],
    ['Entry by', payment.createdBy?.name],
    ['Remarks', payment.remarks]
  ];

  const attachments = (payment.attachments || []).filter((a) => /^https:\/\//i.test(a.url || ''));

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Payment details"
        className="flex max-h-[95dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        {/* Receipt Hero Header */}
        <header
          className={`relative px-5 py-5 sm:px-6 ${
            isIn
              ? 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white'
              : 'bg-gradient-to-br from-rose-600 to-red-600 text-white'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={17} />
          </button>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/85">
            {isIn ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
            Payment {isIn ? 'In' : 'Out'}
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
              {statusLabel(payment.paymentStatus)}
            </span>
          </div>

          <div className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">
            {money(payment.amount)}
          </div>

          <div className="mt-1 font-mono text-xs text-white/80">
            {payment.txnNo || 'No transaction number'}
          </div>
        </header>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Summary Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-center">
              <p className="m-0 text-[10px] font-bold uppercase text-emerald-700/70">Paid</p>
              <p className="m-0 mt-0.5 text-xs font-extrabold text-emerald-800 tabular-nums sm:text-sm">
                {money(paid)}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-center">
              <p className="m-0 text-[10px] font-bold uppercase text-rose-700/70">Due</p>
              <p className="m-0 mt-0.5 text-xs font-extrabold text-rose-800 tabular-nums sm:text-sm">
                {money(outstanding)}
              </p>
            </div>
            <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-3 text-center">
              <p className="m-0 text-[10px] font-bold uppercase text-orange-700/70">Advance</p>
              <p className="m-0 mt-0.5 text-xs font-extrabold text-orange-800 tabular-nums sm:text-sm">
                {money(payment.advanceAmount)}
              </p>
            </div>
          </div>

          {/* Metadata Grid */}
          <dl className="grid grid-cols-2 gap-2.5">
            {fields.map(([label, value]) => (
              <div
                key={label}
                className={`rounded-xl border border-slate-100 bg-slate-50/70 p-3 ${
                  label === 'Remarks' ? 'col-span-2' : ''
                }`}
              >
                <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {label}
                </dt>
                <dd className="m-0 mt-1 break-words text-xs font-bold text-slate-800 capitalize">
                  {value || '—'}
                </dd>
              </div>
            ))}
          </dl>

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {attachments.map((a, i) => (
                <a
                  key={i}
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-700 transition hover:bg-orange-100"
                >
                  <ExternalLink size={13} />
                  View attachment {i + 1}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
