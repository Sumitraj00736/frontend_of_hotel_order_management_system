import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCw, AlertCircle } from 'lucide-react';
import { createPurchaseReturn } from './purchaseApi.js';

const emptyItem = () => ({
  description: '',
  qty: 1,
  rate: 0,
  amount: 0,
  uom: '',
  accountHead: ''
});

const inputCls =
  'w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15';

export default function PurchaseReturnFormModal({ open, onClose, onSaved }) {
  const [supplierName, setSupplierName] = useState('');
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [billReferenceNumber, setBillReferenceNumber] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [roundOff, setRoundOff] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  if (!open) return null;

  const updateItem = (idx, patch) => {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...patch };
      const q = Number(next[idx].qty || 0);
      const rt = Number(next[idx].rate || 0);
      next[idx].amount = Math.round(q * rt * 100) / 100;
      return next;
    });
  };

  const removeRow = (idx) => {
    setItems((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length ? next : [emptyItem()];
    });
  };

  const totalAmount = items.reduce((s, r) => s + Number(r.amount || 0), 0);
  const taxableAmount = Math.max(0, totalAmount - Number(discount || 0));
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;
  const estimatedGrandTotal = Math.max(0, taxableAmount + taxAmount + Number(roundOff || 0));

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!billReferenceNumber.trim()) {
      setErr('Bill reference number is required.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      await createPurchaseReturn({
        supplierName: supplierName.trim(),
        billDate,
        billReferenceNumber: billReferenceNumber.trim(),
        paymentMethod,
        paymentStatus,
        discount: Number(discount || 0),
        taxRate: Number(taxRate || 0),
        roundOff: Number(roundOff || 0),
        remarks: remarks.trim(),
        items: items.map((r) => ({
          description: r.description,
          qty: Number(r.qty || 0),
          rate: Number(r.rate || 0),
          amount: Number(r.amount || 0),
          uom: r.uom,
          accountHead: r.accountHead
        }))
      });
      onSaved?.();
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Failed to save purchase return');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <RotateCw size={18} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 m-0">
                Purchase Return (Debit Note)
              </h3>
              <p className="text-xs text-slate-400 m-0">Record supplier return items and adjustment</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {err && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertCircle size={15} className="shrink-0" />
              <span>{err}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Supplier</label>
              <input
                className={inputCls}
                placeholder="Supplier name"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bill Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                className={inputCls}
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bill Reference No. <span className="text-rose-500">*</span>
              </label>
              <input
                required
                className={inputCls}
                placeholder="e.g. BILL-204"
                value={billReferenceNumber}
                onChange={(e) => setBillReferenceNumber(e.target.value)}
              />
            </div>
          </div>

          {/* Returned Items */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Returned Items ({items.length})
              </span>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, emptyItem()])}
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                <Plus size={13} /> Add Row
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {items.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-slate-200/70"
                >
                  <div className="col-span-12 sm:col-span-4">
                    <input
                      className={inputCls}
                      placeholder="Item description"
                      value={row.description}
                      onChange={(e) => updateItem(idx, { description: e.target.value })}
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min="0"
                      className={inputCls}
                      placeholder="Qty"
                      value={row.qty}
                      onChange={(e) => updateItem(idx, { qty: e.target.value })}
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className={inputCls}
                      placeholder="Rate"
                      value={row.rate}
                      onChange={(e) => updateItem(idx, { rate: e.target.value })}
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-1">
                    <input
                      className={inputCls}
                      placeholder="Unit"
                      value={row.uom}
                      onChange={(e) => updateItem(idx, { uom: e.target.value })}
                    />
                  </div>
                  <div className="col-span-9 sm:col-span-2 text-right text-xs font-extrabold text-slate-800 pr-1">
                    Rs {Number(row.amount || 0).toFixed(2)}
                  </div>
                  <div className="col-span-3 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Discount</label>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tax (%)</label>
              <input
                type="number"
                min="0"
                step="any"
                className={inputCls}
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Round Off</label>
              <input
                type="number"
                step="any"
                className={inputCls}
                value={roundOff}
                onChange={(e) => setRoundOff(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mode</label>
              <select
                className={inputCls}
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank">Bank</option>
                <option value="fonepay">Fonepay</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                className={inputCls}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
              >
                <option value="paid">Paid</option>
                <option value="unpaid_credit">Unpaid / Credit</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
            <textarea
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
              rows={2}
              placeholder="Optional return notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          <div className="rounded-xl bg-rose-50/70 border border-rose-200/80 p-3.5 flex flex-col gap-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-bold">Rs {totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax ({Number(taxRate || 0)}%)</span>
              <span className="font-bold">Rs {taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-rose-700 pt-1.5 mt-1 border-t border-rose-200">
              <span>Estimated Grand Total</span>
              <span>Rs {estimatedGrandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 h-9 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Purchase Return'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
