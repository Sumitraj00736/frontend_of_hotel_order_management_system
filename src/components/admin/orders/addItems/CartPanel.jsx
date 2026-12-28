import { getOrderItemKey, getAddOnLabel } from '../../../../utils/orders/addOns.js';

import React, { useState } from 'react';
import {
  User, Users, ReceiptText, Trash2, ChevronRight,
  Minus, Plus, ChevronDown, ShoppingCart,
  ClipboardList, Package, X, MessageSquare
} from 'lucide-react';

const CartPanel = ({
  items = [],
  cartQty = 0,
  cartTotal = 0,
  assignedStaffId,
  staffOptions = [],
  showStaffList,
  onToggleStaffList,
  onAssignStaff,
  onUpdateItemQuantity,
  onUpdateItemNote,
  onClearCart,
  onConfirm,
  confirmLabel = 'Confirm Order',
  confirmDisabled = false,
  isSaving = false
}) => {
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const selectedStaff = staffOptions?.find(
    s => s._id === assignedStaffId
  );

  const isConfirmDisabled = confirmDisabled || items.length === 0;

  const formatCurrency = (value) =>
    `Rs ${Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  return (
    <>
      <aside
        className={`h-full min-w-0 ${isMobileCartOpen
            ? 'fixed inset-0 z-50 bg-gray-100 p-2'
            : ''
          }`}
      >
        <div className="h-full flex flex-col bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

          {/* Header */}
          <header className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-orange-50 text-primary flex items-center justify-center">
                <ReceiptText size={18} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-800">
                  Order Details
                </h3>
                <p className="text-[10px] text-gray-400">
                  Manage your current order
                </p>
              </div>

              <span className="ml-1 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-bold">
                {cartQty}
              </span>
            </div>

            <button
              onClick={onClearCart}
              disabled={isSaving || items.length === 0}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <Trash2 size={13} />
              Clear
            </button>
          </header>

          {/* Mobile Back */}
          <button
            onClick={() => setIsMobileCartOpen(false)}
            className="md:hidden flex items-center gap-2 px-3 py-2 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-600"
          >
            <ChevronDown size={16} />
            Back to Menu
          </button>

          {/* Staff & Guest Controls */}
          <section className="p-3 bg-gray-50/70 border-b border-gray-100 shrink-0">
            <div className="grid grid-cols-2 gap-2">

              {/* Staff Selection */}
              <div className="relative min-w-0">
                <button
                  onClick={onToggleStaffList}
                  className={`w-full h-10 flex items-center gap-2 px-2.5 rounded-lg border bg-white transition ${selectedStaff
                      ? 'border-primary/40 text-primary'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                >
                  <User size={15} className="shrink-0" />

                  <span className="text-[11px] font-semibold truncate flex-1 text-left">
                    {selectedStaff?.name || 'Assign Staff'}
                  </span>

                  <ChevronDown
                    size={13}
                    className={`shrink-0 transition ${showStaffList ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {showStaffList && (
                  <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">

                    <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 border-b">
                      Select Staff
                    </div>

                    <ul className="max-h-48 overflow-y-auto">
                      {staffOptions.map(s => (
                        <li
                          key={s._id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onAssignStaff?.(s._id);
                            onToggleStaffList?.();
                          }}
                          className={`px-3 py-2.5 cursor-pointer border-b border-gray-50 last:border-0 hover:bg-orange-50 transition ${assignedStaffId === s._id
                              ? 'bg-orange-50 text-primary'
                              : 'text-gray-700'
                            }`}
                        >
                          <p className="text-xs font-semibold">
                            {s.name}
                          </p>
                          {s.role && (
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {s.role}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Guest Count */}
              <div className="h-10 flex items-center gap-2 px-2.5 rounded-lg border border-gray-200 bg-white">
                <Users size={15} className="text-gray-400 shrink-0" />

                <input
                  type="number"
                  placeholder="Guests"
                  min="1"
                  className="w-full min-w-0 text-[11px] font-semibold text-gray-700 placeholder:text-gray-400 focus:outline-none bg-transparent"
                />
              </div>
            </div>
          </section>

          {/* Cart Items */}
          <main className="flex-1 min-h-0 overflow-y-auto p-3 bg-gray-50/40">

            {items.length === 0 ? (
              <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-center">

                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                  <ShoppingCart size={27} className="text-gray-300" />
                </div>

                <h4 className="text-sm font-bold text-gray-700">
                  Your cart is empty
                </h4>

                <p className="text-[11px] text-gray-400 mt-1">
                  Select dishes from the menu to get started.
                </p>

              </div>
            ) : (
              <div className="space-y-2">

                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Added Items
                  </span>

                  <span className="text-[10px] font-medium text-gray-400">
                    {items.length} products
                  </span>
                </div>

                {items.map((item, idx) => {
                  const menuId =
                    item.menuItem?._id || item.menuItem;

                  const variantId =
                    item.variantId ||
                    item.variant?._id ||
                    null;

                  const quantity = item.quantity || 1;

                  const itemTotal =
                    (item.priceAtOrderTime || 0) * quantity;

                  return (
                    <div
                      key={
                        item._id ||
                        `${menuId}-${variantId}-${idx}`
                      }
                      className="group p-3 bg-white border border-gray-200 rounded-xl hover:border-primary/30 hover:shadow-sm transition"
                    >

                      {/* Item Details */}
                      <div className="flex items-start justify-between gap-2">

                        <div className="min-w-0 flex-1">

                          <h4 className="text-[12px] font-bold text-gray-800 leading-snug">
                            {item.menuItem?.name || 'Item'}
                          </h4>

                          {item.variantName && (
                            <span className="inline-flex mt-1 px-2 py-0.5 rounded-md bg-orange-50 text-primary text-[9px] font-bold uppercase">
                              {item.variantName}
                            </span>
                          )}

                          {getAddOnLabel(item) && <p className="text-xs text-slate-500">Extras: {getAddOnLabel(item)}</p>}
                          <p className="text-[10px] text-gray-400 mt-1">
                            {formatCurrency(item.priceAtOrderTime)} / unit
                          </p>
                        </div>

                        {/* Quantity */}
                        <div className="flex items-center gap-1 p-1 bg-gray-50 border border-gray-100 rounded-lg shrink-0">

                          <button
                            disabled={isSaving}
                            onClick={() =>
                              onUpdateItemQuantity?.(
                                menuId,
                                variantId,
                                quantity - 1, getOrderItemKey(item)
                              )
                            }
                            className="w-6 h-6 flex items-center justify-center rounded-md bg-white border border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200 disabled:opacity-40 disabled:cursor-not-allowed transition"
                          >
                            <Minus size={11} />
                          </button>

                          <span className="w-6 text-center text-[11px] font-bold text-gray-800">
                            {quantity}
                          </span>

                          <button
                            disabled={isSaving}
                            onClick={() =>
                              onUpdateItemQuantity?.(
                                menuId,
                                variantId,
                                quantity + 1, getOrderItemKey(item)
                              )
                            }
                            className="w-6 h-6 flex items-center justify-center rounded-md bg-white border border-gray-200 text-gray-500 hover:bg-primary hover:text-white hover:border-primary disabled:opacity-40 disabled:cursor-not-allowed transition"
                          >
                            <Plus size={11} />
                          </button>

                        </div>
                      </div>

                      {/* Notes & Total */}
                      <div className="flex items-center gap-2 mt-3 pt-2 border-t border-gray-100">

                        <MessageSquare
                          size={12}
                          className="text-gray-300 shrink-0"
                        />

                        <input
                          disabled={isSaving}
                          className="flex-1 min-w-0 text-[10px] text-gray-600 placeholder:text-gray-300 focus:outline-none bg-transparent disabled:opacity-50"
                          placeholder="Add special instructions..."
                          defaultValue={item.itemNote || ''}
                          onBlur={(e) =>
                            onUpdateItemNote?.(
                              menuId,
                              variantId,
                              e.target.value, getOrderItemKey(item)
                            )
                          }
                        />

                        <span className="text-[12px] font-bold text-gray-800 shrink-0">
                          {formatCurrency(itemTotal)}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </main>

          {/* Checkout Footer */}
          <footer className="bg-white border-t border-gray-200 p-4 shrink-0">

            {/* Summary */}
            <div className="space-y-2 mb-3">

              <div className="flex justify-between items-center text-[11px] text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Package size={13} />
                  Total Items
                </span>

                <span className="font-semibold text-gray-600">
                  {cartQty}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[13px] font-bold text-gray-800">
                  Total Amount
                </span>

                <span className="text-lg font-extrabold text-primary">
                  {formatCurrency(cartTotal)}
                </span>
              </div>

            </div>

            {/* Confirm Button */}
            <button
              onClick={() => onConfirm?.({ print: false })}
              disabled={isConfirmDisabled || isSaving}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-primary text-white text-xs font-bold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <ClipboardList size={16} />
              {isSaving ? 'Saving...' : confirmLabel}
              {!isConfirmDisabled && !isSaving && (
                <ChevronRight size={16} />
              )}
            </button>

            <p className="text-center text-[9px] text-gray-400 mt-2">
              Review your order before confirmation
            </p>

          </footer>
        </div>
      </aside>

      {/* Mobile Floating Cart */}
      {!isMobileCartOpen && cartQty > 0 && (
        <button
          onClick={() => setIsMobileCartOpen(true)}
          className="fixed bottom-4 left-4 right-4 z-40 bg-primary text-white px-4 py-3 rounded-xl shadow-xl flex items-center justify-between md:hidden hover:bg-primary-hover transition"
        >
          <div className="flex items-center gap-2">
            <ShoppingCart size={19} />

            <div className="text-left">
              <p className="text-xs font-bold">
                {cartQty} Items
              </p>
              <p className="text-[10px] opacity-80">
                {formatCurrency(cartTotal)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold">
            View Cart
            <ChevronRight size={16} />
          </div>
        </button>
      )}
    </>
  );
};

export default CartPanel;
