/**
 * kitchen/header/KitchenHeader.jsx
 * Sticky top header for the kitchen dashboard.
 * Shows live ticking clock, clickable order stats, search, sound toggle, and refresh.
 */
import React, { useEffect, useState } from 'react';
import {
  Menu,
  RefreshCw,
  Clock,
  Flame,
  CheckCircle2,
  ChefHat,
  Search,
  X,
  Volume2,
  VolumeX
} from 'lucide-react';

const StatPill = ({ label, count, icon: Icon, active, activeClass, idleClass, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[12px] font-bold transition-all ${
      active ? activeClass : idleClass
    }`}
    title={`Filter by ${label}`}
  >
    <Icon size={13} strokeWidth={2.5} />
    <span>{count}</span>
    <span className="text-[11px] font-semibold opacity-80 hidden lg:inline">{label}</span>
  </button>
);

const SECTION_LABELS = {
  orders:        'Kitchen Display',
  notifications: 'Notifications',
  profile:       'My Profile',
};

const KitchenHeader = ({
  isMobile,
  onToggleSidebar,
  activeSection,
  orderSection = 'active',
  orders = [],
  statusFilter,
  onStatusFilterChange,
  searchTerm = '',
  onSearchChange,
  soundEnabled = false,
  onToggleSound,
  onRefresh,
  refreshing = false,
}) => {
  const [nowStr, setNowStr] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNowStr(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const pending   = orders.filter((o) => o.status === 'pending').length;
  const preparing = orders.filter((o) => o.status === 'preparing').length;
  const ready     = orders.filter((o) => o.status === 'ready').length;

  const toggleStatus = (st) => {
    onStatusFilterChange?.(statusFilter === st ? '' : st);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shrink-0 shadow-sm">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        {/* Hamburger (mobile) */}
        {isMobile && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors shrink-0"
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </button>
        )}

        {/* Title & Live Clock */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-md shadow-orange-200 shrink-0">
            <ChefHat size={17} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-[15px] font-extrabold text-slate-900 leading-none tracking-tight m-0">
              {SECTION_LABELS[activeSection] || 'Kitchen'}
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[11px] text-slate-500 font-semibold leading-none m-0">
                Live · {nowStr}
              </p>
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Quick Search — only on orders section */}
        {activeSection === 'orders' && (
          <div className="relative flex items-center min-w-[170px] sm:min-w-[220px]">
            <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search table, #, dish..."
              className="w-full h-9 pl-8 pr-7 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange?.('')}
                className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}

        {/* Clickable Live Stats — only on active orders */}
        {activeSection === 'orders' && orderSection === 'active' && (
          <div className="hidden md:flex items-center gap-1.5">
            <StatPill
              label="Pending"
              count={pending}
              icon={Clock}
              active={statusFilter === 'pending'}
              activeClass="bg-orange-500 border-orange-500 text-white shadow-sm"
              idleClass="bg-orange-50/70 border-orange-200 text-orange-700 hover:bg-orange-100/70"
              onClick={() => toggleStatus('pending')}
            />
            <StatPill
              label="Preparing"
              count={preparing}
              icon={Flame}
              active={statusFilter === 'preparing'}
              activeClass="bg-blue-600 border-blue-600 text-white shadow-sm"
              idleClass="bg-blue-50/70 border-blue-200 text-blue-700 hover:bg-blue-100/70"
              onClick={() => toggleStatus('preparing')}
            />
            <StatPill
              label="Ready"
              count={ready}
              icon={CheckCircle2}
              active={statusFilter === 'ready'}
              activeClass="bg-emerald-600 border-emerald-600 text-white shadow-sm"
              idleClass="bg-emerald-50/70 border-emerald-200 text-emerald-700 hover:bg-emerald-100/70"
              onClick={() => toggleStatus('ready')}
            />
          </div>
        )}

        {/* Sound & Refresh */}
        {activeSection === 'orders' && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
                soundEnabled
                  ? 'bg-orange-50 border-orange-200 text-orange-600'
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
              title={soundEnabled ? 'Bell sound enabled (click to mute)' : 'Enable bell sound'}
              aria-label="Toggle kitchen bell sound"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-orange-600 hover:bg-orange-50 border border-slate-200 hover:border-orange-200 transition-all"
              title="Refresh orders"
              aria-label="Refresh orders"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin text-orange-500' : ''} />
            </button>
          </div>
        )}
      </div>

      {/* Mobile stats row */}
      {activeSection === 'orders' && orderSection === 'active' && (
        <div className="md:hidden flex items-center gap-2 px-4 pb-3 overflow-x-auto scrollbar-none">
          <StatPill
            label="Pending"
            count={pending}
            icon={Clock}
            active={statusFilter === 'pending'}
            activeClass="bg-orange-500 border-orange-500 text-white"
            idleClass="bg-orange-50/70 border-orange-200 text-orange-700"
            onClick={() => toggleStatus('pending')}
          />
          <StatPill
            label="Preparing"
            count={preparing}
            icon={Flame}
            active={statusFilter === 'preparing'}
            activeClass="bg-blue-600 border-blue-600 text-white"
            idleClass="bg-blue-50/70 border-blue-200 text-blue-700"
            onClick={() => toggleStatus('preparing')}
          />
          <StatPill
            label="Ready"
            count={ready}
            icon={CheckCircle2}
            active={statusFilter === 'ready'}
            activeClass="bg-emerald-600 border-emerald-600 text-white"
            idleClass="bg-emerald-50/70 border-emerald-200 text-emerald-700"
            onClick={() => toggleStatus('ready')}
          />
        </div>
      )}
    </header>
  );
};

export default KitchenHeader;
