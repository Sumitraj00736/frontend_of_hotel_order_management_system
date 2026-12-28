import { getOrderItemKey, getAddOnLabel } from '../../../../utils/orders/addOns.js';
import React, { useState } from 'react';
import {
  User, Users, ReceiptText, Trash2, ChevronRight,
  Minus, Plus, ChevronDown, ShoppingBag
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
  onAddCustomItem
}) => {
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const selectedStaff = staffOptions?.find(s => s._id === assignedStaffId);
  const isConfirmDisabled = confirmDisabled || items.length === 0;

  const formatCurrency = (value) => `Rs ${Number(value || 0).toFixed(2)}`;

  return (
    <>
      <aside className={`h-full flex flex-col ${isMobileCartOpen ? 'fixed inset-0 z-50 bg-white' : ''}`}>
        <div className="bg-white rounded-xl shadow-md border border-gray-100 flex flex-col h-full overflow-hidden">

          {/* Mobile Back Header */}
          <div
            className="flex items-center gap-2 p-3 bg-gray-50 border-b border-gray-100 font-semibold cursor-pointer md:hidden"
            onClick={() => setIsMobileCartOpen(false)}
          >
            <ChevronDown size={20} className="text-gray-600" />
            <span className="text-sm text-gray-700">Back to Menu</span>
          </div>

          {/* Desktop Header */}
          <header className="p-4 flex justify-between items-center border-b border-gray-100 shrink-0 bg-white">
            <div className="flex items-center gap-2.5">
              <div className="bg-orange-50 text-primary p-2 rounded-lg flex items-center justify-center">
                <ReceiptText size={18} />
              </div>
              <h3 className="text-base font-bold text-gray-800">Order Details</h3>
            </div>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-red-500 transition px-2 py-1 rounded-md hover:bg-gray-100"
                  onClick={onClearCart}
                  aria-label="Clear Cart"
                >
                  <Trash2 size={14} />
                  <span>Clear</span>
                </button>
              )}
              {onAddCustomItem && (
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold shadow-sm transition active:scale-95"
                  onClick={onAddCustomItem}
                >
                  <span className="text-sm font-black">+</span>
                  <span>Add Custom Items</span>
                </button>
              )}
            </div>
          </header>

          {/* Quick Actions Row */}
          <div className="p-3 bg-gray-50/70 border-b border-gray-100 grid grid-cols-2 gap-2 shrink-0">
            <div className="relative">
              <button
                className={`w-full flex items-center justify-between gap-1.5 px-3 py-2 text-xs font-medium border rounded-xl bg-white hover:bg-gray-50 transition truncate ${
                  selectedStaff ? 'border-primary text-primary shadow-sm' : 'border-gray-200 text-gray-600'
                }`}
                onClick={onToggleStaffList}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <User size={14} className={selectedStaff ? 'text-primary' : 'text-gray-400'} />
                  <span className="truncate">{selectedStaff?.name || 'Assign Staff'}</span>
                </div>
                <ChevronRight size={13} className={`transform transition-transform shrink-0 ${showStaffList ? 'rotate-90' : ''}`} />
              </button>

              {showStaffList && (
                <ul className="absolute left-0 right-0 z-50 mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl">
                  <li className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100">Select Staff</li>
                  {staffOptions.map(s => (
                    <li
                      key={s._id}
                      className={`px-3 py-2 text-xs flex flex-col cursor-pointer transition border-b border-gray-50 last:border-0 hover:bg-primary/5 ${
                        assignedStaffId === s._id ? 'bg-primary/5 font-semibold text-primary' : 'text-gray-700'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAssignStaff?.(s._id);
                        onToggleStaffList?.();
                      }}
                    >
                      <span className="truncate font-medium">{s.name}</span>
                      {s.role && <span className="text-[10px] text-gray-400 mt-0.5">{s.role}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 bg-white rounded-xl text-gray-600 shadow-sm">
              <Users size={14} className="text-gray-400 shrink-0" />
              <input
                type="number"
                placeholder="Guests"
                min="1"
                className="w-full text-xs font-medium focus:outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Scrollable Items Area */}
          <div className="flex-1 overflow-y-auto p-3 min-h-0 bg-gray-50/50">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 rounded-full bg-orange-50 text-primary flex items-center justify-center mb-3 shadow-sm">
                  <ShoppingBag size={28} />
                </div>
                <p className="text-sm font-bold text-gray-800">No items added yet</p>
                <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Select dishes from the menu or add custom items to start this order.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((item, idx) => {
                  const menuId = item.menuItem?._id || item.menuItem;
                  const variantId = item.variantId || item.variant?._id || null;
                  const key = item._id || `${menuId}-${variantId}-${idx}`;

                  return (
                    <div
                      key={key}
                      className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-gray-200 transition group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-bold text-gray-800 leading-snug">
                            {item.menuItem?.name || 'Item'}
                          </span>
                          {item.variantName && (
                            <span className="inline-block self-start mt-1 px-1.5 py-0.5 text-[10px] font-bold bg-primary/10 text-primary rounded-md uppercase tracking-wide">
                              {item.variantName}
                            </span>
                          )}
                          {getAddOnLabel(item) && <span className="text-xs text-slate-500">Extras: {getAddOnLabel(item)}</span>}
                          <span className="text-xs font-semibold text-gray-500 mt-1">
                            {formatCurrency(item.priceAtOrderTime)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-lg shrink-0">
                          <button
                            onClick={() => onUpdateItemQuantity?.(menuId, variantId, (item.quantity || 1) - 1, getOrderItemKey(item))}
                            className="w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 shadow-sm transition active:scale-95"
                          >
                            {item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
                          </button>
                          <span className="w-6 text-center text-xs font-extrabold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateItemQuantity?.(menuId, variantId, (item.quantity || 1) + 1, getOrderItemKey(item))}
                            className="w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:bg-primary hover:text-white shadow-sm transition active:scale-95"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 mt-2.5 pt-2 border-t border-gray-50">
                        <input
                          className="flex-1 min-w-0 bg-transparent text-xs text-gray-600 placeholder-gray-300 focus:outline-none"
                          placeholder="Add special instructions or note..."
                          defaultValue={item.itemNote || ''}
                          onBlur={(e) => onUpdateItemNote?.(menuId, variantId, e.target.value, getOrderItemKey(item))}
                        />
                        <span className="text-xs font-extrabold text-gray-900 shrink-0">
                          {formatCurrency((item.priceAtOrderTime || 0) * (item.quantity || 1))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Section */}
          <footer className="p-4 border-t border-gray-100 bg-white shrink-0 shadow-lg">
            <div className="space-y-1.5 mb-3.5">
              <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
                <span>Total Items</span>
                <span className="font-bold text-gray-800">{cartQty}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-gray-800">
                <span>Total Amount</span>
                <span className="text-base font-extrabold text-primary">{formatCurrency(cartTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                className="py-2.5 px-3 text-xs font-bold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition active:scale-98 disabled:opacity-50"
                onClick={() => onConfirm?.({ print: true })}
                disabled={items.length === 0}
              >
                Confirm & Print
              </button>
              <button
                className="py-2.5 px-3 text-xs font-bold text-white bg-primary rounded-xl hover:bg-primary-hover shadow-md hover:shadow-lg transition active:scale-98 disabled:opacity-50"
                onClick={() => onConfirm?.({ print: false })}
                disabled={isConfirmDisabled}
              >
                {confirmLabel}
              </button>
            </div>
          </footer>
        </div>
      </aside>

      {/* Mobile Floating Action Button */}
      {!isMobileCartOpen && cartQty > 0 && (
        <div
          className="fixed bottom-4 left-4 right-4 z-40 bg-primary text-white p-3.5 rounded-xl shadow-xl flex items-center justify-between cursor-pointer animate-bounce hover:bg-primary-hover md:hidden"
          onClick={() => setIsMobileCartOpen(true)}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} />
            <span className="text-sm font-bold">{cartQty} Items • {formatCurrency(cartTotal)}</span>
          </div>
          <div className="flex items-center gap-0.5 text-xs font-bold uppercase tracking-wider">
            <span>View Cart</span>
            <ChevronRight size={16} />
          </div>
        </div>
      )}
    </>
  );
};

export default CartPanel;
