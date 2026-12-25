import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  ListChecks,
  BookOpen,
  Bell,
  UserRound,
  ShoppingBag,
  TrendingUp,
  ChevronsUpDown,
  LogOut,
  Maximize2,
} from 'lucide-react';
import { clearSession, getBranchId, getBranches, getCurrentUser, setBranchId } from '../../../api/session.js';
import SidebarHeader from '../../admin/sidebar/components/SidebarHeader.jsx';
import SidebarLocation from '../../admin/sidebar/components/SidebarLocation.jsx';
import { NavBtn } from '../../admin/sidebar/components/SidebarPrimitives.jsx';
import '../../../common/css/waiter/sidebar/waiterSidebar.css';

const MOBILE_BREAKPOINT = 992;

const iconMap = {
  dashboard: Home,
  orders: ListChecks,
  myOrders: ListChecks,
  allOrders: ListChecks,
  menu: BookOpen,
  notifications: Bell,
  profile: UserRound,
  takeaway: ShoppingBag,
  analytics: TrendingUp,
};

const getLabel = (id) => {
  if (id === 'dashboard') return 'Home';
  if (id === 'notifications') return 'Notifications';
  if (id === 'myOrders') return 'My Orders';
  if (id === 'allOrders') return 'All Orders';
  return id.charAt(0).toUpperCase() + id.slice(1);
};

const getShortLabel = (id) => {
  if (id === 'dashboard') return 'Home';
  if (id === 'notifications') return 'Alerts';
  return id.charAt(0).toUpperCase() + id.slice(1);
};

