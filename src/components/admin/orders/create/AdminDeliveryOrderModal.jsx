import React, { useMemo, useState } from 'react';
import {
  Bike,
  Search,
  ChevronRight,
  Minus,
  Plus,
  Trash2,
  Star,
  ChevronDown,
  X,
  ShoppingBag,
  UserCheck
} from 'lucide-react';
import CustomizeDishModal from './CustomizeDishModal.jsx';

const getPlaceholder = (name) => (name ? name.charAt(0).toUpperCase() : '?');

const AdminDeliveryOrderModal = ({
  open,
  onClose,
  deliveryPlatform,
  menus = [],
  categories = [],
  staff = [],
  items = [],
  onAddItem,
  onUpdateItemQuantity,
  onClearCart,
  onConfirmDeliveryOrder,
  confirmDisabled = false,
  customers = []
}) => {
  const [addSearch, setAddSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Categories');
  const [customizeItem, setCustomizeItem] = useState(null);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [assignedRiderId, setAssignedRiderId] = useState('');

  const catMap = useMemo(
    () => new Map(categories.map((c) => [String(c._id), c.name])),
    [categories]
  );

  const menuCategories = useMemo(() => {
    const names = new Set();
    menus.forEach((m) => {
      const catId = m.category?._id || (typeof m.category === 'string' ? m.category : null);
      const label = m.category?.name || (catId ? catMap.get(String(catId)) : null) || m.categoryName || 'Uncategorized';
      if (label && label !== 'Uncategorized') names.add(label);
    });
    return ['All Categories', 'Recommended', ...Array.from(names)];
  }, [menus, catMap]);

  const filteredMenus = useMemo(() => {
    const q = addSearch.trim().toLowerCase();
    return menus.filter((m) => {
      const name = (m.name || '').toLowerCase();
      const catId = m.category?._id || (typeof m.category === 'string' ? m.category : null);
      const catName = m.category?.name || (catId ? catMap.get(String(catId)) : null) || m.categoryName || 'Uncategorized';

      if (activeCategory === 'Recommended' && !m.isRecommended) return false;
      if (activeCategory !== 'All Categories' && activeCategory !== 'Recommended' && catName !== activeCategory) return false;
      if (q && !name.includes(q)) return false;
      return true;
    });
  }, [menus, catMap, activeCategory, addSearch]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers.slice(0, 8);
    return customers
      .filter(
        (c) =>
          String(c.name || '').toLowerCase().includes(q) ||
          String(c.phone || '').toLowerCase().includes(q) ||
          String(c.address || '').toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [customers, customerSearch]);

  const cartQty = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
  const cartTotal = items.reduce((sum, i) => sum + (Number(i.priceAtOrderTime) || 0) * (Number(i.quantity) || 0), 0);

  const isFormValid =
    customerName.trim().length > 0 &&
    customerPhone.trim().length >= 7 &&
    deliveryAddress.trim().length > 0 &&
    items.length > 0;

  const handleConfirm = async () => {
    if (!isFormValid || confirmDisabled || submitting) return;
    setSubmitting(true);
    try {
      await onConfirmDeliveryOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryPlatform: deliveryPlatform || 'Direct Order',
        notes: notes.trim(),
        assignedStaffId,
        assignedRiderId
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[2000] bg-slate-900/50 flex items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-6xl h-full sm:h-[90vh] sm:rounded-md border border-slate-200 flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <header className="px-5 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-orange-600 text-white flex items-center justify-center shrink-0">
              <Bike size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-base font-bold text-slate-900">Delivery Order</h3>
                <span className="px-2 py-0.5 rounded bg-orange-50 border border-orange-200 text-[11px] font-semibold text-orange-700">
                  {deliveryPlatform || 'Direct Order'}
                </span>
              </div>
              <p className="m-0 text-xs text-slate-500">Select dishes and enter customer delivery details</p>
            </div>
          </div>
          <button
            type="button"
            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* MENU SECTION */}
          <section
            className={`flex-1 flex flex-col min-w-0 bg-slate-50 p-4 overflow-y-auto ${
              isMobileCartOpen ? 'hidden md:flex' : 'flex'
            }`}
          >
            {/* Search */}
            <div className="relative mb-3">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search for dishes..."
                value={addSearch}
                onChange={(e) => setAddSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded border border-slate-300 bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
              />
            </div>

            {/* Categories */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 shrink-0">
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                    activeCategory === cat
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'Recommended' && <Star size={12} />}
                  {cat}
                </button>
              ))}
            </div>

            {/* Dish Grid */}
            {filteredMenus.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-slate-400">
                <ShoppingBag size={28} className="mb-2 opacity-40" />
                <div className="text-sm font-semibold text-slate-600">No dishes match your filter</div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredMenus.map((item) => {
                  const isUnavailable = item.isAvailable === false;
                  const itemQty = items
                    .filter((i) => (i.menuItem?._id || i.menuItem) === item._id)
                    .reduce((s, i) => s + (Number(i.quantity) || 0), 0);
                  const hasCustom =
                    (item.variants?.length || 0) > 0 ||
                    (item.addOns || []).some((row) => row && typeof row === 'object' && row.active !== false);

                  return (
                    <div
                      key={item._id}
                      className={`bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col ${
                        isUnavailable ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="relative h-28 bg-slate-100 shrink-0">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg font-bold text-slate-400">
                            {getPlaceholder(item.name)}
                          </div>
                        )}
                        {itemQty > 0 && (
                          <span className="absolute top-2 right-2 min-w-[22px] h-[22px] px-1.5 rounded bg-orange-600 text-white text-[11px] font-bold flex items-center justify-center">
                            {itemQty}
                          </span>
                        )}
                        {isUnavailable && (
                          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-semibold">
                            Unavailable
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 flex flex-col flex-1 gap-1.5">
                        <div className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug" title={item.name}>
                          {item.name}
                        </div>
                        <div className="text-xs font-semibold text-slate-500 mt-auto">
                          Rs {Number(item.price || 0).toLocaleString()}
                        </div>
                        <button
                          type="button"
                          disabled={isUnavailable}
                          onClick={() =>
                            hasCustom
                              ? setCustomizeItem(item)
                              : onAddItem({ menuItem: item, quantity: 1, priceAtOrderTime: item.price })
                          }
                          className={`w-full py-1.5 rounded text-xs font-bold border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                            itemQty > 0
                              ? 'bg-orange-600 text-white border-orange-600 hover:bg-orange-700'
                              : 'bg-white text-orange-600 border-orange-500 hover:bg-orange-50'
                          }`}
                        >
                          {isUnavailable ? 'Unavailable' : itemQty > 0 ? 'Add More' : 'Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* CART SIDEBAR */}
          <aside
            className={`w-full md:w-[370px] border-l border-slate-200 bg-white flex flex-col shrink-0 ${
              isMobileCartOpen ? 'flex' : 'hidden md:flex'
            }`}
          >
            <button
              type="button"
              className="md:hidden flex items-center gap-1.5 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50"
              onClick={() => setIsMobileCartOpen(false)}
            >
              <ChevronDown size={15} className="rotate-90" />
              <span>Back to Menu</span>
            </button>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Order Summary */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h5 className="m-0 text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Order Summary ({cartQty})
                  </h5>
                  {items.length > 0 && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                      onClick={onClearCart}
                    >
                      <Trash2 size={12} /> Clear
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="py-6 text-center rounded border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">
                    Your cart is empty
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-md overflow-hidden">
                    {items.map((item, idx) => (
                      <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2 bg-white">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {item.menuItem?.name || 'Item'}
                          </div>
                          {(item.variantName || item.addOns?.length > 0 || item.itemNote) && (
                            <div className="text-[11px] text-slate-500 truncate">
                              {item.variantName && <span>{item.variantName}</span>}
                              {item.addOns?.length > 0 && (
                                <span>{item.variantName ? ' · ' : ''}{item.addOns.map((a) => a.name).join(', ')}</span>
                              )}
                              {item.itemNote && <span> · {item.itemNote}</span>}
                            </div>
                          )}
                          <div className="text-[11px] font-bold text-slate-700">
                            Rs {((Number(item.priceAtOrderTime) || 0) * (Number(item.quantity) || 0)).toLocaleString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded border border-slate-200 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateItemQuantity(idx, item.quantity - 1)}
                            className="w-6 h-6 rounded bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-slate-900">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateItemQuantity(idx, item.quantity + 1)}
                            className="w-6 h-6 rounded bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Customer Details */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <h5 className="m-0 text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Customer Details
                </h5>

                {/* Existing Customer Search with Working Dropdown */}
                <div className="relative">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search existing customer..."
                    value={customerSearch}
                    onFocus={() => setShowCustomerDropdown(true)}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setShowCustomerDropdown(true);
                    }}
                    className="w-full h-8 pl-8 pr-3 rounded border border-slate-300 bg-slate-50 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-orange-500"
                  />
                  {showCustomerDropdown && filteredCustomers.length > 0 && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowCustomerDropdown(false)} />
                      <div className="absolute left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-white border border-slate-200 rounded shadow-md z-20 divide-y divide-slate-100">
                        {filteredCustomers.map((c) => (
                          <button
                            key={c._id}
                            type="button"
                            onClick={() => {
                              setCustomerName(c.name || '');
                              setCustomerPhone(c.phone || '');
                              if (c.address) setDeliveryAddress(c.address);
                              setCustomerSearch(c.name || '');
                              setShowCustomerDropdown(false);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-orange-50 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 truncate">{c.name}</div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {c.phone || 'No phone'}{c.address ? ` · ${c.address}` : ''}
                              </div>
                            </div>
                            <UserCheck size={13} className="text-orange-600 shrink-0" />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <input
                  type="text"
                  className="w-full h-8 px-2.5 rounded border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                  placeholder="Customer Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />

                <input
                  type="tel"
                  className="w-full h-8 px-2.5 rounded border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                  placeholder="Phone Number * (min 7 digits)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />

                <textarea
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-orange-500 resize-none"
                  placeholder="Delivery Address *"
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />

                <input
                  type="text"
                  className="w-full h-8 px-2.5 rounded border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-orange-500"
                  placeholder="Delivery notes / landmark (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                {staff.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={assignedStaffId}
                      onChange={(e) => setAssignedStaffId(e.target.value)}
                      className="h-8 px-2 rounded border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:border-orange-500"
                    >
                      <option value="">Assign Staff</option>
                      {staff.map((s) => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                    <select
                      value={assignedRiderId}
                      onChange={(e) => setAssignedRiderId(e.target.value)}
                      className="h-8 px-2 rounded border border-slate-300 bg-white text-xs text-slate-700 focus:outline-none focus:border-orange-500"
                    >
                      <option value="">Assign Rider</option>
                      {staff.map((s) => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0 space-y-2.5">
              <div className="flex items-center justify-between text-sm font-bold text-slate-900">
                <span>Total Amount</span>
                <span className="tabular-nums">Rs {cartTotal.toLocaleString()}</span>
              </div>
              <button
                type="button"
                className="w-full py-2.5 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                disabled={!isFormValid || confirmDisabled || submitting}
                onClick={handleConfirm}
              >
                {submitting ? 'Placing Delivery Order...' : 'Place Delivery Order'}
              </button>
            </div>
          </aside>
        </div>

        {/* MOBILE FLOATING BUTTON */}
        {!isMobileCartOpen && cartQty > 0 && (
          <button
            type="button"
            className="md:hidden fixed bottom-4 left-4 right-4 z-30 flex items-center justify-between px-4 py-3 rounded bg-orange-600 text-white text-xs font-bold shadow-md"
            onClick={() => setIsMobileCartOpen(true)}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag size={16} />
              {cartQty} Items · Rs {cartTotal.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              View Cart <ChevronRight size={16} />
            </span>
          </button>
        )}
      </div>

      <CustomizeDishModal
        open={Boolean(customizeItem)}
        item={customizeItem}
        onClose={() => setCustomizeItem(null)}
        onAdd={onAddItem}
      />
    </div>
  );
};

export default AdminDeliveryOrderModal;
