import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  X,
  Search,
  Upload,
  Check,
  AlertCircle,
  Wallet
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../../../api/client.js';
import { uploadToCloudinary } from '../../../../api/upload.js';
import { localDateTime } from './paymentDates.js';

const field =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100';
const methods = [
  ['cash', 'Cash'],
  ['bank', 'Bank transfer'],
  ['card', 'Card'],
  ['fonepay', 'Fonepay'],
  ['owner', 'Owner']
];
const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fmtRs = (n) =>
  `Rs ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PaymentForm({ direction, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    amount: '',
    paidAmount: '',
    paymentStatus: 'paid',
    partyType: 'customer',
    party: null,
    mode: 'cash',
    accountId: '',
    accountName: '',
    remarks: '',
    referenceNo: '',
    date: localDateTime(),
    advanceAmount: ''
  }));
  const [search, setSearch] = useState('');
  const [parties, setParties] = useState([]);
  const [partyLoading, setPartyLoading] = useState(false);
  const [partyError, setPartyError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const uploaded = useRef(null);
  const key = useRef(globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random());
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  useEffect(() => {
    let active = true;
    api
      .get('/api/payments/accounts')
      .then((r) => {
        if (active) setAccounts(r.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setPartyLoading(true);
    setPartyError('');
    const timer = setTimeout(() => {
      api
        .get('/api/payments/parties', { params: { type: form.partyType, search } })
        .then((r) => {
          if (active) setParties(r.data || []);
        })
        .catch(() => {
          if (active) {
            setParties([]);
            setPartyError('Could not load parties. Try searching again.');
          }
        })
        .finally(() => {
          if (active) setPartyLoading(false);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.partyType, search]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const amount = Number(form.amount);
  const paid =
    form.paymentStatus === 'paid'
      ? amount
      : form.paymentStatus === 'unpaid_credit'
        ? 0
        : Number(form.paidAmount);
  const advance = Number(form.advanceAmount || 0);

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!Number.isFinite(amount) || amount <= 0)
      return setError('Enter an amount greater than zero.');
    if (!form.party) return setError('Select a party from the list.');
    if (form.paymentStatus === 'partial' && !(paid > 0 && paid < amount))
      return setError('The paid amount must be between zero and the transaction amount.');
    if (!Number.isFinite(advance) || advance < 0 || advance > paid)
      return setError('Advance cannot exceed the paid amount.');
    if (!form.date || Number.isNaN(new Date(form.date).getTime()))
      return setError('Enter a valid date.');
    setSaving(true);
    setError('');
    try {
      let url = uploaded.current;
      if (file && !url) {
        url = await uploadToCloudinary(file);
        uploaded.current = url;
      }
      const payload = {
        direction,
        amount,
        paidAmount: paid,
        paymentStatus: form.paymentStatus,
        partyType: form.partyType,
        partyId: form.party._id,
        partyName: form.party.name,
        paymentMethod: form.mode,
        accountId: form.accountId || undefined,
        accountName: form.accountName || methods.find(([id]) => id === form.mode)?.[1] || '',
        remarks: form.remarks,
        referenceNo: form.referenceNo,
        txnDate: new Date(form.date).toISOString(),
        advanceAmount: advance,
        attachments: url ? [{ url }] : []
      };
      await api.post('/api/payments/' + (direction === 'in' ? 'paymentin' : 'paymentout'), payload, {
        headers: { 'x-idempotency-key': key.current }
      });
      toast.success('Payment saved');
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not save payment.');
    } finally {
      setSaving(false);
    }
  };

  const isIn = direction === 'in';

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={'Payment ' + direction}
        className="flex max-h-[95dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <header
          className={`flex items-center justify-between border-b px-5 py-4 sm:px-7 ${
            isIn
              ? 'border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-teal-50/50'
              : 'border-rose-100 bg-gradient-to-r from-rose-50/80 to-red-50/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm ${
                isIn
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                  : 'bg-gradient-to-br from-rose-500 to-red-600'
              }`}
            >
              {isIn ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-slate-900">
                Payment {isIn ? 'In' : 'Out'}
              </h2>
              <p className="m-0 text-xs text-slate-500">
                {isIn ? 'Record a standalone receipt' : 'Record a standalone payout'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-slate-500 transition hover:bg-white hover:text-slate-800"
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={save} className="flex min-h-0 flex-col">
          <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
            {/* Hero Amount + Date */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Amount (Rs) *
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-400">
                    Rs
                  </span>
                  <input
                    autoFocus
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    className={
                      field + ' pl-10 text-lg font-extrabold tabular-nums text-slate-900'
                    }
                    value={form.amount}
                    onChange={(e) => set('amount', e.target.value)}
                    placeholder="0.00"
                  />
                </div>
              </label>
              <label className="space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Transaction date *
                <input
                  required
                  type="datetime-local"
                  className={field + ' py-3 font-medium'}
                  value={form.date}
                  onChange={(e) => set('date', e.target.value)}
                />
              </label>
            </div>

            {/* Party Picker */}
            <div className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Party *
              </div>
              <div className="flex flex-wrap gap-2">
                {['customer', 'staff', 'supplier'].map((type) => {
                  const active = form.partyType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setForm((f) => ({ ...f, partyType: type, party: null }));
                        setSearch('');
                      }}
                      className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-orange-300 bg-orange-500 text-white shadow-sm'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {titleCase(type)}
                    </button>
                  );
                })}
              </div>
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  className={field + ' pl-9'}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    set('party', null);
                  }}
                  placeholder={`Search ${form.partyType}...`}
                  aria-label={'Search ' + form.partyType}
                />
              </div>
              {form.party ? (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-800">
                  <span className="flex items-center gap-2">
                    <Check size={16} />
                    {form.party.name}
                  </span>
                  <button
                    type="button"
                    className="text-xs font-extrabold text-emerald-700 underline hover:text-emerald-900"
                    onClick={() => set('party', null)}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-50">
                  {partyLoading ? (
                    <p className="m-0 p-3 text-xs text-slate-500">Searching...</p>
                  ) : partyError ? (
                    <p className="m-0 p-3 text-xs text-rose-600">{partyError}</p>
                  ) : parties.length ? (
                    parties.map((p) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => set('party', p)}
                        className="block w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700"
                      >
                        {p.name}
                      </button>
                    ))
                  ) : (
                    <p className="m-0 p-3 text-xs text-slate-400">No matching parties</p>
                  )}
                </div>
              )}
            </div>

            {/* Payment Mode */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Payment mode *
              </div>
              <div className="flex flex-wrap gap-2">
                {methods.map(([id, label]) => {
                  const active = form.mode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setForm((f) => ({ ...f, mode: id, accountId: '', accountName: '' }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-orange-400 bg-orange-50 text-orange-700 ring-1 ring-orange-200'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              {accounts.length > 0 && (
                <label className="block space-y-1 text-[11px] font-semibold text-slate-500">
                  Configured account
                  <select
                    className={field}
                    value={form.accountId}
                    onChange={(e) => set('accountId', e.target.value)}
                  >
                    <option value="">Use payment mode</option>
                    {accounts.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} ({a.kind})
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {!form.accountId && (
                <input
                  className={field}
                  aria-label="Account name"
                  placeholder="Account name (optional)"
                  value={form.accountName}
                  onChange={(e) => set('accountName', e.target.value)}
                />
              )}
            </div>

            {/* Status & Ref */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Status
                <select
                  className={field}
                  value={form.paymentStatus}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, paymentStatus: e.target.value, advanceAmount: '' }))
                  }
                >
                  <option value="paid">Paid</option>
                  <option value="unpaid_credit">Unpaid</option>
                  <option value="partial">Partial</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Reference
                <input
                  className={field}
                  value={form.referenceNo}
                  maxLength={200}
                  onChange={(e) => set('referenceNo', e.target.value)}
                  placeholder="Bank or receipt reference"
                />
              </label>
            </div>

            {form.paymentStatus === 'partial' && (
              <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Paid amount (Rs) *
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={field + ' font-bold tabular-nums'}
                  value={form.paidAmount}
                  onChange={(e) => set('paidAmount', e.target.value)}
                />
              </label>
            )}

            <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Remarks
              <textarea
                className={field}
                rows={2}
                maxLength={2000}
                value={form.remarks}
                onChange={(e) => set('remarks', e.target.value)}
                placeholder="Add a note about this payment..."
              />
            </label>

            <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Attachment (optional)
              <span className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3 text-xs font-medium normal-case tracking-normal text-slate-600 transition hover:border-orange-300 hover:bg-orange-50/30">
                <Upload size={16} className="text-orange-500 shrink-0" />
                <span className="truncate">{file?.name || 'Choose receipt image (max 5 MB)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="ml-auto max-w-44 text-xs"
                  onChange={(e) => {
                    const next = e.target.files?.[0] || null;
                    uploaded.current = null;
                    if (next && next.size > 5 * 1024 * 1024) {
                      e.target.value = '';
                      setFile(null);
                      setError('Image must be under 5 MB.');
                    } else {
                      setFile(next);
                      setError('');
                    }
                  }}
                />
              </span>
            </label>

            {/* Allocation Summary */}
            <div className="rounded-2xl border border-orange-100 bg-orange-50/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-800">
                <Wallet size={14} className="text-orange-500" />
                Allocations
              </div>
              <label className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                Book as advance (Rs)
                <input
                  type="number"
                  min="0"
                  max={Number.isFinite(paid) ? paid : 0}
                  step="0.01"
                  className={field + ' max-w-36 py-2 font-bold tabular-nums'}
                  value={form.advanceAmount}
                  onChange={(e) => set('advanceAmount', e.target.value)}
                  placeholder="0.00"
                />
              </label>
              <div className="grid grid-cols-3 gap-2 border-t border-orange-100 pt-2.5 text-center">
                <div>
                  <p className="m-0 text-[10px] font-bold uppercase text-slate-400">Paid</p>
                  <p className="m-0 text-xs font-extrabold text-slate-800 tabular-nums">
                    {fmtRs(paid || 0)}
                  </p>
                </div>
                <div>
                  <p className="m-0 text-[10px] font-bold uppercase text-slate-400">Advance</p>
                  <p className="m-0 text-xs font-extrabold text-orange-700 tabular-nums">
                    {fmtRs(advance || 0)}
                  </p>
                </div>
                <div>
                  <p className="m-0 text-[10px] font-bold uppercase text-slate-400">Unallocated</p>
                  <p className="m-0 text-xs font-extrabold text-emerald-700 tabular-nums">
                    {fmtRs(Math.max(0, (paid || 0) - (advance || 0)))}
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="m-0 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
              >
                <AlertCircle size={15} className="shrink-0" />
                {error}
              </p>
            )}
          </div>

          <footer className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:px-7">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              disabled={saving}
              type="submit"
              className={`rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition disabled:opacity-60 ${
                isIn
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700'
                  : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700'
              }`}
            >
              {saving ? 'Saving...' : `Save Payment ${isIn ? 'In' : 'Out'}`}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