const WaiterSidebar = ({
  activeSection = 'dashboard',
  onSelect,
  isOpen = true,
  onToggleSidebar,
  unreadCount = 0,
  sections,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const user = getCurrentUser();
  const branches = useMemo(() => getBranches() || [], []);
  const activeBranchId = getBranchId() || branches[0]?.branchId || branches[0]?._id;
  const activeBranch = useMemo(
    () => branches.find((b) => (b.branchId || b._id) === activeBranchId),
    [branches, activeBranchId]
  );

  const restaurantName =
    activeBranch?.orgName ||
    branches.find((b) => b.orgName)?.orgName ||
    user?.orgName ||
    user?.restaurantName ||
    activeBranch?.branchName ||
    branches[0]?.branchName ||
    'Mero Restro';

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      clearSession();
      window.location.href = '/login';
    }
  };

  const handleFullScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {}
    setProfileOpen(false);
  };

  const navList = sections?.length ? sections : ['dashboard', 'orders', 'menu', 'notifications'];

  /* ── Mobile: preserve floating bottom navigation bar ── */
  if (isMobile) {
    return (
      <aside className={`waiter-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-content">
          <nav className="nav-menu">
            {navList.map((id) => {
              const Icon = iconMap[id] || Home;
              const shortLabel = getShortLabel(id);
              const badgeText = unreadCount > 99 ? '99+' : unreadCount;
              return (
                <button
                  key={id}
                  type="button"
                  className={`nav-item nav-item-${id} ${activeSection === id ? 'active' : ''}`}
                  aria-current={activeSection === id ? 'page' : undefined}
                  aria-label={
                    id === 'notifications' && unreadCount > 0
                      ? `Notifications, ${unreadCount} unread`
                      : shortLabel
                  }
                  onClick={() => onSelect?.(id)}
                >
                  <div className="icon-wrapper">
                    <Icon size={20} strokeWidth={2} />
                    {id === 'notifications' && unreadCount > 0 && (
                      <span className="unread-dot">{badgeText}</span>
                    )}
                  </div>
                  <span className="nav-label">{shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    );
  }

  /* ── Desktop: exact Admin Sidebar design system ── */
  const compact = !isOpen;
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'W';

  const popoverStyle = {
    position: 'fixed',
    left: `${isOpen ? 260 : 78}px`,
    bottom: '18px',
    width: '248px',
  };

  return (
    <aside
      className={`
        ${isOpen ? 'w-64' : 'w-[72px]'}
        fixed left-0 top-0 h-screen z-50
        flex flex-col bg-white border-r border-slate-100
        transition-all duration-300 ease-in-out overflow-hidden
      `}
    >
      {/* Brand + toggle (reuses Admin SidebarHeader) */}
      <SidebarHeader
        isOpen={isOpen}
        isMobile={false}
        onToggleSidebar={onToggleSidebar}
      />

      {/* Restaurant / branch switcher (reuses Admin SidebarLocation) */}
      <SidebarLocation
        isOpen={isOpen}
        branchOpen={branchOpen}
        setBranchOpen={setBranchOpen}
        activeBranch={activeBranch}
        activeBranchId={activeBranchId}
        restaurantName={restaurantName}
        branches={branches}
        isSuperAdmin={false}
        setBranchId={setBranchId}
      />

      {/* Navigation (reuses Admin NavBtn primitive) */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-1">
        {!compact && (
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 pb-1.5">
            Waiter Menu
          </div>
        )}
        {navList.map((id) => {
          const Icon = iconMap[id] || Home;
          const label = getLabel(id);
          return (
            <NavBtn
              key={id}
              icon={<Icon size={18} strokeWidth={2} />}
              label={label}
              title={label}
              active={activeSection === id}
              compact={compact}
              badge={id === 'notifications' ? unreadCount : null}
              onClick={() => onSelect?.(id)}
            />
          );
        })}
      </nav>

      {/* Profile card + persistent Logout (mirrors Admin SidebarProfile) */}
      <div className="shrink-0 border-t border-slate-100 px-3 py-3">
        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          className={`
            relative w-full flex items-center gap-3
            px-3 py-2.5 rounded-2xl
            bg-gradient-to-br from-slate-50 to-slate-100/60
            border border-slate-200/80
            hover:border-slate-300 hover:shadow-sm
            transition-all duration-200
            ${compact ? 'justify-center p-2.5' : ''}
          `}
        >
          <div className="relative shrink-0">
            <div
              className={`
                ${compact ? 'w-9 h-9' : 'w-10 h-10'} rounded-xl
                bg-gradient-to-br from-orange-400 to-orange-600
                flex items-center justify-center
                text-white font-bold text-sm
                shadow-md shadow-orange-200 ring-2 ring-white
              `}
            >
              {initials}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
          </div>

          {!compact && (
            <>
              <div className="flex-1 min-w-0 text-left">
                <div className="text-[13px] font-semibold text-slate-800 truncate leading-tight">
                  {user?.name || 'Waiter'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{user?.email || ''}</div>
              </div>
              <ChevronsUpDown
                size={14}
                className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </>
          )}
        </button>

        {/* Persistent logout button */}
        <button
          type="button"
          onClick={handleLogout}
          className={`mt-3 w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-[13px] font-semibold transition-all duration-200 ${
            compact ? 'justify-center' : 'justify-start'
          } text-rose-600 bg-rose-50 border border-rose-100 hover:bg-rose-100`}
        >
          <span className="w-7 h-7 rounded-lg bg-rose-100 flex items-center justify-center shrink-0">
            <LogOut size={14} className="text-rose-600" />
          </span>
          {!compact && 'Logout'}
        </button>

        {/* Profile popover */}
        {profileOpen && (
          <div
            className="z-[1600] bg-white border border-slate-200 rounded-2xl shadow-2xl shadow-slate-200/80 overflow-hidden"
            style={popoverStyle}
            onMouseEnter={() => setProfileOpen(true)}
            onMouseLeave={() => setProfileOpen(false)}
          >
            <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 border-b border-orange-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-base shadow-md shadow-orange-200">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-slate-900 truncate">
                    {user?.name || 'Waiter'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{user?.email || ''}</div>
                  <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Online
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2 flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onSelect?.('profile');
                }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors w-full text-left"
              >
                <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                  <UserRound size={14} />
                </span>
                Profile Settings
              </button>
              <button
                type="button"
                onClick={handleFullScreen}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-colors w-full text-left"
              >
                <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center shrink-0">
                  <Maximize2 size={14} />
                </span>
                Enter Full Screen
              </button>
            </div>

            <div className="px-2 pb-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100 transition-colors"
              >
                <span className="w-7 h-7 rounded-lg bg-rose-100 flex items-center justify-center shrink-0">
                  <LogOut size={14} className="text-rose-600" />
                </span>
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default WaiterSidebar;
