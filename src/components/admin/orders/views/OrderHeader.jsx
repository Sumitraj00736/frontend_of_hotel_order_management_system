import React, { useRef, useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Bike,
  ShoppingBag,
  ShoppingCart,
  ChevronDown,
  MoreVertical,
  Search,
  X,
  ClipboardList,
  Plus,
  CheckCircle2,
  Ban,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const OrderHeader = ({ title, countLabel, onNewOrder, onAddTable, onFilterChange, searchTerm, onSearchChange }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isSearching, setIsSearching] = useState(Boolean(searchTerm));

  const dropdownRef = useRef(null);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const orderTypes = [
    { id: 'dine_in', label: 'Dine In Order', desc: 'Assign to a dining table', icon: <UtensilsCrossed size={16} className="text-orange-500" /> },
    { id: 'delivery', label: 'Delivery Order', desc: 'Dispatch to an address', icon: <Bike size={16} className="text-orange-500" /> },
    { id: 'takeaway', label: 'Take Away', desc: 'Packaged counter order', icon: <ShoppingBag size={16} className="text-orange-500" /> },
    { id: 'pickup', label: 'Pick Up', desc: 'Customer self-pickup', icon: <ShoppingCart size={16} className="text-orange-500" /> }
  ];

  return (
    <div className="relative z-30 bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-sm transition-all">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Title, Icon Badge & Live Count */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <ClipboardList size={21} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight m-0">
                {title || 'Orders'}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 text-orange-600 border border-orange-200/70">
                <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                {countLabel || '0 Orders'}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5 mb-0">
              Real-time order tracking, KOT dispatch &amp; billing
            </p>
          </div>
        </div>

        {/* Action Controls - Uniform h-10 height */}
        <div className="flex min-w-0 max-w-full items-center flex-wrap gap-2">
          {/* Search Input Container */}
          <div className="relative flex items-center">
            <AnimatePresence>
              {isSearching ? (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 'min(220px, 55vw)', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  className="relative flex items-center"
                >
                  <Search size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    autoFocus
                    type="text"
                    className="w-full h-10 bg-slate-50 text-slate-800 text-xs font-semibold pl-9 pr-8 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
                    placeholder="Search table, guest, #..."
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute right-2 text-slate-400 hover:text-slate-600 p-1 rounded-md"
                    onClick={() => { setIsSearching(false); onSearchChange(''); }}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  type="button"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="h-10 w-10 flex items-center justify-center bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:border-slate-300 rounded-xl text-slate-600 transition-colors"
                  onClick={() => setIsSearching(true)}
                  title="Search Orders"
                  aria-label="Search Orders"
                >
                  <Search size={17} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Create Order Dropdown */}
          <div className="relative order-first sm:order-none" ref={dropdownRef}>
            <button
              type="button"
              className={`h-10 flex items-center gap-2 px-4 border rounded-xl text-xs font-bold transition-all shadow-sm ${
                showDropdown
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
              }`}
              onClick={() => setShowDropdown(!showDropdown)}
              aria-expanded={showDropdown}
            >
              <span>Create Order</span>
              <ChevronDown size={14} className={`transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 w-[min(265px,75vw)]"
                >
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">
                    Select Order Mode
                  </div>
                  <div className="space-y-1.5">
                    {orderTypes.map((type) => (
                      <button
                        type="button"
                        key={type.id}
                        className="flex items-center gap-3 w-full text-left rounded-xl px-2.5 py-2.5 text-slate-700 hover:bg-orange-50/70 transition-colors group"
                        onClick={() => {
                          setShowDropdown(false);
                          onNewOrder?.(type.id);
                        }}
                      >
                        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 group-hover:bg-white transition-colors shrink-0">
                          {type.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800">{type.label}</div>
                          <div className="text-[11px] text-slate-400 truncate">{type.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Add Table Button */}
          <button
            type="button"
            className="h-10 inline-flex items-center gap-1.5 font-bold rounded-xl text-xs px-4 shadow-sm shadow-orange-500/20 text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 transition-all"
            onClick={() => onAddTable?.()}
          >
            <Plus size={15} />
            Add Table
          </button>

          {/* More Action Menu */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              className="h-10 w-10 flex items-center justify-center bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              aria-label="More order views"
              aria-expanded={showMoreMenu}
            >
              <MoreVertical size={17} />
            </button>

            <AnimatePresence>
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 w-48 z-50"
                >
                  <div className="px-2.5 py-1.5 font-bold text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-100 mb-1">
                    Order Records
                  </div>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                    onClick={() => { onFilterChange?.('paid'); setShowMoreMenu(false); }}
                  >
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    Paid Orders
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                    onClick={() => { onFilterChange?.('cancelled'); setShowMoreMenu(false); }}
                  >
                    <Ban size={14} className="text-rose-500" />
                    Cancelled Orders
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                    onClick={() => { onFilterChange?.('all'); setShowMoreMenu(false); }}
                  >
                    <Layers size={14} className="text-slate-500" />
                    All Orders
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderHeader;
