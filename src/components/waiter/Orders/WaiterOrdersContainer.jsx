import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  ChevronDown,
  X,
  ClipboardList,
  Plus,
  UtensilsCrossed,
  Bike,
  ShoppingBag,
  ShoppingCart,
  MoreVertical,
  CheckCircle2,
  Ban,
  Layers,
} from 'lucide-react';
import WaiterOrders from './WaiterOrders.jsx';
import './WaiterOrdersContainer.css';

const ORDER_TYPE_OPTIONS = [
  { id: 'dine_in', label: 'Dine In Order', desc: 'Assign to a dining table', icon: UtensilsCrossed },
  { id: 'delivery', label: 'Delivery Order', desc: 'Dispatch to an address', icon: Bike },
  { id: 'takeaway', label: 'Take Away', desc: 'Packaged counter order', icon: ShoppingBag },
  { id: 'pickup', label: 'Pick Up', desc: 'Customer self-pickup', icon: ShoppingCart },
];

const FILTER_TABS = [
  { id: 'recent', label: 'Active' },
  { id: 'dine_in', label: 'Dine In' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'takeaway', label: 'Takeaway' },
  { id: 'pickup', label: 'Pick Up' },
  { id: 'paid', label: 'Paid' },
  { id: 'voided', label: 'Voided' },
  { id: 'cancelled', label: 'Cancelled' },
];

const hasActiveItems = (o) => (o?.items || []).some((it) => !it.voided);
const hasVoidedItems = (o) => (o?.items || []).some((it) => it.voided);
const isActiveOrder = (o) => o?.status !== 'paid' && o?.status !== 'cancelled' && hasActiveItems(o);

const WaiterOrdersContainer = ({ orders = [], onEdit, onBill, onCheckout, onCreateOrder }) => {
  const [activeTab, setActiveTab] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const createRef = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (createRef.current && !createRef.current.contains(e.target)) {
        setShowCreateDropdown(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOrders = useMemo(() => {
    let filtered = [...orders];

    const filterMap = {
      recent: isActiveOrder,
      dine_in: (o) => isActiveOrder(o) && o.orderType === 'dine_in',
      delivery: (o) => isActiveOrder(o) && o.orderType === 'delivery',
      takeaway: (o) => isActiveOrder(o) && o.orderType === 'takeaway',
      pickup: (o) => isActiveOrder(o) && o.orderType === 'pickup',
      paid: (o) => o.status === 'paid',
      voided: (o) => o.status === 'cancelled' || !hasActiveItems(o) || hasVoidedItems(o),
      cancelled: (o) => o.status === 'cancelled' || !hasActiveItems(o),
      all: () => true,
    };

    if (filterMap[activeTab]) {
      filtered = filtered.filter(filterMap[activeTab]);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((o) => {
        const matchDish = (o.items || []).some((i) =>
          (i.menuItem?.name || i.name || '').toLowerCase().includes(q)
        );
        const matchCustomer = (o.customerName || '').toLowerCase().includes(q);
        const matchTable = (o.table?.tableNumber ?? o.tableNo ?? '').toString().includes(q);
        const matchKot = (o.invoiceNo || o.kotNo || '').toLowerCase().includes(q);
        return matchDish || matchCustomer || matchTable || matchKot;
      });
    }

    return filtered;
  }, [orders, activeTab, searchQuery]);

  const activeCount = orders.filter(isActiveOrder).length;

  return (
    <div className="flex flex-col min-h-full bg-slate-50/40 p-3 sm:p-5 gap-4">
      {/* Admin-style Order Header */}
      <header className="relative z-30 bg-white border border-slate-200/80 rounded-2xl px-4 sm:px-5 py-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
              <ClipboardList size={21} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight m-0">
                  Orders
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-200/70">
                  <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                  {activeCount} Active
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-0.5 m-0">
                Real-time order tracking, KOT dispatch &amp; checkout
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <div className="relative flex items-center flex-1 sm:flex-initial sm:w-52">
              <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
              <input
                type="text"
                aria-label="Search orders by table, dish, or customer"
                placeholder="Search table, guest, dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear order search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {onCreateOrder && (
              <div className="relative" ref={createRef}>
                <button
                  type="button"
                  onClick={() => setShowCreateDropdown((v) => !v)}
                  className="h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold shadow-sm shadow-orange-500/20 transition cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Create Order</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${
                      showCreateDropdown ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showCreateDropdown && (
                  <div className="absolute right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 w-64 space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 pb-1">
                      Select Order Mode
                    </div>
                    {ORDER_TYPE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setShowCreateDropdown(false);
                            onCreateOrder(opt.id);
                          }}
                          className="flex items-center gap-3 w-full text-left rounded-xl px-2.5 py-2.5 hover:bg-orange-50/70 transition cursor-pointer"
                        >
                          <span className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 text-orange-500 flex items-center justify-center shrink-0">
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-bold text-slate-800">
                              {opt.label}
                            </span>
                            <span className="block text-[11px] text-slate-400 truncate">
                              {opt.desc}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-label="More order views"
                onClick={() => setShowMoreMenu((v) => !v)}
                className="h-10 w-10 flex items-center justify-center bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition cursor-pointer"
              >
                <MoreVertical size={17} />
              </button>

              {showMoreMenu && (
                <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 w-48 z-50">
                  <div className="px-2.5 py-1.5 font-bold text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-100 mb-1">
                    Order Records
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('paid');
                      setShowMoreMenu(false);
                    }}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition cursor-pointer"
                  >
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    Paid Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('cancelled');
                      setShowMoreMenu(false);
                    }}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition cursor-pointer"
                  >
                    <Ban size={14} className="text-rose-500" />
                    Cancelled Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('all');
                      setShowMoreMenu(false);
                    }}
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition cursor-pointer"
                  >
                    <Layers size={14} className="text-slate-500" />
                    All Orders
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Filter Tabs Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition shrink-0 whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            {tab.id === 'recent' && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  activeTab === 'recent'
                    ? 'bg-white/25 text-white'
                    : 'bg-orange-50 text-orange-600'
                }`}
              >
                {activeCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 pb-8">
        {filteredOrders.length > 0 ? (
          <WaiterOrders
            orders={filteredOrders}
            onEdit={onEdit}
            onBill={onBill}
            onCheckout={onCheckout}
          />
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl py-16 px-4 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-3">
              <ClipboardList size={22} />
            </div>
            <h4 className="text-sm font-extrabold text-slate-800 m-0">No orders found</h4>
            <p className="text-xs text-slate-400 mt-1 mb-0">
              Try changing your filters or search query.
            </p>
            {onCreateOrder && (
              <button
                type="button"
                onClick={() => onCreateOrder('dine_in')}
                className="mt-4 inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
              >
                <Plus size={14} />
                Create Order
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default WaiterOrdersContainer;
