import React from 'react';
import {
  ShoppingBag,
  ChevronRight,
  User,
  Trash2,
  MapPin,
  Minus,
  Plus,
  Bike,
  ChevronDown,
  FileText,
  Phone,
  RotateCcw
} from 'lucide-react';

const AdminDeliveryCartPanel = ({
  items,
  cartQty,
  cartTotal,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  deliveryAddress,
  setDeliveryAddress,
  notes,
  setNotes,
  onSelectCustomer,
  staffOptions,
  assignedStaffId,
  onAssignStaff,
  assignedRiderId,
  onAssignRider,
  onResetDetails,
  onConfirm,
  onUpdateItemQuantity,
  onClearCart,
  onConfirmDisabled,
  onAddCustomItem
}) => {
  const selectedStaff = staffOptions.find((s) => s._id === assignedStaffId);
  const selectedRider = staffOptions.find((s) => s._id === assignedRiderId);
  const hasDetails = Boolean(
    customerName?.trim() ||
    customerPhone?.trim() ||
    deliveryAddress?.trim() ||
    notes?.trim() ||
    assignedStaffId ||
    assignedRiderId
  );
  const isConfirmDisabled = Boolean(onConfirmDisabled) || items.length === 0;

  const formatCurrency = (value) => `Rs ${Number(value || 0).toFixed(2)}`;

  return (
    <aside className="delivery-cart-panel bg-white border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="delivery-cart-top flex items-center justify-between p-4 bg-gray-50 border-b border-gray-100 shrink-0">
        <div className="flex flex-col gap-1">
          <div className="delivery-cart-kicker text-[10px] uppercase font-bold text-gray-500 tracking-wider">
            Checkout Panel
          </div>
          <h6 className="delivery-cart-title font-semibold text-gray-900 text-sm">Cart Items</h6>
        </div>
        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              className="delivery-cart-clear flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-gray-500 bg-white border border-gray-200 hover:bg-gray-100 hover:text-red-600 hover:border-red-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={items.length === 0}
              onClick={() => onClearCart?.()}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}
          {onAddCustomItem && (
            <button
              className="delivery-cart-add-custom flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm active:scale-95 transition"
              onClick={onAddCustomItem}
              title="Add custom item"
            >
              <span className="text-base font-black leading-none">+</span>
              <span>Add Custom Items</span>
            </button>
          )}
        </div>
      </div>

      <div className="delivery-cart-items flex-1 overflow-y-auto p-4 bg-gray-50/40">
        {items.length === 0 ? (
          <div className="delivery-cart-empty h-full flex flex-col items-center justify-center py-16 text-center">
            <ShoppingBag size={32} className="delivery-cart-empty-icon w-12 h-12 text-gray-300 mb-4" />
            <div className="delivery-cart-empty-title font-semibold text-gray-800 text-sm">
              No items added yet
            </div>
            <div className="delivery-cart-empty-text text-gray-500 text-xs mt-1 max-w-[240px]">
              Tap an item on the menu to add it to the cart.
            </div>
          </div>
        ) : (
          <div className="delivery-cart-item-list space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="delivery-cart-item bg-white border border-gray-100 rounded-xl shadow-sm p-3 flex items-center justify-between group hover:border-gray-200 transition">
                <div className="delivery-cart-item-info flex-1 min-w-0">
                  <span className="delivery-cart-item-name block text-sm font-semibold text-gray-800 truncate">
                    {item.menuItem?.name || 'Item'}
                  </span>
                  {item.variantName && (
                    <span className="delivery-cart-item-meta inline-block mt-1 px-1.5 py-0.5 text-[10px] font-bold bg-primary/10 text-primary rounded-md uppercase tracking-wide">
                      {item.variantName}
                    </span>
                  )}
                  {item.itemNote && (
                    <span className="delivery-cart-item-note block mt-1.5 text-xs text-gray-500">
                      {item.itemNote}
                    </span>
                  )}
                  {item.addOns?.length > 0 && <span className="block text-xs text-gray-500">Extras: {item.addOns.map((row) => row.name).join(', ')}</span>}
                  <span className="delivery-cart-item-price font-bold text-gray-900 text-sm">
                    {formatCurrency((item.priceAtOrderTime || 0) * (item.quantity || 0))}
                  </span>
                </div>
                <div className="delivery-cart-item-actions ml-3 shrink-0">
                  <div className="delivery-cart-qty-control flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                    <button
                      className="delivery-cart-qty-btn w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:bg-red-50 hover:text-red-600 shadow-sm transition active:scale-95"
                      type="button"
                      aria-label={`Decrease ${item.menuItem?.name || 'item'} quantity`}
                      onClick={() => onUpdateItemQuantity(idx, item.quantity - 1)}
                    >
                      {item.quantity === 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                    </button>
                    <span className="delivery-cart-qty-value w-6 text-center text-xs font-extrabold text-gray-800">
                      {item.quantity}
                    </span>
                    <button
                      className="delivery-cart-qty-btn w-6 h-6 flex items-center justify-center rounded-md bg-white text-gray-600 hover:bg-primary hover:text-white shadow-sm transition active:scale-95"
                      type="button"
                      aria-label={`Increase ${item.menuItem?.name || 'item'} quantity`}
                      onClick={() => onUpdateItemQuantity(idx, item.quantity + 1)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="delivery-cart-total-row mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700">Total ({cartQty} items)</span>
              <span className="text-base font-extrabold text-primary">{formatCurrency(cartTotal)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="delivery-customer-section border-t border-gray-100 bg-white shadow-inner p-4 shrink-0">
        <div className="delivery-customer-section-head flex items-center justify-between mb-3">
          <h6 className="delivery-customer-title font-semibold text-gray-900 text-sm">Customer Details</h6>
          <div className="delivery-customer-note text-[10px] uppercase font-bold text-gray-500 tracking-wider">
            Complete before dispatch
          </div>
        </div>

        <button className="delivery-select-customer-btn w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition mb-3" onClick={onSelectCustomer}>
          <div className="delivery-select-customer-left flex items-center gap-2">
            <div className="delivery-select-customer-icon flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 text-primary">
              <User size={14} />
            </div>
            <span className="text-sm font-medium text-gray-800 truncate">Select Existing Customer</span>
          </div>
          <ChevronRight size={14} className="text-gray-400 shrink-0" />
        </button>

        <div className="delivery-manual-note mb-3 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
          Or add details manually
        </div>

        <div className="delivery-form-group mb-3">
          <label className="delivery-form-label block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wider">
            Customer Name
          </label>
          <input
            type="text"
            className="delivery-form-input w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
            placeholder="Enter customer name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>

        <div className="delivery-form-group mb-3">
          <label className="delivery-form-label block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wider">
            Phone Number
          </label>
          <div className="delivery-phone-row flex items-center gap-2">
            <div className="delivery-phone-prefix flex items-center gap-1 px-2 h-9 rounded-lg bg-gray-100 border border-gray-200 border-r-0 rounded-l-lg text-gray-600 text-sm">
              <Phone size={13} />
              <span>+977</span>
              <ChevronDown size={12} className="text-gray-400" />
            </div>
            <input
              type="tel"
              inputMode="numeric"
              className="delivery-form-input delivery-phone-input flex-1 px-3 py-2 text-sm border-t border-b border-r border-gray-200 rounded-none rounded-r-lg focus:ring-0 focus:border-transparent bg-transparent outline-none"
              placeholder="98XXXXXXXX"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
          </div>
        </div>

        <div className="delivery-form-group mb-3">
          <label className="delivery-form-label block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wider">
            Delivery Address
          </label>
          <div className="delivery-input-icon-wrap relative">
            <input
              type="text"
              className="delivery-form-input w-full px-3 py-2 text-sm border border-gray-200 rounded-lg pl-9 focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
              placeholder="Enter delivery address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />
            <div className="delivery-input-icon absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <MapPin size={14} />
            </div>
          </div>
        </div>

        <div className="delivery-form-group mb-4">
          <label className="delivery-form-label block text-[11px] font-bold text-gray-600 mb-1 uppercase tracking-wider">
            Notes
          </label>
          <div className="delivery-input-icon-wrap relative">
            <textarea
              className="delivery-form-input delivery-form-textarea w-full px-3 py-2 text-sm border border-gray-200 rounded-lg pl-9 focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none h-16 resize-none"
              placeholder="Add delivery notes or landmark details"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="delivery-input-icon delivery-input-icon-top absolute right-3 top-2 text-gray-400">
              <FileText size={14} />
            </div>
          </div>
        </div>

        <div className="delivery-assignment-grid grid grid-cols-2 gap-3 mb-4">
          <div className="dropdown">
            <button
              className="delivery-assign-btn w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-800 transition"
              data-bs-toggle="dropdown"
            >
              <div className="delivery-assign-btn-main flex items-center gap-2">
                <User size={14} className="text-gray-500" />
                <span className="truncate">{selectedStaff?.name || 'Assign Staff'}</span>
              </div>
              <ChevronRight size={14} className="text-gray-400 shrink-0" />
            </button>
            <ul className="dropdown-menu absolute left-0 right-0 mt-2 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg z-50">
              <li>
                <button className="dropdown-item small text-muted px-3 py-2 text-gray-500 text-sm hover:bg-gray-50 w-full text-left" onClick={() => onAssignStaff('')}>
                  Unassigned (Staff)
                </button>
              </li>
              {staffOptions.map((staff) => (
                <li key={staff._id}>
                  <button className="dropdown-item small fw-bold px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/5 w-full text-left" onClick={() => onAssignStaff(staff._id)}>
                    {staff.name} ({staff.role})
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="dropdown">
            <button className="delivery-assign-btn w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-800 transition" data-bs-toggle="dropdown">
              <div className="delivery-assign-btn-main flex items-center gap-2">
                <Bike size={14} className="text-gray-500" />
                <span className="truncate">{selectedRider?.name || 'Assign Rider'}</span>
              </div>
              <ChevronRight size={14} className="text-gray-400 shrink-0" />
            </button>
            <ul className="dropdown-menu absolute left-0 right-0 mt-2 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg z-50">
              <li>
                <button className="dropdown-item small text-muted px-3 py-2 text-gray-500 text-sm hover:bg-gray-50 w-full text-left" onClick={() => onAssignRider('')}>
                  Unassigned (Rider)
                </button>
              </li>
              {staffOptions.map((staff) => (
                <li key={staff._id}>
                  <button className="dropdown-item small fw-bold px-3 py-2 text-sm font-semibold text-primary hover:bg-primary/5 w-full text-left" onClick={() => onAssignRider(staff._id)}>
                    {staff.name} ({staff.role})
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="delivery-action-bar flex justify-between gap-3 pt-3 border-t border-gray-100">
          <button className="delivery-secondary-btn flex-1 py-2.5 px-3 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold text-sm hover:bg-gray-50 hover:border-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed" type="button" disabled={!hasDetails} onClick={onResetDetails}>
            <RotateCcw size={15} className="mr-1.5" />
            <span>Reset Details</span>
          </button>
          <button className="delivery-primary-btn flex-1 py-2.5 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed" type="button" onClick={onConfirm} disabled={isConfirmDisabled}>
            Confirm Order
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminDeliveryCartPanel;
