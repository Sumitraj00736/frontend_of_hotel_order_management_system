import React, { useState, useMemo } from 'react';
import { Home, ListChecks, BookOpen, Bell, UserRound, ChevronDown, ChevronRight, LogOut, ShoppingBag, MapPin,TrendingUp } from 'lucide-react';
import { clearSession, getBranchId, getBranches, getCurrentUser, setBranchId } from '../../../api/session.js';
import '../../../common/css/waiter/sidebar/waiterSidebar.css';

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

const WaiterSidebar = ({ activeSection = 'dashboard', onSelect, isOpen = true, onToggleSidebar, unreadCount = 0, sections }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);

  const user = getCurrentUser();
  const branches = getBranches() || [];
  
  const activeBranch = useMemo(() => {
    const activeId = getBranchId() || branches[0]?.branchId;
    return branches.find((b) => (b.branchId || b._id) === activeId);
  }, [branches]);

  const restaurantName = activeBranch?.branchName || user?.restaurantName || 'Mero Restro';

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      clearSession();
      window.location.href = '/login';
    }
  };

  const navList = sections?.length ? sections : ['dashboard', 'orders', 'menu', 'notifications'];

  return (
    <aside className={`waiter-sidebar ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="brand-container">
          <div className="brand-logo">M</div>
          <h2 className="brand-name">mero<span>restro</span></h2>
        </div>
        <button type="button" className="toggle-trigger" aria-label={isOpen ? 'Collapse navigation' : 'Expand navigation'} aria-expanded={isOpen} onClick={onToggleSidebar}>
          {isOpen ? <ChevronDown style={{ transform: 'rotate(90deg)' }} /> : <ChevronRight />}
        </button>
      </div>

      <div className="sidebar-content">
        {/* Branch Selector */}
        <div className="branch-selector">
          <button type="button" className="branch-current" aria-expanded={branchOpen} aria-haspopup="listbox" onClick={() => isOpen && setBranchOpen((open) => !open)}>
            <MapPin size={18} className="branch-icon" />
            <div className="branch-info">
              <span className="branch-name-text">{restaurantName}</span>
              <span className="branch-status">Active branch</span>
            </div>
            {isOpen && <ChevronDown size={14} className={`chevron ${branchOpen ? 'rotated' : ''}`} />}
          </button>
          
          {branchOpen && isOpen && (
            <div className="branch-dropdown" role="listbox" aria-label="Choose branch">
              {branches.map((b) => (
                <button
                  key={b.branchId || b._id}
                  type="button"
                  role="option"
                  aria-selected={(activeBranch?.branchId || activeBranch?._id) === (b.branchId || b._id)}
                  className={`branch-option ${(activeBranch?.branchId || activeBranch?._id) === (b.branchId || b._id) ? 'active' : ''}`}
                  onClick={() => {
                    setBranchId(b.branchId || b._id);
                    window.location.reload();
                  }}
                >
                  {b.branchName || b.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="nav-menu">
          {navList.map((id) => {
            const Icon = iconMap[id] || Home;
            const shortLabel =
              id === 'dashboard'
                ? 'Home'
                : id === 'notifications'
                  ? 'Alerts'
                  : id.charAt(0).toUpperCase() + id.slice(1);
            const badgeText = unreadCount > 99 ? '99+' : unreadCount;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item nav-item-${id} ${activeSection === id ? 'active' : ''}`}
                aria-current={activeSection === id ? 'page' : undefined}
                aria-label={id === 'dashboard' ? 'Home' : id === 'notifications' && unreadCount > 0 ? `Notifications, ${unreadCount} unread` : shortLabel}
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

      {/* Footer Profile */}
      <div className="sidebar-footer">
        <div className="user-profile">
          <button type="button" className="profile-toggle" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}>
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.name || 'Waiter'}</p>
              <p className="user-email">{user?.email}</p>
            </div>
          </button>
          
          <div className={`profile-menu ${profileOpen ? 'open' : ''}`}>
            <button onClick={() => onSelect?.('profile')}>
              <UserRound size={16} /> Profile Settings
            </button>
            <button onClick={handleLogout} className="logout-btn">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default WaiterSidebar;
