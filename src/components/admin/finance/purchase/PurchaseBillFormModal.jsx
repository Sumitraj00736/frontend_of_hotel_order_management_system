import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Calendar,
  Hash,
  User,
  CreditCard,
  FileText,
  Calculator,
  ChevronDown,
  ShoppingCart,
  AlertCircle
} from 'lucide-react';
import { createPurchase } from './purchaseApi.js';
import api from '../../../../api/client.js';

const emptyItem = () => ({
  ingredientId: '',
  name: '',
  qty: 1,
  rate: 0,
  amount: 0,
  uom: '',
  accountHead: '',
  description: ''
});

const inputCls =
  'w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all';

export default function PurchaseBillFormModal({ open, onClose, onSaved }) {
  const [supplierId, setSupplierId] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [billReferenceNumber, setBillReferenceNumber] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [taxRate, setTaxRate] = useState(0);
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState('amount');
  const [roundOff, setRoundOff] = useState(0);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const [suppliers, setSuppliers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [supplierSearch, setSupplierSearch] = useState('');
  const [showSupplierDrop, setShowSupplierDrop] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.get('/api/suppliers').then((r) => setSuppliers(r.data.suppliers || [])).catch(() => {});
    api.get('/api/inventory/ingredients').then((r) => setIngredients(r.data || [])).catch(() => {});
  }, [open]);

  if (!open) return null;

  const recalcAmount = (row) => {
    const q = Number(row.qty || 0);
    const r = Number(row.rate || 0);
    return Math.round(q * r * 100) / 100;
  };

  const updateItem = (idx, patch) => {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...patch };
      if (patch.ingredientId) {
        const ing = ingredients.find((i) => i._id === patch.ingredientId);
        if (ing) {
          next[idx].name = ing.name;
          next[idx].uom = ing.unit;
          next[idx].rate = ing.defaultPrice || next[idx].rate;
        }
      }
      if ('qty' in patch || 'rate' in patch || 'ingredientId' in patch) {
        next[idx].amount = recalcAmount(next[idx]);
      }
      return next;
    });
  };

  const removeItem = (idx) => {
    setItems((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length ? next : [emptyItem()];
    });
  };

  const totalAmount = items.reduce((s, r) => s + Number(r.amount || 0), 0);
  const discountAmount =
    discountType === 'percent'
      ? Math.min(totalAmount, (totalAmount * Number(discountValue || 0)) / 100)
      : Math.min(totalAmount, Number(discountValue || 0));
  const taxableAmount = Math.max(0, totalAmount - discountAmount);
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;
  const estimatedGrandTotal = Math.max(0, taxableAmount + taxAmount + Number(roundOff || 0));

  const filteredSuppliers = suppliers.filter(
    (s) => !supplierSearch || s.name.toLowerCase().includes(supplierSearch.toLowerCase())
  );

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await createPurchase({
        supplierId: supplierId || undefined,
        supplierName: supplierName || suppliers.find((s) => s._id === supplierId)?.name,
        billDate,
        billReferenceNumber,
        referenceNo: billReferenceNumber,
        title: 'Purchase',
        paymentMethod,
        paymentStatus,
        paidAt: billDate,
        taxRate: Number(taxRate || 0),
        discountType,
        discountValue: Number(discountValue || 0),
        roundOff: Number(roundOff || 0),
        note,
        items: items.map((r) => ({
          ingredientId: r.ingredientId || undefined,
          name: r.name || 'Item',
          qty: Number(r.qty || 0),
          rate: Number(r.rate || 0),
          amount: Number(r.amount || 0),
          uom: r.uom,
          accountHead: r.accountHead,
          description: r.description
        }))
      });
      onSaved?.();
      onClose();
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Failed to save purchase bill');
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
        className="w-full sm:max-w-4xl max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <ShoppingCart size={19} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 m-0">Add Purchase Bill</h3>
              <p className="text-xs text-slate-400 m-0">Create a new inventory purchase & stock entry</p>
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

        {/* Body */}
        <form onSubmit={handleSave} className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 flex flex-col gap-4">
          {err && (
            <div className="shrink-0 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertCircle size={15} className="shrink-0" />
              <span>{err}</span>
            </div>
          )}

          {/* Top Meta */}
          <div className="shrink-0 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                <User size={12} className="text-slate-400" /> Supplier Name
              </label>
              <input
                className={inputCls}
                value={supplierId ? (suppliers.find((s) => s._id === supplierId)?.name || supplierName) : supplierSearch}
                placeholder="Search or type supplier..."
                onChange={(e) => {
                  setSupplierSearch(e.target.value);
                  setSupplierId('');
                  setSupplierName(e.target.value);
                  setShowSupplierDrop(true);
                }}
                onFocus={() => setShowSupplierDrop(true)}
                onBlur={() => setTimeout(() => setShowSupplierDrop(false), 150)}
              />
              {showSupplierDrop && filteredSuppliers.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {filteredSuppliers.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      className="w-full text-left px-3 py-2 hover:bg-orange-50 transition-colors"
                      onMouseDown={() => {
                        setSupplierId(s._id);
                        setSupplierName(s.name);
                        setSupplierSearch('');
                        setShowSupplierDrop(false);
                      }}
                    >
                      <div className="text-xs font-bold text-slate-800">{s.name}</div>
                      {s.phone && <div className="text-[11px] text-slate-400">{s.phone}</div>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                <Calendar size={12} className="text-slate-400" /> Bill Date
              </label>
              <input
                type="date"
                className={inputCls}
                value={billDate}
                onChange={(e) => setBillDate(e.target.value)}
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                <Hash size={12} className="text-slate-400" /> Bill Reference
              </label>
              <input
                className={inputCls}
                placeholder="INV-001"
                value={billReferenceNumber}
                onChange={(e) => setBillReferenceNumber(e.target.value)}
              />
            </div>
          </div>

          {/* Items Section */}
          <div className="shrink-0 rounded-2xl border border-slate-200/80 bg-slate-50/50 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-200/70 bg-slate-50 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Purchase Items ({items.length})
              </span>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, emptyItem()])}
                className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100"
              >
                <Plus size={13} /> Add Item
              </button>
            </div>

            {/* Mobile Item Cards */}
            <div className="md:hidden p-3 flex flex-col gap-3 max-h-72 overflow-y-auto">
              {items.map((row, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">Item #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <select
                    className={inputCls}
                    value={row.ingredientId}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '__manual__') updateItem(idx, { ingredientId: '', name: '' });
                      else updateItem(idx, { ingredientId: val });
                    }}
                  >
                    <option value="">— Select ingredient —</option>
                    {ingredients.map((ing) => (
                      <option key={ing._id} value={ing._id}>
                        {ing.name} ({ing.unit})
                      </option>
                    ))}
                    <option value="__manual__">✏ Type manually</option>
                  </select>
                  {!row.ingredientId && (
                    <input
                      className={inputCls}
                      value={row.name}
                      placeholder="Type item name..."
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                    />
                  )}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Qty</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={row.qty}
                        onChange={(e) => updateItem(idx, { qty: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-0.5">UOM</label>
                      <input
                        className={inputCls}
                        value={row.uom}
                        placeholder="kg/ltr"
                        onChange={(e) => updateItem(idx, { uom: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Rate</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={row.rate}
                        onChange={(e) => updateItem(idx, { rate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                    <span className="text-slate-400 font-semibold">Line Total</span>
                    <span className="font-extrabold text-slate-900">Rs {Number(row.amount || 0).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-auto max-h-64">
              <table className="w-full text-xs">
                <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200/70">
                  <tr>
                    <th className="px-3 py-2.5 text-center w-10">#</th>
                    <th className="px-3 py-2.5 text-left min-w-[210px]">Item / Ingredient</th>
                    <th className="px-3 py-2.5 text-right w-24">Qty</th>
                    <th className="px-3 py-2.5 text-center w-20">UOM</th>
                    <th className="px-3 py-2.5 text-right w-28">Rate</th>
                    <th className="px-3 py-2.5 text-right w-24">Amount</th>
                    <th className="px-3 py-2.5 text-left w-32">Account</th>
                    <th className="px-3 py-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 bg-white">
                  {items.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-center text-slate-400 font-semibold">{idx + 1}</td>
                      <td className="px-3 py-2">
                        <div className="flex flex-col gap-1.5">
                          <div className="relative">
                            <select
                              className={`${inputCls} pr-7 appearance-none`}
                              value={row.ingredientId}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '__manual__') updateItem(idx, { ingredientId: '', name: '' });
                                else updateItem(idx, { ingredientId: val });
                              }}
                            >
                              <option value="">— Select ingredient —</option>
                              {ingredients.map((ing) => (
                                <option key={ing._id} value={ing._id}>
                                  {ing.name} ({ing.unit})
                                </option>
                              ))}
                              <option value="__manual__">✏ Type manually</option>
                            </select>
                            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                          {!row.ingredientId && (
                            <input
                              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs"
                              value={row.name}
                              placeholder="Type item name..."
                              onChange={(e) => updateItem(idx, { name: e.target.value })}
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          className={`${inputCls} text-right`}
                          value={row.qty}
                          onChange={(e) => updateItem(idx, { qty: e.target.value })}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          className={`${inputCls} text-center`}
                          value={row.uom}
                          placeholder="kg"
                          onChange={(e) => updateItem(idx, { uom: e.target.value })}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          className={`${inputCls} text-right`}
                          value={row.rate}
                          onChange={(e) => updateItem(idx, { rate: e.target.value })}
                        />
                      </td>
                      <td className="px-3 py-2 text-right font-extrabold text-slate-900">
                        {Number(row.amount || 0).toFixed(2)}
                      </td>
                      <td className="px-2 py-2">
                        <input
                          className={inputCls}
                          value={row.accountHead}
                          placeholder="Account..."
                          onChange={(e) => updateItem(idx, { accountHead: e.target.value })}
                        />
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="w-7 h-7 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, emptyItem()])}
                className="w-full h-9 rounded-xl border border-dashed border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus size={14} /> Add Another Item
              </button>
            </div>
          </div>

          {/* Bottom Split: Payment Options & Summary */}
          <div className="shrink-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <CreditCard size={12} className="text-slate-400" /> Payment Mode
                  </label>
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
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1">
                    <FileText size={12} className="text-slate-400" /> Status
                  </label>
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount Type</label>
                  <select
                    className={inputCls}
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                  >
                    <option value="amount">Fixed (Rs)</option>
                    <option value="percent">Percent (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tax (%)</label>
                  <input
                    type="number"
                    className={inputCls}
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Remarks / Notes</label>
                <textarea
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Additional information about this purchase..."
                />
              </div>
            </div>

            {/* Dark Payment Summary Card */}
            <div className="lg:col-span-5 rounded-2xl bg-slate-900 text-white p-5 shadow-lg flex flex-col gap-3">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
                <Calculator size={17} className="text-amber-400" />
                <h4 className="text-sm font-extrabold m-0">Payment Summary</h4>
              </div>

              <div className="flex flex-col gap-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">Rs {totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Discount {discountType === 'percent' ? `(${discountValue}%)` : ''}</span>
                  <span className="font-bold text-rose-400">- Rs {discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-bold text-white">+ Rs {taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>Round Off</span>
                  <input
                    type="number"
                    className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-right text-xs text-white outline-none focus:border-amber-400"
                    value={roundOff}
                    onChange={(e) => setRoundOff(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-3 mt-1 border-t border-slate-700 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-200">Grand Total</span>
                <span className="text-xl font-extrabold text-amber-400">
                  Rs {estimatedGrandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="shrink-0 flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 disabled:opacity-50"
            >
              {saving ? 'Processing...' : 'Complete Purchase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
