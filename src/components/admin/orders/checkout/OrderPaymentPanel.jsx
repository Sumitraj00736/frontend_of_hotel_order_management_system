import React, { useState } from 'react';
import {
  Banknote,
  CreditCard,
  Smartphone,
  Landmark,
  Plus,
  Trash2,
  Split,
  CheckCircle2,
  Users
} from 'lucide-react';

const PAYMENT_TYPES = [
  { value: 'cash', label: 'Cash', Icon: Banknote },
  { value: 'card', label: 'Card', Icon: CreditCard },
  { value: 'fonepay', label: 'Fonepay', Icon: Smartphone },
  { value: 'bank', label: 'Bank Transfer', Icon: Landmark }
];

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

const OrderPaymentPanel = ({
  payments = [],
  onUpdatePayments,
  totalToPay = 0,
  alreadyPaid = 0,
  isPartialMode = false,
  onTogglePartialMode,
  isPaid = false
}) => {
  const [splitMode, setSplitMode] = useState(() => (payments?.length || 0) > 1);
  const [ways, setWays] = useState(2);

  const dueNow = Math.max(0, round2(Number(totalToPay || 0) - Number(alreadyPaid || 0)));
  const selectedType = payments[0]?.type || '';

  const totalAllocated = round2(
    (payments || []).reduce((sum, entry) => sum + Math.max(0, Number(entry.amount || 0)), 0)
  );
  const remaining = round2(dueNow - totalAllocated);

  const handleModeSwitch = (nextSplit) => {
    setSplitMode(nextSplit);
    if (!nextSplit) {
      const firstType = payments[0]?.type || '';
      onUpdatePayments(firstType ? [{ type: firstType, amount: dueNow }] : []);
      onTogglePartialMode?.(false);
    } else if (!payments.length) {
      const half = round2(dueNow / 2);
      onUpdatePayments([
        { type: 'cash', amount: half },
        { type: 'fonepay', amount: round2(dueNow - half) }
      ]);
    } else if (payments.length === 1) {
      const firstAmt = Math.min(dueNow, Number(payments[0].amount || dueNow));
      const rem = round2(dueNow - firstAmt);
      onUpdatePayments([
        { type: payments[0].type || 'cash', amount: firstAmt },
        ...(rem > 0 ? [{ type: 'fonepay', amount: rem }] : [{ type: 'card', amount: 0 }])
      ]);
    }
  };

  const handleSingleTypeSelect = (type) => {
    onUpdatePayments([{ type, amount: dueNow }]);
  };

  const handleSplitRowChange = (index, patch) => {
    const next = payments.map((row, idx) => (idx === index ? { ...row, ...patch } : row));
    onUpdatePayments(next);
  };

  const handleAddSplitRow = () => {
    const used = new Set(payments.map((p) => p.type));
    const nextMethod = PAYMENT_TYPES.find((m) => !used.has(m.value))?.value || 'cash';
    const nextAmount = remaining > 0 ? remaining : 0;
    onUpdatePayments([...payments, { type: nextMethod, amount: nextAmount }]);
  };

  const handleRemoveSplitRow = (index) => {
    if (payments.length <= 1) return;
    onUpdatePayments(payments.filter((_, idx) => idx !== index));
  };

  const handleEqualSplit = (count) => {
    const n = Math.max(2, Math.min(10, Number(count || 2)));
    setWays(n);
    const share = round2(dueNow / n);
    const rows = Array.from({ length: n }, (_, i) => ({
      type: i === 0 ? 'cash' : PAYMENT_TYPES[i % PAYMENT_TYPES.length].value,
      amount: i === n - 1 ? round2(dueNow - share * (n - 1)) : share
    }));
    onUpdatePayments(rows);
  };

  const handleFillRemaining = (index) => {
    const otherSum = round2(
      payments.reduce((s, r, i) => (i === index ? s : s + Math.max(0, Number(r.amount || 0))), 0)
    );
    const fill = Math.max(0, round2(dueNow - otherSum));
    handleSplitRowChange(index, { amount: fill });
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      {/* Header with Single / Split switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-2">
          <CreditCard size={14} className="text-primary" />
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            Payment Method
          </span>
        </div>

        {!isPaid && (
          <div className="inline-flex items-center rounded-lg bg-slate-200/70 p-0.5">
            <button
              type="button"
              onClick={() => handleModeSwitch(false)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                !splitMode
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Single
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                splitMode
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Split size={11} />
              Split Bill
            </button>
          </div>
        )}
      </div>

      {/* Already paid notice (for partial settlements) */}
      {alreadyPaid > 0 && (
        <div className="flex items-center justify-between px-4 py-2 bg-emerald-50 border-b border-emerald-100 text-xs">
          <span className="font-semibold text-emerald-800">Already paid earlier</span>
          <span className="font-extrabold text-emerald-700">Rs {alreadyPaid.toFixed(2)}</span>
        </div>
      )}

      {!splitMode ? (
        <>
          <div className="p-3 grid grid-cols-2 gap-2">
            {PAYMENT_TYPES.map(({ value, label, Icon }) => {
              const isActive = selectedType === value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={isPaid}
                  onClick={() => handleSingleTypeSelect(value)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary/10 border-primary text-primary shadow-sm'
                      : 'bg-white border-gray-200 text-gray-500 hover:border-primary/40 hover:bg-primary/5'
                  }`}
                >
                  <Icon
                    size={16}
                    strokeWidth={1.8}
                    className={isActive ? 'text-primary' : 'text-gray-400'}
                  />
                  <span>{label}</span>
                  {isActive && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-primary shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              {alreadyPaid > 0 ? 'Remaining to collect' : 'Amount to collect'}
            </span>
            <span className="text-sm font-bold text-gray-800">
              Rs {dueNow.toFixed(2)}
            </span>
          </div>
        </>
      ) : (
        <div className="p-3 space-y-3">
          {/* Quick Equal Split Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-orange-50/70 border border-orange-100 px-3 py-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-orange-800">
              <Users size={13} className="text-orange-500" />
              Equal Split:
            </span>
            <div className="flex items-center gap-1">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleEqualSplit(n)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                    ways === n && payments.length === n
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-slate-700 border-orange-200 hover:bg-orange-100/60'
                  }`}
                >
                  {n}×
                </button>
              ))}
              <button
                type="button"
                onClick={handleAddSplitRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
              >
                <Plus size={11} /> Add
              </button>
            </div>
          </div>

          {/* Split Rows */}
          <div className="space-y-2">
            {payments.map((row, idx) => (
              <div
                key={idx}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2"
              >
                <select
                  value={row.type || 'cash'}
                  onChange={(e) => handleSplitRowChange(idx, { type: e.target.value })}
                  className="h-9 flex-1 min-w-[120px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-800 outline-none focus:border-orange-400"
                >
                  {PAYMENT_TYPES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <div className="relative flex-1 min-w-[110px]">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                    Rs
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.amount ?? ''}
                    onChange={(e) =>
                      handleSplitRowChange(idx, {
                        amount: e.target.value === '' ? '' : Number(e.target.value)
                      })
                    }
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-right text-xs font-extrabold text-slate-900 tabular-nums outline-none focus:border-orange-400"
                  />
                </div>

                {remaining > 0.01 && (
                  <button
                    type="button"
                    onClick={() => handleFillRemaining(idx)}
                    title="Fill remaining balance into this row"
                    className="h-9 px-2 rounded-lg bg-orange-50 border border-orange-200 text-[10px] font-bold text-orange-700 hover:bg-orange-100 shrink-0"
                  >
                    Fill
                  </button>
                )}

                {payments.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSplitRow(idx)}
                    aria-label="Remove split row"
                    className="h-9 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Partial Payment Toggle + Balance Bar */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Allocated</span>
              <span className="font-extrabold text-slate-900 tabular-nums">
                Rs {totalAllocated.toFixed(2)} / Rs {dueNow.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Remaining</span>
              {Math.abs(remaining) < 0.01 ? (
                <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600">
                  <CheckCircle2 size={13} /> Balanced
                </span>
              ) : remaining > 0 ? (
                <span className="font-extrabold text-amber-600 tabular-nums">
                  Rs {remaining.toFixed(2)} due
                </span>
              ) : (
                <span className="font-extrabold text-emerald-600 tabular-nums">
                  Change: Rs {Math.abs(remaining).toFixed(2)}
                </span>
              )}
            </div>

            {remaining > 0.01 && (
              <label className="flex items-center gap-2 pt-1.5 border-t border-slate-200/70 text-[11px] font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  className="accent-orange-500"
                  checked={isPartialMode}
                  onChange={(e) => onTogglePartialMode?.(e.target.checked)}
                />
                Collect partial payment now (leave Rs {remaining.toFixed(2)} open on table)
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPaymentPanel;
