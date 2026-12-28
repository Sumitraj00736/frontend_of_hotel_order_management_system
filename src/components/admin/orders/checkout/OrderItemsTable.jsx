import { getOrderItemKey, getAddOnLabel } from '../../../../utils/orders/addOns.js';
import React from 'react';
import { Minus, Plus, X } from 'lucide-react';

const OrderItemsTable = ({
  items,
  onQtyChange,
  onToggleComplimentary,
  onRemove,
  isPaid
}) => {
  return (
    <div className="rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      {/* Mobile Card List */}
      <div className="sm:hidden divide-y divide-gray-100">
        {items.map((item, idx) => {
          const menuId = item.menuItem?._id || item.menuItem;
          const variantId = item.variantId || item.variant?._id || null;
          const currentQty = item.quantity;
          const isComplimentary = Boolean(item.isComplimentary);
          const lineTotal = isComplimentary
            ? 0
            : (item.priceAtOrderTime || 0) * (currentQty || 1);

          return (
            <div
              key={item._id || `${menuId}-${variantId || 'base'}-${idx}`}
              className={`p-3 flex flex-col gap-2 ${isComplimentary ? 'opacity-65 bg-gray-50/50' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-gray-800 leading-snug">
                    <span className="text-gray-400 mr-1.5 text-xs">#{idx + 1}</span>
                    {item.menuItem?.name || 'Item'}
                    {item.variantName ? (
                      <span className="text-xs text-gray-400 ml-1">({item.variantName})</span>
                    ) : null}
                  </div>
                  {getAddOnLabel(item) && <div className="text-xs text-slate-500">Extras: {getAddOnLabel(item)}</div>}
                  <div className="text-xs text-gray-500 mt-0.5">
                    Rate: Rs {item.priceAtOrderTime}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`font-bold text-sm ${isComplimentary ? 'text-green-600' : 'text-gray-900'}`}>
                    Rs {lineTotal.toFixed(2)}
                  </span>
                  {!isPaid && (
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => onRemove(menuId, variantId, getOrderItemKey(item))}
                      className="flex items-center justify-center w-6 h-6 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                {isPaid ? (
                  <span className="text-xs font-semibold text-gray-600">
                    Qty: {currentQty}
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQtyChange(menuId, variantId, currentQty - 1, getOrderItemKey(item))}
                      className="flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-600 hover:bg-primary hover:text-white transition"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-7 text-center text-xs font-bold text-gray-800">{currentQty}</span>
                    <button
                      type="button"
                      onClick={() => onQtyChange(menuId, variantId, currentQty + 1, getOrderItemKey(item))}
                      className="flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-600 hover:bg-primary hover:text-white transition"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                    isComplimentary
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-600 border border-gray-200'
                  }`}
                  onClick={() => !isPaid && onToggleComplimentary(menuId, variantId, getOrderItemKey(item))}
                  disabled={isPaid}
                >
                  {isComplimentary ? '✓ Complimentary' : 'Mark Comp'}
                </button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-400">
            No items added yet.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
            <tr>
              <th className="px-3 py-2 text-left w-8">#</th>
              <th className="px-3 py-2 text-left">Item</th>
              <th className="px-3 py-2 text-center w-28">QTY</th>
              <th className="px-3 py-2 text-right">Rate</th>
              <th className="px-3 py-2 text-center w-32">Discount</th>
              <th className="px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map((item, idx) => {
              const menuId = item.menuItem?._id || item.menuItem;
              const variantId = item.variantId || item.variant?._id || null;
              const currentQty = item.quantity;
              const isComplimentary = Boolean(item.isComplimentary);
              return (
                <tr
                  key={item._id || `${menuId}-${variantId || 'base'}-${idx}`}
                  className={`hover:bg-gray-50 transition ${isComplimentary ? 'opacity-60' : ''}`}
                >
                  <td className="px-3 py-2 text-gray-400">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-700">
                        {item.menuItem?.name || 'Item'}
                        {getAddOnLabel(item) && <span className="block text-xs text-slate-500">Extras: {getAddOnLabel(item)}</span>}
                        {item.variantName ? (
                          <span className="text-xs text-gray-400 ml-1">({item.variantName})</span>
                        ) : null}
                      </span>
                      {!isPaid && (
                        <button
                          onClick={() => onRemove(menuId, variantId, getOrderItemKey(item))}
                          className="flex items-center justify-center w-4 h-4 rounded-full bg-red-100 text-red-400 hover:bg-red-200 hover:text-red-600 transition"
                        >
                          <X size={10} />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    {isPaid ? (
                      <div className="flex justify-center">
                        <span className="font-semibold text-gray-700">{currentQty}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onQtyChange(menuId, variantId, currentQty - 1, getOrderItemKey(item))}
                          className="flex items-center justify-center w-6 h-6 rounded-md bg-gray-100 text-gray-500 hover:bg-primary hover:text-white transition"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-6 text-center font-semibold text-gray-700">{currentQty}</span>
                        <button
                          onClick={() => onQtyChange(menuId, variantId, currentQty + 1, getOrderItemKey(item))}
                          className="flex items-center justify-center w-6 h-6 rounded-md bg-gray-100 text-gray-500 hover:bg-primary hover:text-white transition"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-gray-600">
                    Rs {item.priceAtOrderTime}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      className={`px-2 py-0.5 rounded-full text-xs font-medium transition ${
                        isComplimentary
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-green-600 border border-gray-200'
                      }`}
                      onClick={() => !isPaid && onToggleComplimentary(menuId, variantId, getOrderItemKey(item))}
                      disabled={isPaid}
                    >
                      {isComplimentary ? '✓ Comp' : 'Mark Comp'}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-gray-700">
                    {isComplimentary
                      ? <span className="text-green-600 text-xs">Rs 0.00</span>
                      : `Rs ${((item.priceAtOrderTime || 0) * (currentQty || 1)).toFixed(2)}`}
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-gray-400">
                  No items added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderItemsTable;
