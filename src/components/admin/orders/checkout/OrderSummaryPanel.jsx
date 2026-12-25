import React from 'react';

const formatRs = (value) => `Rs ${Number(value || 0).toFixed(2)}`;

const OrderSummaryPanel = ({
  subtotal = 0,
  discountType = 'amount',
  discount = 0,
  onDiscountTypeChange,
  onDiscountChange,
  taxRate = 0,
  onTaxRateChange,
  tipsAmount = 0,
  onTipsChange,
  tenderAmount = 0,
  onTenderAmountChange,
  total = 0,
}) => {
  const safeSubtotal = Number(subtotal || 0);
  const discountValue =
    discountType === 'percent'
      ? (safeSubtotal * Number(discount || 0)) / 100
      : Number(discount || 0);
  const taxableAmount = Math.max(0, safeSubtotal - discountValue);
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;
  const safeTips = Number(tipsAmount || 0);
  const safeTender = Number(tenderAmount || 0);
  const changeDue = Math.max(0, safeTender - total);
  const balanceDue = Math.max(0, total - safeTender);

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Calculation Rows */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-gray-500">Item Total</span>
          <span className="text-sm font-semibold text-gray-900 tabular-nums whitespace-nowrap">
            {formatRs(safeSubtotal)}
          </span>
        </div>

        {/* Discount */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-gray-500">Discount</span>
            <span className="text-xs font-semibold text-rose-600 tabular-nums whitespace-nowrap">
              {discountValue > 0 ? `− ${formatRs(discountValue)}` : formatRs(0)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 shrink-0">
              {[
                { value: 'amount', label: 'Rs' },
                { value: 'percent', label: '%' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onDiscountTypeChange?.(opt.value)}
                  className={`px-2 py-1 text-[11px] font-bold rounded-md transition cursor-pointer ${
                    discountType === opt.value
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="0"
              placeholder="0"
              className="flex-1 min-w-0 h-8 text-xs font-semibold text-gray-800 border border-gray-200 rounded-lg px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary text-right tabular-nums"
              value={discount}
              onChange={(e) => onDiscountChange?.(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-gray-200">
          <span className="text-xs font-medium text-gray-500">Taxable Amount</span>
          <span className="text-xs font-semibold text-gray-700 tabular-nums whitespace-nowrap">
            {formatRs(taxableAmount)}
          </span>
        </div>

        {/* Tax & Tips side by side */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label className="font-medium text-gray-500">Tax (%)</label>
              <span className="font-semibold text-amber-600 tabular-nums whitespace-nowrap">
                {taxAmount > 0 ? `+${taxAmount.toFixed(2)}` : '0.00'}
              </span>
            </div>
            <input
              type="number"
              min="0"
              max="100"
              placeholder="0"
              className="w-full h-8 text-xs font-semibold text-gray-800 border border-gray-200 rounded-lg px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary text-right tabular-nums"
              value={taxRate}
              onChange={(e) => onTaxRateChange?.(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label className="font-medium text-gray-500">Tips (Rs)</label>
              <span className="font-semibold text-gray-600 tabular-nums whitespace-nowrap">
                {safeTips > 0 ? `+${safeTips.toFixed(2)}` : '0.00'}
              </span>
            </div>
            <input
              type="number"
              min="0"
              placeholder="0"
              className="w-full h-8 text-xs font-semibold text-gray-800 border border-gray-200 rounded-lg px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary text-right tabular-nums"
              value={tipsAmount}
              onChange={(e) => onTipsChange?.(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Total Payable Highlight */}
      <div className="px-4 py-3 bg-orange-50/70 border-y border-orange-100 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-gray-900">Total Payable</span>
        <span className="text-lg font-extrabold text-primary tabular-nums whitespace-nowrap">
          {formatRs(total)}
        </span>
      </div>

      {/* Tender & Change */}
      <div className="p-4 space-y-2.5 bg-gray-50/50">
        <div className="flex items-center justify-between gap-3">
          <label className="text-xs font-semibold text-gray-700 whitespace-nowrap">
            Tendered (Rs)
          </label>
          <input
            type="number"
            min="0"
            placeholder="0.00"
            className="w-28 h-8 text-xs font-bold text-gray-900 border border-gray-200 rounded-lg px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary text-right tabular-nums"
            value={tenderAmount}
            onChange={(e) => onTenderAmountChange?.(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-gray-500">
            {safeTender > 0 && balanceDue > 0 ? 'Balance Due' : 'Change Due'}
          </span>
          <span
            className={`font-bold tabular-nums whitespace-nowrap ${
              safeTender > 0 && balanceDue > 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {safeTender > 0 && balanceDue > 0 ? formatRs(balanceDue) : formatRs(changeDue)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummaryPanel;
