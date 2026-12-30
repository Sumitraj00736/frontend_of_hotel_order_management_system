import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useMenuCatalog } from '../hooks/useMenuCatalog.js';
import MenuPagination from '../components/admin/menu/MenuPagination.jsx';
import { CheckCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import NotificationToasts from '../components/NotificationToasts.jsx';
import NotificationPage from '../components/admin/notifications/NotificationPage.jsx';
import { escapeHtml } from '../utils/security/escapeHtml.js';
import { isOrderNewerOrEqual } from '../utils/orders/orderSync.js';
import { mergeLiveOrders, subscribeToOrderEvents } from '../utils/orders/liveOrders.js';
import { createSocket } from '../api/socket.js';
import AdminSidebar from '../components/admin/sidebar/AdminSidebar.jsx';
import { clearSession, getBranchId, getBranches, getCurrentUser, hasPermission, setBranchId } from '../api/session.js';
import { ensureNotificationPermission, pushSystemNotification } from '../utils/systemNotifications.js';
import AdminHeader from '../components/admin/header/AdminHeader.jsx';
import AdminMobileNavigation from '../components/admin/mobile/AdminMobileNavigation.jsx';
import AdminMobileSettingsTabs from '../components/admin/mobile/AdminMobileSettingsTabs.jsx';
import AdminOverview from '../components/admin/dashboard/AdminOverview.jsx';
import AdminOrders from '../components/admin/orders/views/AdminOrders.jsx';
import AdminUsers from '../components/admin/users/AdminUsers.jsx';
import Table from '../components/admin/tableAndSpace/Tables/Table.jsx';
import Space from '../components/admin/tableAndSpace/Spaces/Space.jsx';
import AdminQrCodes from '../components/admin/tables/AdminQrCodes.jsx';
import AdminMenus from '../components/admin/menu/AdminMenus.jsx';
import AdminCategories from '../components/admin/menu/AdminCategories.jsx';
import AdminDishes from '../components/admin/menu/AdminDishes.jsx';
import AdminAddOns from '../components/admin/menu/AdminAddOns.jsx';
import AdminSubMenus from '../components/admin/menu/AdminSubMenus.jsx';
import AdminCombos from '../components/admin/menu/AdminCombos.jsx';
import AdminReports from '../components/admin/reports/AdminReports.jsx';
import AdminHistory from '../components/admin/history/AdminHistory.jsx';
import AdminPromotionTimeline from '../components/admin/promotions/AdminPromotionTimeline.jsx';
import AdminInventory from '../components/admin/inventory/AdminInventory.jsx';
import AdminFinance from '../components/admin/finance/AdminFinance.jsx';
import { AiFloatingButton } from '../components/admin/ai/index.js';
import { getAddOnIds, getOrderItemKey } from '../utils/orders/addOns.js';
import AdminWebsite from '../components/admin/website/AdminWebsite.jsx';
import AdminSettings from '../components/admin/settings/AdminSettings.jsx';
import AdminCustomers from '../components/admin/customers/AdminCustomers.jsx';
import AdminOrderConfirmModal from '../components/admin/orders/create/AdminOrderConfirmModal.jsx';
import AdminAddOrderModal from '../components/admin/orders/create/AdminAddOrderModal.jsx';
import AddItemsModal from '../components/admin/orders/addItems/AddItemsModal.jsx';
import AdminDeliveryPlatformModal from '../components/admin/orders/create/AdminDeliveryPlatformModal.jsx';
import AdminDeliveryOrderModal from '../components/admin/orders/create/AdminDeliveryOrderModal.jsx';
import { playSound, playNotificationChime, unlockAudioContext } from '../utils/sound.js';
import { initPushAndForegroundListener } from '../utils/pushClient.js';
import UserSelfProfile from '../components/profile/UserSelfProfile.jsx';
import {
  ADMIN_SECTION_PRIORITY,
  canAccessSection,
  findFirstAccessibleSection
} from '../common/accessControl.js';

const MOBILE_BREAKPOINT = 900;

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get initial section from URL
  const getInitialSection = () => {
    const path = location.pathname;
    const adminPath = path.replace('/admin/', '');
    const pathToSection = {
      '': 'dashboard',
      'dashboard': 'dashboard',
      'orders': 'orders',
      'orders/delivery': 'orders:delivery',
      'users': 'users',
      'customers': 'customers',
      'tables': 'tables:table',
      'tables/table': 'tables:table',
      'tables/space': 'tables:space',
      'tables/qr': 'tables:qr',
      'menus': 'menus',
      'menus/categories': 'menu:categories',
      'menus/dishes': 'menu:dishes',
      'menus/addons': 'menu:addons',
      'menus/submenus': 'menu:submenus',
      'menus/combos': 'menu:combos',
      'reports': 'reports',
      'reports/company': 'reports:company',
      'reports/sales': 'reports:sales',
      'reports/items': 'reports:items',
      'reports/staff': 'reports:staff',
      'reports/customer': 'reports:customer',
      'history': 'history',
      'promotions': 'promotions',
      'inventory': 'inventory',
      'inventory/ingredients': 'inventory:ingredients',
      'inventory/purchases': 'inventory:purchases',
      'inventory/suppliers': 'inventory:suppliers',
      'finance': 'finance:dashboard',
      'finance/daybook': 'finance:daybook',
      'finance/sales': 'finance:sales',
      'finance/purchase': 'finance:purchase',
      'finance/income': 'finance:income',
      'finance/expenses': 'finance:expenses',
      'finance/transactions': 'finance:transactions',
      'website': 'website',
      'profile': 'profile',
      'settings': 'settings',
      'settings/restaurant-details': 'settings:restaurant-details',
      'settings/branches': 'settings:branches',
      'settings/roles': 'settings:roles',
      'settings/permissions': 'settings:permissions',
      'settings/taxes': 'settings:taxes',
      'settings/payment-methods': 'settings:payment-methods',
      'settings/printers': 'settings:printers',
      'settings/webhooks': 'settings:webhooks',
      'notifications': 'notifications'
    };
    return pathToSection[adminPath] || 'dashboard';
  };
  
  const [activeSection, setActiveSection] = useState(getInitialSection);
  const catalogKind = ['menu', 'menus'].includes(activeSection) ? 'dishes' : activeSection.startsWith('menu:') ? activeSection.split(':')[1] : null;
  const catalog = useMenuCatalog(catalogKind);
  const catalogReferenceCache = useRef(new Map());
  const [referenceRevision, setReferenceRevision] = useState(0);
  const [orderReferencesRequested, setOrderReferencesRequested] = useState(false);
  const [dishOptionsRequested, setDishOptionsRequested] = useState(false);
  const invalidateCatalog = () => {
    catalogReferenceCache.current.clear();
    setReferenceRevision((value) => value + 1);
    catalog.refresh();
  };
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;
  const { logout } = useAuth();
  const isInitialMount = React.useRef(true);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [tables, setTables] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [qrData, setQrData] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState('');
  const [menus, setMenus] = useState([]);
  const [categories, setCategories] = useState([]);
  const [submenus, setSubmenus] = useState([]);
  const [addons, setAddons] = useState([]);
  const [combos, setCombos] = useState([]);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [report, setReport] = useState(null);
  const [overview, setOverview] = useState({ activeByWaiter: [] });
  const [analytics, setAnalytics] = useState(null);
  const [stockReport, setStockReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [selectedPromotionUser, setSelectedPromotionUser] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerRewards, setCustomerRewards] = useState({ salesAmount: 0, rewardPoints: 0 });
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersRefreshing, setOrdersRefreshing] = useState(false);
  const [ordersLoadError, setOrdersLoadError] = useState(false);
  const ordersLoadedRef = useRef(false);
  const ordersRequestRef = useRef(0);
  const orderEventsRef = useRef({ sequence: 0, events: [] });
  const orderNotificationRef = useRef(null);
  const loadOrdersPageRef = useRef(null);
  const [liveOrderState, setLiveOrderState] = useState({ connection: 'connecting', lastEventAt: null });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= MOBILE_BREAKPOINT);
  const [branchOpen, setBranchOpen] = useState(false);
  const [financeFilters, setFinanceFilters] = useState({ dateFrom: '', dateTo: '' });
  const [dashboardOptions, setDashboardOptions] = useState({
    includeAnalytics: true,
    includeStock: true,
    includeHistory: true,
    includeNotifications: true
  });
  const currentUser = getCurrentUser();
  const branches = getBranches() || [];
  const activeBranchId = getBranchId() || branches[0]?.branchId || branches[0]?._id;
  const activeBranch = branches.find((b) => (b.branchId || b._id) === activeBranchId);
  const orgName = activeBranch?.orgName || branches[0]?.orgName || currentUser?.orgName || currentUser?.organizationName;
  const restaurantName =
    orgName || currentUser?.restaurantName || currentUser?.name || 'Restaurant';
  // Check role OR isOwner flag for superadmin-like access
  const userRole = currentUser?.role?.toLowerCase() || 'waiter';
  const isOwner = activeBranch?.isOwner === true;
  const isSuperAdmin = userRole === 'superadmin' || isOwner;
  const canAccessAdminSection = useCallback(
    (section) => {
      if (!section) return false;
      return canAccessSection(section, hasPermission, { isSuperAdmin });
    },
    [isSuperAdmin]
  );
  const fallbackSection = useMemo(
    () =>
      findFirstAccessibleSection(ADMIN_SECTION_PRIORITY, hasPermission, {
        isSuperAdmin
      }) || 'dashboard',
    [isSuperAdmin]
  );
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersLimit, setOrdersLimit] = useState(12);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [ordersFilter, setOrdersFilter] = useState('active');
  const ordersFilterRef = useRef(ordersFilter);
  useEffect(() => {
    ordersFilterRef.current = ordersFilter;
  }, [ordersFilter]);
  const [orderTypeFilter, setOrderTypeFilter] = useState('');
  const [orderDashboardData, setOrderDashboardData] = useState(null);
  const [overviewDashboardData, setOverviewDashboardData] = useState(null);
  const [financeDashboardData, setFinanceDashboardData] = useState(null);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [transactionMeta, setTransactionMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [subscriptionInfo, setSubscriptionInfo] = useState(null);
  const [subscriptionBlocked, setSubscriptionBlocked] = useState(null);
  const [transactionFilters, setTransactionFilters] = useState({ dateFrom: '', dateTo: '' });
  const [toasts, setToasts] = useState([]);
  const dashboardLoadedRef = React.useRef(false);
  const dashboardRequestsRef = useRef(new Map());
  const dashboardSnapshotLoadedRef = useRef(false);

  // Admin Order Creation Flow
  const [showAdminAddOrderModal, setShowAdminAddOrderModal] = useState(false); // Step 1 modal
  const [addOrderStep, setAddOrderStep] = useState(1);
  const [selectedOrderTarget, setSelectedOrderTarget] = useState(null); // { type, id, name }

  const [showAdminDeliveryPlatformModal, setShowAdminDeliveryPlatformModal] = useState(false);
  const [showAdminDeliveryOrderModal, setShowAdminDeliveryOrderModal] = useState(false);
  const [deliveryPlatform, setDeliveryPlatform] = useState('');

  const [showAdminOrderModal, setShowAdminOrderModal] = useState(false); // Step 2 modal
  const [showAdminConfirmModal, setShowAdminConfirmModal] = useState(false);
  const [showAdminSuccessPopup, setShowAdminSuccessPopup] = useState(false);
  const [adminOrderType, setAdminOrderType] = useState('dine_in');
  const [adminOrderItems, setAdminOrderItems] = useState([]);
  const [adminOrderWaiterId, setAdminOrderWaiterId] = useState('');
  const [adminOrderTableId, setAdminOrderTableId] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'waiter',
    status: 'active',
    dateOfJoining: '',
    salary: '',
    shiftStart: '',
    shiftEnd: ''
  });
  const [autoOpenTableModal, setAutoOpenTableModal] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    loyaltyDiscount: '',
    openingBalanceType: 'dr',
    openingAmount: '',
    legalName: '',
    taxNumber: '',
    creditLimit: '',
    creditTermDays: '',
    dob: '',
    address: ''
  });
  const [tableForm, setTableForm] = useState({ tableNumber: '', name: '', type: '', capacity: '', charge: '' });
  const [spaceForm, setSpaceForm] = useState({ name: '', type: '', capacity: '', charge: '' });
  const [qrSearch, setQrSearch] = useState('');
  const [menuForm, setMenuForm] = useState({ name: '', category: '', price: '', imageUrl: '' });
  const menuCreateRef = React.useRef(false);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const lastAlertIdRef = useRef(null);
  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

  const playBell = useCallback((eventId = null) => {
    if (eventId && lastAlertIdRef.current === eventId) return;
    if (eventId) {
      lastAlertIdRef.current = eventId;
      setTimeout(() => { if (lastAlertIdRef.current === eventId) lastAlertIdRef.current = null; }, 5000);
    }
    
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(e => {
        console.log('[Audio] Play blocked:', e);
        setSoundEnabled(false);
        playNotificationChime();
      });
    } else {
      playNotificationChime();
    }
  }, []);

  const pushToast = useCallback((payload) => {
    if (payload.sound !== false) {
      playBell(payload.id);
    }
    const id = payload.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const toast = { id, toast: true, ...payload };
    setToasts((prev) => [toast, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, payload.duration || 3500);
  }, [playBell]);

  useEffect(() => {
    const needsOrderMenu = showAdminOrderModal || showAdminDeliveryOrderModal || showAdminConfirmModal || orderReferencesRequested;
    const needsFullMenu = needsOrderMenu || activeSection.startsWith('inventory');
    const needsDishOptions = needsFullMenu || dishOptionsRequested || activeSection === 'menus';
    if (!needsDishOptions) return;
    let cancelled = false;
    const loadReference = (path, setter) => {
      let request = catalogReferenceCache.current.get(path);
      if (!request) {
        request = api.get(path).then(({ data }) => data).catch((error) => {
          catalogReferenceCache.current.delete(path);
          throw error;
        });
        catalogReferenceCache.current.set(path, request);
      }
      request.then((data) => {
        if (!cancelled && Array.isArray(data)) setter(data);
      }).catch((error) => console.error('Could not load menu options', error));
    };
    loadReference('/api/categories', setCategories);
    loadReference('/api/submenus', setSubmenus);
    loadReference('/api/addons', setAddons);
    if (needsFullMenu) {
      loadReference('/api/menus', setMenus);
      loadReference('/api/combos', setCombos);
    }
    return () => { cancelled = true; };
  }, [activeSection, dishOptionsRequested, showAdminOrderModal, showAdminDeliveryOrderModal, showAdminConfirmModal, orderReferencesRequested, referenceRevision]);

  useEffect(() => {
    if (activeSection !== 'orders') setOrderReferencesRequested(false);
    if (catalogKind !== 'dishes') setDishOptionsRequested(false);
  }, [activeSection, catalogKind]);

  const loadAll = async (options = dashboardOptions) => {
    const params = {
      ordersLimit: 100,
      includeAnalytics: options.includeAnalytics,
      includeStock: options.includeStock,
      includeHistory: options.includeHistory,
      includeNotifications: options.includeNotifications,
      includeFinanceLists: false,
      includeMenuData: false
    };
    const key = JSON.stringify([getBranchId(), params]);
    let request = dashboardRequestsRef.current.get(key);
    if (!request) {
      request = api.get('/api/dashboard', { params }).finally(() => {
        dashboardRequestsRef.current.delete(key);
      });
      dashboardRequestsRef.current.set(key, request);
    }
    const res = await request;
    dashboardSnapshotLoadedRef.current = true;
    const data = res.data || {};
    const normalizedUsers = (data.users || []).map((u) => ({ ...u, _id: u._id || u.id }));
    setUsers(normalizedUsers);
    setTables(data.tables || []);
    if (Array.isArray(data.menus)) setMenus(data.menus);
    // Only update orders if not in orders-specific sections to avoid overwriting paginated/filtered data
    if (activeSectionRef.current !== 'orders' && activeSectionRef.current !== 'orders:delivery') {
      setOrders(data.orders || []);
    }
    setReport(data.report || null);
    setHistory(data.history || []);
    setOverview(data.overview || { activeByWaiter: [] });
    setAnalytics(data.analytics || null);
    setStockReport(data.stockReport || null);
    if (Array.isArray(data.categories)) setCategories(data.categories);
    if (Array.isArray(data.submenus)) setSubmenus(data.submenus);
    if (Array.isArray(data.addons)) setAddons(data.addons);
    if (Array.isArray(data.combos)) setCombos(data.combos);
    if (Array.isArray(data.purchases)) setPurchases(data.purchases);
    if (Array.isArray(data.expenses)) setExpenses(data.expenses);
    if (Array.isArray(data.notifications)) {
      setNotifications(data.notifications);
    }
  };

  const loadOrderTables = async () => {
    try {
      const { data } = await api.get('/api/tables');
      setTables(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Could not refresh tables:', error);
    }
  };

  const loadOverviewOnly = async () => {
    try {
      const [ov, r] = await Promise.all([api.get('/api/reports/overview'), api.get('/api/reports/summary')]);
      setOverview(ov.data);
      setReport(r.data);
    } catch (e) {
      // ignore transient errors
    }
  };

  const loadFinance = async (filters = financeFilters) => {
    const params = {};
    if (filters.dateFrom) params.dateFrom = filters.dateFrom;
    if (filters.dateTo) params.dateTo = filters.dateTo;
    const [summaryRes, purchaseRes, expenseRes] = await Promise.all([
      api.get('/api/reports/summary', { params }),
      api.get('/api/purchases', { params }),
      api.get('/api/expenses', { params })
    ]);
    setReport(summaryRes.data);
    setPurchases(purchaseRes.data);
    setExpenses(expenseRes.data);
  };

  const [notificationFilters, setNotificationFilters] = useState({ category: 'activity' });

  const loadNotifications = async (filters = notificationFilters) => {
    const res = await api.get('/api/notifications', { params: filters });
    setNotifications(res.data);
  };

  const loadMyProfile = async () => {
    const res = await api.get('/api/profile/me');
    setProfile(res.data || null);
  };

  const saveProfile = async (payload) => {
    setProfileSaving(true);
    try {
      const res = await api.put('/api/profile/me', payload);
      setProfile(res.data || null);
      pushToast({
        title: 'Profile updated',
        message: 'Your personal details were saved successfully.',
        type: 'success',
        sound: false
      });
    } catch (error) {
      pushToast({
        title: 'Profile update failed',
        message: error.response?.data?.message || 'Unable to save profile changes.',
        type: 'error',
        sound: false
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const loadPromotions = async (userId) => {
    const user = users.find((u) => u._id === userId) || selectedPromotionUser;
    if (user) setSelectedPromotionUser(user);
    const res = await api.get(`/api/promotions/${userId}`);
    setPromotions(res.data);
  };

  const loadUsers = async () => {
    const res = await api.get('/api/users');
    const payload = Array.isArray(res.data) ? res.data : [];
    setUsers(payload.map((u) => ({ ...u, _id: u._id || u.id })));
  };

  const loadSpaces = async () => {
    const res = await api.get('/api/spaces');
    setSpaces(Array.isArray(res.data) ? res.data : []);
  };

  const loadQrCodes = async () => {
    setQrLoading(true);
    setQrError('');
    try {
      const res = await api.get('/api/qr-codes');
      setQrData(res.data || null);
    } catch (error) {
      setQrError(error.response?.data?.message || 'Could not load QR codes.');
    } finally {
      setQrLoading(false);
    }
  };

  const loadRoles = async () => {
    try {
      const res = await api.get('/api/roles');
      const payload = res.data || {};
      const custom = Array.isArray(payload.roles) ? payload.roles : [];
      const allowed = new Set(['superadmin', 'admin', 'waiter', 'kitchen']);
      const normalized = custom
        .map((r) => ({ ...r, name: (r.name || '').toLowerCase() }))
        .filter((r) => allowed.has(r.name));
      const byValue = new Map();
      normalized.forEach((r) => {
        if (!byValue.has(r.name)) {
          byValue.set(r.name, { ...r, label: r.name, value: r.name });
        }
      });
      setRoles(Array.from(byValue.values()));
    } catch (e) {
      setRoles([
        { value: 'superadmin', label: 'superadmin' },
        { value: 'admin', label: 'admin' },
        { value: 'waiter', label: 'waiter' },
        { value: 'kitchen', label: 'kitchen' }
      ]);
    }
  };

  const loadInventory = useCallback(async () => {
    const [ingRes, txnRes] = await Promise.all([
      api.get('/api/inventory/ingredients'),
      api.get('/api/inventory/transactions')
    ]);
    setIngredients(ingRes.data);
    setTransactions(txnRes.data);
  }, []);

  const loadCustomers = async () => {
    const res = await api.get('/api/customers');
    setCustomers(Array.isArray(res.data) ? res.data : []);
  };

  const loadCustomerRewards = async () => {
    const res = await api.get('/api/customers/rewards');
    setCustomerRewards(res.data || { salesAmount: 0, rewardPoints: 0 });
  };

  const loadHistoryData = useCallback(async () => {
    try {
      const res = await api.get('/api/reports/history');
      setHistory(res.data || []);
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }, []);

  const addPromotion = async (userId, form) => {
    const payload = {
      title: form.title,
      amount: form.amount ? Number(form.amount) : undefined,
      effectiveDate: form.effectiveDate,
      note: form.note
    };
    await api.post(`/api/promotions/${userId}`, payload);
    const res = await api.get(`/api/promotions/${userId}`);
    setPromotions(res.data);
    loadAll();
  };

  useEffect(() => {
    loadNotifications();
    api.get('/api/subscription/my')
      .then((res) => setSubscriptionInfo(res.data || null))
      .catch(() => {});

    const handlePlanLimit = (e) => {
      const { message, code } = e.detail || {};
      let title = 'Subscription Limit';
      if (code === 'SUBSCRIPTION_EXPIRED') title = 'Subscription Expired';
      if (code === 'SUBSCRIPTION_SUSPENDED') title = 'Subscription Suspended';
      if (code === 'FEATURE_LOCKED') title = 'Feature Locked';

      pushToast({
        title,
        message: message || 'Please upgrade your plan to continue.',
        type: 'error',
        duration: 6000
      });
    };

    const handleSubscriptionBlocked = (e) => {
      setSubscriptionBlocked(e.detail || {
        code: 'SUBSCRIPTION_EXPIRED',
        message: 'Your subscription has expired. Please contact your branch administrator to renew your application subscription.'
      });
    };

    window.addEventListener('app:plan-limit-reached', handlePlanLimit);
    window.addEventListener('app:subscription-blocked', handleSubscriptionBlocked);
    return () => {
      window.removeEventListener('app:plan-limit-reached', handlePlanLimit);
      window.removeEventListener('app:subscription-blocked', handleSubscriptionBlocked);
    };
  }, [pushToast]);

  useEffect(() => {
    if (activeSection === 'dashboard' && !dashboardSnapshotLoadedRef.current) {
      api.get('/api/dashboard', { params: { view: 'initial' } })
        .then(({ data }) => {
          if (dashboardSnapshotLoadedRef.current || data.pending) return;
          setReport(data.report);
          setOverview(data.overview);
        })
        .catch(() => {});
    }
    loadAll(dashboardOptions);
  }, [dashboardOptions]);

  const needsFinanceData = activeSection.startsWith('finance') || activeSection.startsWith('reports') || activeSection.startsWith('inventory:purchases');
  useEffect(() => {
    if (needsFinanceData) {
      loadFinance(financeFilters).catch((error) => console.error('Failed to load finance', error));
    }
  }, [financeFilters, needsFinanceData]);

  useEffect(() => {
    if (activeSection.startsWith('inventory')) {
      loadInventory();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'users') {
      loadUsers();
      loadRoles();
    }
  }, [activeSection]);

  useEffect(() => {
    if (soundEnabled) return undefined;

    const unlockAudio = () => {
      unlockAudioContext();
      if (!audioRef.current) return;
      audioRef.current.play().then(() => {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setSoundEnabled(true);
      }).catch(() => {});
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [soundEnabled]);

  useEffect(() => {
    if (activeSection === 'profile') {
      loadMyProfile();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'customers') {
      loadCustomers();
      loadCustomerRewards();
    }
  }, [activeSection]);

  const loadTransactionHistory = useCallback(
    async (nextFilters = transactionFilters, page = transactionMeta.page, limit = transactionMeta.limit) => {
      const res = await api.get('/api/reports/transactions', {
        params: { ...nextFilters, page, limit }
      });
      const payload = res.data;
      if (Array.isArray(payload?.data)) {
        setTransactionHistory(payload.data);
        setTransactionMeta({ page: payload.page || page, limit: payload.limit || limit, total: payload.total || 0 });
        return;
      }
      setTransactionHistory(Array.isArray(payload) ? payload : []);
    },
    [transactionFilters, transactionMeta.page, transactionMeta.limit]
  );

  const loadDashboardExtras = useCallback(async () => {
    const [orderRes, overviewRes, financeRes] = await Promise.all([
      api.get('/api/reports/order-dashboard'),
      api.get('/api/reports/overview-dashboard'),
      api.get('/api/reports/finance-dashboard')
    ]);
    setOrderDashboardData(orderRes.data);
    setOverviewDashboardData(overviewRes.data);
    setFinanceDashboardData(financeRes.data);
    await loadTransactionHistory(transactionFilters, transactionMeta.page, transactionMeta.limit);
  }, [loadTransactionHistory, transactionFilters, transactionMeta.page, transactionMeta.limit]);

  useEffect(() => {
    if (activeSection === 'dashboard' && !dashboardLoadedRef.current) {
      dashboardLoadedRef.current = true;
      loadDashboardExtras();
    }
  }, [activeSection, loadDashboardExtras]);

  const loadOrdersPage = async (page = ordersPage, limit = ordersLimit, category = ordersFilter, orderType = orderTypeFilter) => {
    const requestId = ++ordersRequestRef.current;
    const eventSequence = orderEventsRef.current.sequence;
    if (ordersLoadedRef.current) setOrdersRefreshing(true);
    else setOrdersLoading(true);
    setOrdersLoadError(false);
    try {
      const res = await api.get('/api/orders', { params: { paginate: 1, page, limit, category, orderType } });
      if (requestId !== ordersRequestRef.current) return;
      const payload = res.data;
      const applyOrders = (incoming) => {
        setOrders((previous) => {
          const existing = new Map(previous.map((order) => [order._id, order]));
          const snapshot = incoming.map((order) => {
            const current = existing.get(order._id);
            return current && !isOrderNewerOrEqual(order, current) ? current : order;
          });
          const events = orderEventsRef.current.events.filter((event) => event.sequence > eventSequence);
          return mergeLiveOrders(snapshot, events, { page, limit, category, orderType });
        });
        ordersLoadedRef.current = true;
      };
      if (payload.success && Array.isArray(payload.data)) {
        applyOrders(payload.data);
        setOrdersTotal(payload.pagination?.total || 0);
        setOrdersPage(payload.pagination?.page || page);
        setOrdersLimit(payload.pagination?.limit || limit);
      } else if (Array.isArray(payload.data)) {
        applyOrders(payload.data);
      } else if (Array.isArray(payload)) {
        applyOrders(payload);
      } else {
        applyOrders([]);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
      if (requestId === ordersRequestRef.current) setOrdersLoadError(true);
    } finally {
      if (requestId === ordersRequestRef.current) {
        setOrdersLoading(false);
        setOrdersRefreshing(false);
      }
    }
  };
  loadOrdersPageRef.current = loadOrdersPage;

  useEffect(() => {
    if (activeSection !== 'orders' || liveOrderState.connection === 'live') return;
    const timer = window.setInterval(() => void loadOrdersPageRef.current?.(), 15000);
    return () => window.clearInterval(timer);
  }, [activeSection, liveOrderState.connection]);

  useEffect(() => {
    if (activeSection === 'orders') {
      loadOrdersPage(ordersPage, ordersLimit, ordersFilter, orderTypeFilter);
    }
  }, [activeSection, ordersPage, ordersLimit, ordersFilter, orderTypeFilter]);

  useEffect(() => {
    if (activeSection === 'tables:qr') {
      loadQrCodes();
    } else if (activeSection.startsWith('tables')) {
      if (activeSection === 'tables:table') void loadOrderTables();
      loadSpaces();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'history') {
      loadHistoryData();
    }
  }, [activeSection, loadHistoryData]);

  useEffect(() => {
    ensureNotificationPermission();
    const socket = createSocket();
    let notificationRefreshTimer;
    const pendingOrderNotifications = new Set();
    const scheduleOrderNotificationRefresh = (payload) => {
      if (payload?.type !== 'order:new' || !payload.orderId) return;
      const branch = getBranchId();
      if (payload.branchId && branch && String(payload.branchId) !== String(branch)) return;
      pendingOrderNotifications.add(String(payload.orderId));
      window.clearTimeout(notificationRefreshTimer);
      notificationRefreshTimer = window.setTimeout(() => {
        const received = new Set(orderEventsRef.current.events.map((event) => String(event.order._id)));
        const missed = [...pendingOrderNotifications].some((id) => !received.has(id));
        pendingOrderNotifications.clear();
        if (missed && activeSectionRef.current === 'orders') void loadOrdersPageRef.current?.();
      }, 300);
    };
    orderNotificationRef.current = scheduleOrderNotificationRefresh;
    const recordOrderEvent = (order, kind) => {
      if (!order?._id) return false;
      const branch = order.branchId?._id || order.branchId;
      const currentBranch = getBranchId();
      if (branch && currentBranch && String(branch) !== String(currentBranch)) return false;
      const journal = orderEventsRef.current;
      journal.sequence += 1;
      journal.events.push({ sequence: journal.sequence, order, kind });
      if (journal.events.length > 200) journal.events.shift();
      setLiveOrderState((prev) => ({ ...prev, lastEventAt: new Date().toISOString() }));
      return true;
    };

    socket.on('socket:joined', () => {
      setLiveOrderState((prev) => ({ ...prev, connection: 'live' }));
      // Recover orders created while disconnected or before the room was joined.
      if (activeSectionRef.current === 'orders') void loadOrdersPageRef.current?.();
    });
    socket.on('disconnect', () => {
      setLiveOrderState((prev) => ({ ...prev, connection: 'reconnecting' }));
    });
    socket.on('socket:error', () => {
      setLiveOrderState((prev) => ({ ...prev, connection: 'reconnecting' }));
    });

    socket.on('socket:error', (payload) => {
      pushToast({
        id: `socket-error-${payload?.message || 'unknown'}`,
        title: 'Realtime connection issue',
        message: payload?.message || 'Socket join failed.',
        type: 'error',
        sound: false,
        duration: 4500
      });
    });

    socket.on('connect_error', (error) => {
      setLiveOrderState((prev) => ({ ...prev, connection: 'reconnecting' }));
      pushToast({
        id: `socket-connect-${error?.message || 'unknown'}`,
        title: 'Realtime disconnected',
        message: error?.message || 'Socket connection failed.',
        type: 'error',
        sound: false,
        duration: 4500
      });
    });

    socket.on('notify', (payload) => {
      setNotifications((prev) => [{ ...payload, read: false }, ...prev].slice(0, 50));
      scheduleOrderNotificationRefresh(payload);
      if (payload.type === 'waiter:request') {
        pushToast({
          id: payload.id || `waiter-req-${Date.now()}`,
          title: 'Waiter Requested',
          message: payload.message || `Table ${payload.tableNumber || ''} is requesting a waiter.`,
          type: 'info'
        });
        pushSystemNotification({
          title: 'Waiter Requested',
          body: payload.message || `Table ${payload.tableNumber || ''} is requesting a waiter.`,
          tag: `waiter-request-${payload.tableNumber || 'table'}`
        });
      }
      if (payload.type === 'order:status') {
        pushToast({
          id: payload._id || payload.id || `order-status-${payload.orderId || Date.now()}`,
          title: 'Order Status Updated',
          message: payload.message || 'Kitchen updated an order status.',
          type: 'info'
        });
        pushSystemNotification({
          title: 'Order Status Updated',
          body: payload.message || 'Kitchen updated an order status.',
          tag: `admin-order-status-${payload.orderId || Date.now()}`
        });
      }
      if (payload.type === 'order:paid') {
        pushToast({
          id: payload._id || payload.id || `order-paid-${payload.orderId || Date.now()}`,
          title: 'Order Checkout Completed',
          message: payload.message || 'An order has been checked out.',
          type: 'success'
        });
        pushSystemNotification({
          title: 'Order Checkout Completed',
          body: payload.message || 'An order has been checked out.',
          tag: 'order-paid'
        });
        loadOverviewOnly();
      }
    });

    const handleNewOrder = (order) => {
      if (!recordOrderEvent(order, 'new')) return;
      setOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        const currentFilter = ordersFilterRef.current;
        if (currentFilter === 'paid' || currentFilter === 'cancelled') return prev;
        return [order, ...prev];
      });
      
      const tableLabel = order?.table?.tableNumber ? `Table ${order.table.tableNumber}` : 'Takeaway';
      pushToast({
        id: order._id,
        title: 'New Order Received',
        message: `${tableLabel} has a new order.`,
        type: 'success'
      });

      pushSystemNotification({
        title: 'New Order Received',
        body: `Table ${order?.table?.tableNumber || '-'} has a new order.`,
        tag: 'order-new'
      });
      loadOverviewOnly();
    };

    const handleOrderUpdate = (order) => {
      if (!recordOrderEvent(order, 'update')) return;
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === order._id);
        const currentFilter = ordersFilterRef.current;
        const isPaid = order?.status === 'paid' || order?.paymentStatus === 'paid';
        const isCancelled = order?.status === 'cancelled';
        const hasVoidedItem = (order?.items || []).some((it) => it.voided);

        if (currentFilter === 'active' && (isPaid || isCancelled)) {
          return prev.filter((o) => o._id !== order._id);
        }
        if (currentFilter === 'paid' && !isPaid) {
          return prev.filter((o) => o._id !== order._id);
        }
        if (currentFilter === 'cancelled' && !isCancelled) {
          return prev.filter((o) => o._id !== order._id);
        }
        if (currentFilter === 'voided' && !isCancelled && !hasVoidedItem) {
          return prev.filter((o) => o._id !== order._id);
        }
        if (exists) {
          return prev.map((o) =>
            o._id === order._id ? (isOrderNewerOrEqual(order, o) ? order : o) : o
          );
        }
        return [order, ...prev];
      });
      loadOverviewOnly();
    };
    const unsubscribeOrders = subscribeToOrderEvents(socket, {
      onNew: handleNewOrder,
      onUpdate: handleOrderUpdate
    });

    socket.on('tables:update', (table) => {
      setTables((prev) => prev.map((t) => (t._id === table._id ? table : t)));
      loadOverviewOnly();
    });

    return () => {
      window.clearTimeout(notificationRefreshTimer);
      orderNotificationRef.current = null;
      unsubscribeOrders();
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    return initPushAndForegroundListener({
      pushToast,
      onOrderNotification: (data) => orderNotificationRef.current?.(data)
    });
  }, [pushToast]);

  const createUser = async () => {
    try {
      await api.post('/api/users', userForm);
      setUserForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'waiter',
        status: 'active',
        dateOfJoining: '',
        salary: '',
        shiftStart: '',
        shiftEnd: ''
      });
      loadAll();
    } catch (error) {
      if (error.response?.data?.code === 'PLAN_LIMIT_REACHED') return;
      pushToast({
        title: 'User creation failed',
        message: error.response?.data?.message || 'Email or phone already exists.',
        type: 'error'
      });
    }
  };

  const setUserStatus = async (userId, status) => {
    await api.patch(`/api/users/${userId}/status`, { status });
    loadUsers();
  };

  const assignUserRole = async (userId, role) => {
    if (!role) return;
    const payload = role._id
      ? { roleId: role._id }
      : { roleName: role.value || role.name || role.label };
    await api.patch(`/api/users/${userId}/role`, payload);
    loadUsers();
  };

  const editUser = async (user, payload) => {
    try {
      const { status, ...updatePayload } = payload;
      await api.put(`/api/users/${user._id}`, updatePayload);
      if (status && status !== user.status) {
        await api.patch(`/api/users/${user._id}/status`, { status });
      }
      loadAll();
    } catch (error) {
      pushToast({
        title: 'Update failed',
        message: error.response?.data?.message || 'Failed to update user',
        type: 'error'
      });
    }
  };

  const deleteUser = async (user) => {
    try {
      await api.delete(`/api/users/${user._id}`);
      loadUsers();
    } catch (error) {
      pushToast({
        title: 'Delete failed',
        message: error.response?.data?.message || 'Unable to delete user',
        type: 'error'
      });
    }
  };

  const createCustomer = async () => {
    try {
      const payload = {
        ...customerForm,
        loyaltyDiscount: customerForm.loyaltyDiscount ? Number(customerForm.loyaltyDiscount) : 0,
        openingAmount: customerForm.openingAmount ? Number(customerForm.openingAmount) : 0,
        creditLimit: customerForm.creditLimit ? Number(customerForm.creditLimit) : 0,
        creditTermDays: customerForm.creditTermDays ? Number(customerForm.creditTermDays) : 0
      };
      await api.post('/api/customers', payload);
      setCustomerForm({
        name: '',
        email: '',
        phone: '',
        loyaltyDiscount: '',
        openingBalanceType: 'dr',
        openingAmount: '',
        legalName: '',
        taxNumber: '',
        creditLimit: '',
        creditTermDays: '',
        dob: '',
        address: ''
      });
      loadCustomers();
    } catch (error) {
      if (error.response?.data?.code === 'PLAN_LIMIT_REACHED') return;
      pushToast({
        title: 'Customer error',
        message: error.response?.data?.message || 'Failed to add customer',
        type: 'error'
      });
    }
  };

  const updateCustomer = async (id, payload) => {
    try {
      await api.put(`/api/customers/${id}`, payload);
      loadCustomers();
    } catch (error) {
      pushToast({
        title: 'Update failed',
        message: error.response?.data?.message || 'Failed to update customer',
        type: 'error'
      });
    }
  };

  const saveCustomerRewards = async () => {
    try {
      await api.put('/api/customers/rewards', {
        salesAmount: Number(customerRewards.salesAmount || 0),
        rewardPoints: Number(customerRewards.rewardPoints || 0)
      });
    } catch (error) {
      pushToast({
        title: 'Rewards update failed',
        message: error.response?.data?.message || 'Failed to update rewards',
        type: 'error'
      });
    }
  };

  const createTable = async () => {
    try {
      const tableNumber = Number.parseInt(tableForm.tableNumber, 10);
      if (!tableNumber) return alert('Enter a valid table number');
      await api.post('/api/tables', {
        tableNumber,
        name: tableForm.name || undefined,
        type: tableForm.type || undefined,
        capacity: tableForm.capacity ? Number(tableForm.capacity) : undefined,
        charge: tableForm.charge ? Number(tableForm.charge) : undefined
      });
      setTableForm({ tableNumber: '', name: '', type: '', capacity: '', charge: '' });
      loadAll();
    } catch (error) {
      if (error.response?.data?.code === 'PLAN_LIMIT_REACHED') return;
      alert(error.response?.data?.message || 'Failed to add table');
    }
  };

  const freeTable = async (tableId) => {
    await api.patch(`/api/tables/${tableId}/free`);
    loadAll();
  };

  const handleAdminSubmitDeliveryOrder = async (deliveryDetails) => {
    try {
      const payload = {
        orderType: 'delivery',
        customerName: deliveryDetails.customerName || 'Walk-in Customer',
        customerPhone: deliveryDetails.customerPhone || undefined,
        deliveryAddress: deliveryDetails.deliveryAddress || undefined,
        deliveryPlatform: deliveryDetails.deliveryPlatform || undefined,
        specialInstructions: deliveryDetails.notes || undefined,
        assignedStaff: deliveryDetails.assignedStaffId || undefined,
        assignedRider: deliveryDetails.assignedRiderId || undefined,
        items: adminOrderItems.map(i => ({
          menuItem: i.menuItem?._id || i.menuItem,
          quantity: i.quantity,
          variantId: i.variantId || i.variant?._id,
          variantName: i.variantName || i.variant?.name,
          variantPrice: i.variantPrice || i.variant?.price,
          addOnIds: getAddOnIds(i),
          itemNote: i.itemNote
        }))
      };
      if (payload.items.length === 0) return;
      const res = await api.post('/api/orders', payload);
      setLastCreatedOrder(res.data);
      setShowAdminDeliveryOrderModal(false);
      setShowAdminSuccessPopup(true);
      playSound('success');
      pushToast({ title: 'Delivery Confirmed', message: `Delivery Order is now booked.`, type: 'success' });
      setOrders((previous) => [res.data, ...previous.filter((order) => order._id !== res.data._id)]);
      void loadOrderTables();
      if (activeSection.startsWith('orders')) void loadOrdersPage().catch(console.error);
      setAdminOrderItems([]);
    } catch (error) {
      pushToast({ title: 'Order Failed', message: error.response?.data?.message || 'Failed to create delivery order', type: 'error' });
      playSound('error');
    }
  };

  const handleAdminSubmitOrder = async () => {
    try {
      const type = selectedOrderTarget?.type || 'table';
      const orderTypeMap = {
        'table': 'dine_in',
        'customer': 'takeaway',
        'staff': 'staff'
      };

      const payload = {
        table: type === 'table' ? selectedOrderTarget.id : undefined,
        customerId: type === 'customer' ? selectedOrderTarget.id : undefined,
        staffId: type === 'staff' ? selectedOrderTarget.id : undefined,
        customerName: selectedOrderTarget?.name || 'Walk-in Customer',
        orderType: adminOrderType || orderTypeMap[type] || 'dine_in',
        items: adminOrderItems.map(i => ({
          menuItem: i.menuItem?._id || i.menuItem,
          quantity: i.quantity,
          variantId: i.variantId || i.variant?._id,
          variantName: i.variantName || i.variant?.name,
          variantPrice: i.variantPrice || i.variant?.price,
          addOnIds: getAddOnIds(i),
          itemNote: i.itemNote
        })),
        assignedStaff: adminOrderWaiterId || undefined
      };
      const res = await api.post('/api/orders', payload);
      setLastCreatedOrder(res.data);
      setShowAdminConfirmModal(false);
      setShowAdminSuccessPopup(true);
      playSound('success');
      const targetLabel = res.data.table ? `Table ${res.data.table.tableNumber}` : `${res.data.orderType} Order`;
      pushToast({ title: 'Order Confirmed', message: `${targetLabel} is now booked.`, type: 'success' });
      setOrders((previous) => [res.data, ...previous.filter((order) => order._id !== res.data._id)]);
      void loadOrderTables();
      if (activeSection.startsWith('orders')) void loadOrdersPage().catch(console.error);
      // Reset form
      setAdminOrderItems([]);
      setAdminOrderWaiterId('');
      setAdminOrderTableId('');
      setSelectedOrderTarget(null);
    } catch (error) {
      pushToast({ title: 'Order Failed', message: error.response?.data?.message || 'Failed to create order', type: 'error' });
      playSound('error');
    }
  };

  const updateTable = async (tableId, payload) => {
    await api.put(`/api/tables/${tableId}`, payload);
    loadAll();
  };

  const deleteTable = async (tableId) => {
    await api.delete(`/api/tables/${tableId}`);
    loadAll();
  };

  const createSpace = async () => {
    await api.post('/api/spaces', {
      name: spaceForm.name,
      type: spaceForm.type || undefined,
      capacity: spaceForm.capacity ? Number(spaceForm.capacity) : undefined,
      charge: spaceForm.charge ? Number(spaceForm.charge) : undefined
    });
    setSpaceForm({ name: '', type: '', capacity: '', charge: '' });
    loadSpaces();
  };

  const updateSpace = async (id, payload) => {
    await api.put(`/api/spaces/${id}`, payload);
    loadSpaces();
  };

  const deleteSpace = async (id) => {
    await api.delete(`/api/spaces/${id}`);
    loadSpaces();
  };

  const createMenu = async () => {
    if (menuCreateRef.current) return;
    try {
      menuCreateRef.current = true;
      const price = Number(menuForm.price);
      if (!menuForm.name || !menuForm.category || Number.isNaN(price)) {
        return alert('Fill out menu name, category, and price');
      }
      const res = await api.post('/api/menus', { name: menuForm.name, category: menuForm.category, price, imageUrl: menuForm.imageUrl });
      invalidateCatalog();
      setMenuForm({ name: '', category: '', price: '', imageUrl: '' });
    } catch (error) {
      if (error.response?.data?.code === 'PLAN_LIMIT_REACHED') return;
      alert(error.response?.data?.message || 'Failed to add menu');
    } finally {
      menuCreateRef.current = false;
    }
  };

  const createDish = async (payload) => {
    try {
      await api.post('/api/menus', payload);
      invalidateCatalog();
    } catch (error) {
      if (error.response?.data?.code === 'PLAN_LIMIT_REACHED') return;
      alert(error.response?.data?.message || 'Failed to add dish');
    }
  };

  const updateDish = async (id, payload) => {
    try {
      await api.put(`/api/menus/${id}`, payload);
      invalidateCatalog();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update dish');
    }
  };

  const deleteDish = async (id) => {
    try {
      await api.delete(`/api/menus/${id}`);
      invalidateCatalog();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete dish');
    }
  };

  const editMenu = async (menu) => {
    const name = prompt('Menu name', menu.name);
    if (!name) return;
    const category = prompt('Category', menu.category);
    if (!category) return;
    const priceRaw = prompt('Price', String(menu.price));
    const price = Number(priceRaw);
    if (Number.isNaN(price)) return;
    const imageUrl = prompt('Image URL (leave blank to keep current)', menu.imageUrl || '') || menu.imageUrl;
    await api.put(`/api/menus/${menu._id}`, { name, category, price, imageUrl });
    invalidateCatalog();
  };

  const payOrder = async (payload) => {
    const orderId = typeof payload === 'string' ? payload : payload?.orderId;
    const method =
      typeof payload === 'object' && payload.paymentMethod
        ? payload.paymentMethod
        : paymentMethods[orderId] || 'cash';
    try {
      const res = await api.post(`/api/bills/${orderId}/pay`, {
        paymentMethod: method,
        paymentStatus: payload?.paymentStatus || 'paid',
        payments: payload?.payments,
        customerId: payload?.customerId,
        customerName: payload?.customerName,
        discountType: payload?.discountType,
        discountValue: payload?.discountValue,
        tenderAmount: payload?.tenderAmount,
        taxRate: payload?.taxRate,
        tipsAmount: payload?.tipsAmount,
        roundOff: payload?.roundOff
      });
      
      const updatedOrder = res.data?.order || res.data;
      
      pushToast({
        title: 'Checkout Successful',
        message: `Order #${updatedOrder.invoiceNo || orderId.slice(-4)} has been finalized.`,
        type: 'success'
      });

      void loadAll().catch((err) => {
        console.error('Background dashboard refresh failed:', err);
      });
      if (activeSection === 'orders') {
        void loadOrdersPage(ordersPage, ordersLimit, ordersFilter).catch((err) => {
          console.error('Background orders refresh failed:', err);
        });
      }
      
      return updatedOrder;
    } catch (error) {
      pushToast({
        title: 'Checkout Failed',
        message: error.response?.data?.message || 'Failed to process payment',
        type: 'error'
      });
      return null;
    }
  };

  const printBill = async (orderId, type = 'bill') => {
    // Open a tab/window immediately to preserve user-gesture context on mobile browsers.
    const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=900,height=700');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups and try printing again.');
      return;
    }
    printWindow.document.write('<p style="font-family:sans-serif;padding:16px">Preparing ' + (type === 'kot' ? 'KOT' : 'Invoice') + '...</p>');
    printWindow.document.close();

    try {
      const res = await api.get(`/api/bills/${orderId}`);
      const bill = res.data;
      const e = escapeHtml;
      const html = `
        <html>
          <head>
            <title>${e(type === 'kot' ? 'KOT' : 'Invoice')} - ${e(bill.orderType === 'delivery' ? 'Delivery' : bill.orderType === 'takeaway' ? 'Takeaway' : `Table ${bill.tableNumber}`)}</title>
            <style>
              body { font-family: sans-serif; padding: 20px; line-height: 1.4; }
              h2 { margin-bottom: 5px; text-transform: uppercase; }
              hr { border: none; border-top: 1px dashed #000; margin: 15px 0; }
              ul { list-style: none; padding: 0; }
              li { margin-bottom: 5px; display: flex; justify-content: space-between; }
              .customer-info { margin-top: 10px; padding: 10px 0; border-top: 1px dashed #000; }
              .total-row { margin-top: 10px; font-weight: bold; font-size: 1.2em; border-top: 1px solid #000; padding-top: 10px; }
            </style>
          </head>
          <body>
            <h2>${e(type === 'kot' ? 'KITCHEN ORDER TICKET' : (bill.orderType === 'delivery' ? 'DELIVERY INVOICE' : bill.orderType === 'takeaway' ? 'TAKEAWAY INVOICE' : `Bill for Table ${bill.tableNumber}`))}</h2>
            <p><strong>Order ID:</strong> ${e(bill.invoiceNo || bill.kotNo || bill.orderId)}</p>
            <p><strong>Time:</strong> ${e(new Date(bill.createdAt).toLocaleString())}</p>
            
            ${bill.orderType === 'delivery' || bill.orderType === 'takeaway' ? `
              <div class="customer-info">
                <p style="margin: 2px 0;"><strong>Customer:</strong> ${e(bill.customerName || 'Walk-in Customer')}</p>
                ${bill.customerPhone ? `<p style="margin: 2px 0;"><strong>Number:</strong> ${e(bill.customerPhone)}</p>` : ''}
                ${bill.deliveryAddress ? `<p style="margin: 2px 0;"><strong>Address:</strong> ${e(bill.deliveryAddress)}</p>` : ''}
                ${bill.deliveryPlatform ? `<p style="margin: 2px 0;"><strong>Platform:</strong> ${e(bill.deliveryPlatform)}</p>` : ''}
              </div>
            ` : `
              <p><strong>Table:</strong> ${e(bill.tableNumber || 'N/A')}</p>
              <p><strong>Waiter:</strong> ${e(bill.waiter || 'N/A')}</p>
            `}
            
            <hr />
            <ul>
              ${bill.items
                .map((item) => `
                  <li>
                    <span>${e(item.name)} x ${e(item.quantity)}</span>
                    ${type !== 'kot' ? `<span>NPR ${e(Number(item.price).toFixed(2))}</span>` : ''}
                  </li>
                `)
                .join('')}
            </ul>
            
            ${type !== 'kot' ? `
              <div class="total-row">
                <span>Total:</span>
                <span>NPR ${e(Number(bill.totalAmount).toFixed(2))}</span>
              </div>
            ` : ''}
            
            <div style="margin-top: 30px; text-align: center; font-size: 0.9em;">
              <p>${type === 'kot' ? 'FOR KITCHEN USE ONLY' : 'THANK YOU FOR YOUR PATRONAGE!'}</p>
            </div>
          </body>
        </html>
      `;
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      }, 500);
    } catch (err) {
      console.error('Print failed:', err);
      printWindow.document.open();
      printWindow.document.write('<p style="color:red;padding:16px">Error loading bill data. Please try again.</p>');
      printWindow.document.close();
    }
  };

  const markAllRead = async () => {
    await api.patch('/api/notifications/read/all');
    loadNotifications();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const sectionTitle = useMemo(() => {
    if (activeSection.startsWith('menu')) return 'Menu';
    if (activeSection.startsWith('tables')) return 'Table & Space';
    if (activeSection.startsWith('inventory')) return 'Inventory';
    if (activeSection.startsWith('finance')) return 'Finance';
    if (activeSection.startsWith('reports')) return 'Reports';
    if (activeSection.startsWith('settings')) return 'Settings';
    const map = {
      dashboard: 'Dashboard',
      orders: 'Orders',
      users: 'Users',
      customers: 'Customers',
      website: 'Website',
      notifications: 'Notifications',
      history: 'History',
      menus: 'Menus'
    };
    return map[activeSection] || 'Admin';
  }, [activeSection]);

  const frequentItems = useMemo(() => {
    const itemCounts = {};
    history.forEach((entry) => {
      entry.items.forEach((item) => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
      });
    });
    return Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [history]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  useEffect(() => {
    if (!canAccessAdminSection(activeSection) && activeSection !== fallbackSection) {
      setActiveSection(fallbackSection);
    }
  }, [activeSection, canAccessAdminSection, fallbackSection]);

  // Sync URL path with activeSection (only on mount)
  useEffect(() => {
    const path = location.pathname;
    const adminPath = path.replace('/admin/', '');
    
    // Map URL to section
    const pathToSection = {
      '': 'dashboard',
      'dashboard': 'dashboard',
      'orders': 'orders',
      'users': 'users',
      'customers': 'customers',
      'tables': 'tables:table',
      'tables/table': 'tables:table',
      'tables/space': 'tables:space',
      'tables/qr': 'tables:qr',
      'menus': 'menus',
      'menus/categories': 'menu:categories',
      'menus/dishes': 'menu:dishes',
      'menus/addons': 'menu:addons',
      'menus/submenus': 'menu:submenus',
      'menus/combos': 'menu:combos',
      'reports': 'reports',
      'reports/company': 'reports:company',
      'reports/sales': 'reports:sales',
      'reports/items': 'reports:items',
      'reports/staff': 'reports:staff',
      'reports/customer': 'reports:customer',
      'history': 'history',
      'promotions': 'promotions',
      'inventory': 'inventory',
      'inventory/ingredients': 'inventory:ingredients',
      'inventory/purchases': 'inventory:purchases',
      'inventory/suppliers': 'inventory:suppliers',
      'finance': 'finance',
      'finance/daybook': 'finance:daybook',
      'finance/sales': 'finance:sales',
      'finance/purchase': 'finance:purchase',
      'finance/income': 'finance:income',
      'finance/expenses': 'finance:expenses',
      'finance/transactions': 'finance:transactions',
      'website': 'website',
      'profile': 'profile',
      'settings': 'settings',
      'settings/restaurant-details': 'settings:restaurant-details',
      'settings/branches': 'settings:branches',
      'settings/roles': 'settings:roles',
      'settings/permissions': 'settings:permissions',
      'settings/taxes': 'settings:taxes',
      'settings/payment-methods': 'settings:payment-methods',
      'settings/printers': 'settings:printers',
      'settings/webhooks': 'settings:webhooks',
      'notifications': 'notifications'
    };
    
    const section = pathToSection[adminPath] || 'dashboard';
    if (section !== activeSection) {
      setActiveSection(section);
    }
  }, []); // Empty deps - only run once on mount

  // Update URL when activeSection changes (but not on initial load)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    const sectionToPath = {
      'dashboard': '/admin/dashboard',
      'orders': '/admin/orders',
      'orders:delivery': '/admin/orders/delivery',
      'users': '/admin/users',
      'customers': '/admin/customers',
      'tables:table': '/admin/tables/table',
      'tables:space': '/admin/tables/space',
      'tables:qr': '/admin/tables/qr',
      'menus': '/admin/menus',
      'menu:categories': '/admin/menus/categories',
      'menu:dishes': '/admin/menus/dishes',
      'menu:addons': '/admin/menus/addons',
      'menu:submenus': '/admin/menus/submenus',
      'menu:combos': '/admin/menus/combos',
      'reports': '/admin/reports',
      'reports:company': '/admin/reports/company',
      'reports:sales': '/admin/reports/sales',
      'reports:items': '/admin/reports/items',
      'reports:staff': '/admin/reports/staff',
      'reports:customer': '/admin/reports/customer',
      'history': '/admin/history',
      'promotions': '/admin/promotions',
      'inventory': '/admin/inventory',
      'inventory:ingredients': '/admin/inventory/ingredients',
      'inventory:purchases': '/admin/inventory/purchases',
      'inventory:suppliers': '/admin/inventory/suppliers',
      'finance': '/admin/finance',
      'finance:dashboard': '/admin/finance',
      'finance:daybook': '/admin/finance/daybook',
      'finance:sales': '/admin/finance/sales',
      'finance:purchase': '/admin/finance/purchase',
      'finance:income': '/admin/finance/income',
      'finance:expenses': '/admin/finance/expenses',
      'finance:transactions': '/admin/finance/transactions',
      'website': '/admin/website',
      'profile': '/admin/profile',
      'settings': '/admin/settings',
      'settings:restaurant-details': '/admin/settings/restaurant-details',
      'settings:branches': '/admin/settings/branches',
      'settings:roles': '/admin/settings/roles',
      'settings:permissions': '/admin/settings/permissions',
      'settings:taxes': '/admin/settings/taxes',
      'settings:payment-methods': '/admin/settings/payment-methods',
      'settings:printers': '/admin/settings/printers',
      'settings:webhooks': '/admin/settings/webhooks',
      'notifications': '/admin/notifications'
    };
    
    const newPath = sectionToPath[activeSection] || '/admin';
    if (location.pathname !== newPath) {
      navigate(newPath, { replace: true });
    }
  }, [activeSection]);

  const handleMobileLogout = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (err) {
      console.error('Mobile logout failed:', err);
      clearSession();
      window.location.href = '/login';
    }
  };

  return (
    <div className={`admin-shell ${isMobile ? 'mobile-app-shell' : ''}`}>
      <NotificationToasts notifications={toasts} />
      <AdminHeader
        isMobile={isMobile}
        sectionTitle={sectionTitle}
        organizationName={orgName}
        restaurantName={restaurantName}
        currentUser={currentUser}
        showSettingsMenu={isSuperAdmin}
        branchOpen={branchOpen}
        onToggleBranch={() => setBranchOpen((prev) => !prev)}
        branches={branches}
        activeBranchId={activeBranchId}
        onSelectBranch={(branch) => {
          setBranchId(branch.branchId || branch._id);
          window.location.reload();
        }}
        onOpenSetting={isSuperAdmin ? (settingId) => setActiveSection(`settings:${settingId}`) : undefined}
        onLogout={handleMobileLogout}
      />
      <div className={`admin-body ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        <div className={`sidebar-placeholder ${sidebarOpen ? '' : 'closed'}`}>
          <AdminSidebar
            activeSection={activeSection}
            onSelect={setActiveSection}
            isOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            unreadCount={unreadCount}
            subscriptionInfo={subscriptionInfo}
          />
        </div>

        <div className="content">
          {subscriptionBlocked && (
            <div style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(15, 23, 42, 0.92)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px'
            }}>
              <div style={{
                maxWidth: '460px',
                width: '100%',
                background: '#ffffff',
                borderRadius: '20px',
                padding: '28px',
                textAlign: 'center',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)'
              }}>
                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
                  {subscriptionBlocked.code === 'SUBSCRIPTION_SUSPENDED' ? 'Subscription Suspended' : 'Subscription Expired'}
                </h2>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: 1.6, margin: '0 0 20px' }}>
                  {subscriptionBlocked.message || 'Your subscription has expired. Please contact your branch administrator to renew your application subscription.'}
                </p>
                <button
                  type="button"
                  onClick={handleMobileLogout}
                  style={{
                    background: '#ea580c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '10px 22px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Back to Login
                </button>
              </div>
            </div>
          )}

          {subscriptionInfo?.trialNotification && !subscriptionBlocked && (
            <div
              onClick={() => setActiveSection('settings:billing')}
              style={{
                cursor: 'pointer',
                margin: '12px 16px 0',
                padding: '10px 14px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                border: subscriptionInfo.trialNotification.level === 'critical'
                  ? '1px solid #fecdd3'
                  : subscriptionInfo.trialNotification.level === 'warning'
                    ? '1px solid #fde68a'
                    : '1px solid #bfdbfe',
                background: subscriptionInfo.trialNotification.level === 'critical'
                  ? '#fff1f2'
                  : subscriptionInfo.trialNotification.level === 'warning'
                    ? '#fffbeb'
                    : '#eff6ff',
                color: subscriptionInfo.trialNotification.level === 'critical'
                  ? '#be123c'
                  : subscriptionInfo.trialNotification.level === 'warning'
                    ? '#b45309'
                    : '#1d4ed8'
              }}
            >
              <span>
                <strong>{subscriptionInfo.trialNotification.title}:</strong> {subscriptionInfo.trialNotification.message}
              </span>
              <span style={{ textDecoration: 'underline', whiteSpace: 'nowrap' }}>View Billing</span>
            </div>
          )}

          <div
            className={`section-wrapper${activeSection === 'settings:invoice-setting' ? ' invoice-settings-wrapper' : ''}`}
            key={activeSection}
          >
          {activeSection === 'dashboard' && canAccessAdminSection('dashboard') && (
            <AdminOverview
              report={report}
              onNavigate={setActiveSection}
              canNavigate={canAccessAdminSection}
              overview={overview}
              orderDashboardData={orderDashboardData}
              overviewDashboardData={overviewDashboardData}
              financeDashboardData={financeDashboardData}
              transactionHistory={transactionHistory}
              transactionMeta={transactionMeta}
              transactionFilters={transactionFilters}
              onTransactionFilterChange={(next) => {
                const merged = { ...transactionFilters, ...next };
                setTransactionFilters(merged);
                loadTransactionHistory(merged, 1, transactionMeta.limit);
              }}
              onTransactionPageChange={(nextPage) => loadTransactionHistory(transactionFilters, nextPage, transactionMeta.limit)}
              onTransactionLimitChange={(nextLimit) => loadTransactionHistory(transactionFilters, 1, nextLimit)}
              onTransactionExport={async () => {
                try {
                  const res = await api.get('/api/reports/transactions', {
                    params: { ...transactionFilters, page: 1, limit: 1000 }
                  });
                  const exportRows = res.data?.data || transactionHistory || [];
                  const headers = ['Status', 'Entry Date', 'TXN Date', 'TXN No', 'Particular', 'TXN Type', 'Parties', 'PMT Mode', 'Amount', 'Entry By'];
                  const lines = exportRows.map((row) => [
                    row.status || '',
                    row.entryDate ? new Date(row.entryDate).toLocaleDateString() : '',
                    row.txnDate ? new Date(row.txnDate).toLocaleDateString() : '',
                    row.txnNo || '',
                    row.particular || '',
                    row.txnType || '',
                    row.parties || '',
                    row.paymentMode || '',
                    Number(row.amount || 0),
                    row.entryBy || ''
                  ]);
                  const csv = [headers, ...lines]
                    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
                    .join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
                  a.click();
                  URL.revokeObjectURL(url);
                } catch (err) {
                  pushToast({
                    id: `tx-export-err-${Date.now()}`,
                    title: 'Export Failed',
                    message: err?.response?.data?.message || 'Could not export transactions.',
                    type: 'error'
                  });
                }
              }}
              dashboardOptions={dashboardOptions}
              onChangeDashboardOptions={setDashboardOptions}
            />
          )}
          {activeSection === 'notifications' && canAccessAdminSection('notifications') && (
            <NotificationPage
              notifications={notifications}
              filters={notificationFilters}
              onFilterChange={(next) => {
                const merged = { ...notificationFilters, ...next };
                setNotificationFilters(merged);
                loadNotifications(merged);
              }}
              onMarkAll={markAllRead}
            />
          )}
          {activeSection === 'orders' && canAccessAdminSection('orders') && (() => {
            const activeKots = orders
              .filter(o => ['pending', 'preparing', 'ready', 'served'].includes(o.status))
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            return (
              <AdminOrders
                orders={orders}
                loading={ordersLoading}
                refreshing={ordersRefreshing}
                loadError={ordersLoadError}
                onRetry={() => void loadOrdersPage()}
                onRefresh={() => void loadOrdersPage()}
                onRequestMenu={() => setOrderReferencesRequested(true)}
                liveOrderState={liveOrderState}
                kots={activeKots}
              customers={customers}
              menus={menus}
              staff={users}
              paymentMethods={paymentMethods}
              onChangePaymentMethod={(id, value) => setPaymentMethods({ ...paymentMethods, [id]: value })}
              onPay={payOrder}
              onPrint={printBill}
              onUpdateOrder={async (payload) => {
                const res = await api.put(`/api/orders/${payload.orderId}`, payload);
                const updated = res.data;
                if (updated?._id) {
                  setOrders((prev) =>
                    prev.map((o) =>
                      o._id === updated._id ? (isOrderNewerOrEqual(updated, o) ? updated : o) : o
                    )
                  );
                }
                if (payload.status || payload.paymentStatus) void loadOrdersPage(ordersPage, ordersLimit, ordersFilter);
                return updated;
              }}
              onAddOrderItems={async (orderId, itemsToAdd) => {
                const res = await api.post(`/api/orders/${orderId}/items`, { items: itemsToAdd });
                const updated = res.data;
                if (updated?._id) {
                  setOrders((prev) =>
                    prev.map((o) =>
                      o._id === updated._id ? (isOrderNewerOrEqual(updated, o) ? updated : o) : o
                    )
                  );
                }
                return updated;
              }}
              onKotStatusUpdate={async (orderId, status) => {
                const res = await api.patch(`/api/orders/${orderId}/status`, { status });
                if (res.data?._id) {
                  setOrders((prev) => prev.map((order) =>
                    order._id === res.data._id && isOrderNewerOrEqual(res.data, order) ? res.data : order
                  ));
                }
                loadOrdersPage(ordersPage, ordersLimit, ordersFilter);
              }}
              onKotPrint={printBill}
              page={ordersPage}
              limit={ordersLimit}
              total={ordersTotal}
              filter={ordersFilter}
              orderTypeFilter={orderTypeFilter}
              onOrderTypeChange={(next) => {
                setOrderTypeFilter(next);
                setOrdersPage(1);
              }}
              onFilterChange={(next) => {
                setOrdersFilter(next);
                setOrdersPage(1);
              }}
              onPageChange={(next) => setOrdersPage(next)}
              onLimitChange={(next) => {
                setOrdersLimit(next);
                setOrdersPage(1);
              }}
              categories={categories}
              onNewOrder={(type) => {
                setAdminOrderType(type || 'dine_in');
                setAdminOrderItems([]);
                setAdminOrderTableId('');
                setSelectedOrderTarget(null);
                setAddOrderStep(1);
                loadCustomers();
                
                if (type === 'delivery') {
                  setShowAdminDeliveryPlatformModal(true);
                } else if (type === 'takeaway' || type === 'pickup') {
                  // Direct to item selection for takeaway/pickup
                  setSelectedOrderTarget({ type: 'customer', name: 'Walk-in Customer', id: null });
                  setShowAdminOrderModal(true);
                  setAddOrderStep(2);
                } else {
                  setShowAdminAddOrderModal(true);
                }
              }}
              onAddTable={() => {
                setActiveSection('tables:table');
                setTimeout(() => setAutoOpenTableModal(true), 50);
              }}
            />
          );
        })()}


          {activeSection === 'users' && canAccessAdminSection('users') && (
            <>
              <AdminUsers
                users={users}
                roles={roles}
                userForm={userForm}
                setUserForm={setUserForm}
                onCreateUser={createUser}
                onEditUser={editUser}
                onLoadPromotions={(u) => loadPromotions(u._id)}
                onSetStatus={setUserStatus}
                onAssignRole={assignUserRole}
                onDeleteUser={deleteUser}
                onToggleVoidPermission={async (userId, enabled) => {
                  try {
                    const res = await api.patch(`/api/users/${userId}/void-permission`, { enabled });
                    const { canVoidItem, permissions, message } = res.data || {};
                    setUsers((prev) =>
                      prev.map((u) =>
                        u._id === userId
                          ? { ...u, canVoidItem: Boolean(canVoidItem), permissions: permissions || u.permissions }
                          : u
                      )
                    );
                    pushToast({
                      id: `void-perm-${userId}-${Date.now()}`,
                      title: enabled ? 'Void Permission Granted' : 'Void Permission Revoked',
                      message: message || `Updated void permission.`,
                      type: 'success',
                      sound: false
                    });
                  } catch (err) {
                    pushToast({
                      id: `void-perm-err-${Date.now()}`,
                      title: 'Permission Update Failed',
                      message: err?.response?.data?.message || 'Only Superadmin and Admin can manage void access.',
                      type: 'error',
                      sound: false
                    });
                  }
                }}
                canEdit={isSuperAdmin}
                canManageVoid={isSuperAdmin || userRole === 'admin'}
                currentUserId={currentUser?._id}
              />
              {selectedPromotionUser && (
                <AdminPromotionTimeline
                  user={selectedPromotionUser}
                  promotions={promotions}
                  onAdd={addPromotion}
                />
              )}
            </>
          )}
          {activeSection === 'customers' && canAccessAdminSection('customers') && (
            <AdminCustomers
              customers={customers}
              rewards={customerRewards}
              setRewards={setCustomerRewards}
              onSaveRewards={saveCustomerRewards}
              form={customerForm}
              setForm={setCustomerForm}
              onCreateCustomer={createCustomer}
              onUpdateCustomer={updateCustomer}
            />
          )}
          {activeSection === 'tables:table' && canAccessAdminSection('tables:table') && (
            <Table tables={tables} spaces={spaces} reload={loadOrderTables} />
          )}
          {activeSection === 'tables:space' && canAccessAdminSection('tables:space') && (
            <Space spaces={spaces} reload={loadSpaces} />
          )}
          {activeSection === 'tables:qr' && canAccessAdminSection('tables:qr') && (
            <AdminQrCodes qrData={qrData} loading={qrLoading || (!qrData && !qrError)} error={qrError} onRetry={loadQrCodes} search={qrSearch} setSearch={setQrSearch} />
          )}
          {activeSection === 'menus' && canAccessAdminSection('menus') && (
            <>
            <AdminMenus
              menus={catalog.items}
              categories={categories}
              onQueryChange={catalog.setQuery}
              menuForm={menuForm}
              setMenuForm={setMenuForm}
              onCreateMenu={createMenu}
              onEditMenu={editMenu}
            />
            <MenuPagination catalog={catalog} />
            </>
          )}
          {activeSection === 'website' && canAccessAdminSection('website') && <AdminWebsite />}
          {activeSection === 'profile' && canAccessAdminSection('profile') && (
            <UserSelfProfile
              profile={profile}
              onSave={saveProfile}
              onLogout={handleMobileLogout}
              saving={profileSaving}
            />
          )}
          {activeSection.startsWith('settings') && canAccessAdminSection(activeSection) && (
            <>
              {isMobile && (
                <AdminMobileSettingsTabs
                  isMobile={isMobile}
                  activeView={activeSection.split(':')[1] || 'restaurant-details'}
                  onSelect={(view) => setActiveSection(`settings:${view}`)}
                />
              )}
              <AdminSettings
                activeView={activeSection.split(':')[1] || 'restaurant-details'}
                onNotify={pushToast}
              />
            </>
          )}
          {activeSection.startsWith('inventory') && canAccessAdminSection(activeSection) && (
            <AdminInventory
              menus={menus}
              ingredients={ingredients}
              transactions={transactions}
              reload={loadInventory}
              externalView={activeSection.split(':')[1] || 'ingredients'}
            />
          )}
          {activeSection.startsWith('finance') && canAccessAdminSection(activeSection) && (
            <AdminFinance
              section={activeSection}
              onNavigate={setActiveSection}
              financeDashboardData={financeDashboardData}
              report={report}
              transactionHistory={transactionHistory}
            />
          )}
          {activeSection.startsWith('reports') && canAccessAdminSection(activeSection) && (
            <AdminReports
              view={activeSection.split(':')[1] || 'company'}
              onChangeView={(view) => setActiveSection(`reports:${view}`)}
              analytics={{ ...analytics, frequentItems }}
              salesSummary={report}
              onLoadPromotions={loadPromotions}
              promotionUser={selectedPromotionUser}
              promotionList={promotions}
              stock={stockReport}
              purchases={purchases}
              expenses={expenses}
              financeFilters={financeFilters}
              onChangeFinanceFilters={setFinanceFilters}
              onCreatePurchase={async (payload) => { await api.post('/api/purchases', payload); loadFinance(financeFilters); }}
              onCreateExpense={async (payload) => { await api.post('/api/expenses', payload); loadFinance(financeFilters); }}
            />
          )}
          {activeSection.startsWith('menu') && activeSection !== 'menus' && canAccessAdminSection(activeSection) && <>
          {(() => {
            const view = activeSection.split(':')[1] || 'dishes';
            if (view === 'categories') {
              return (
                <AdminCategories
                  categories={catalog.items}
                  pagination={catalog.pagination}
                  menus={[]}
                  dishTotal={catalog.dishTotal}
                  reload={catalog.refresh}
                  onQueryChange={catalog.setQuery}
                  onCreate={async (payload) => { await api.post('/api/categories', payload); invalidateCatalog(); }}
                  onUpdate={async (id, payload) => { await api.put(`/api/categories/${id}`, payload); invalidateCatalog(); }}
                  onDelete={async (id) => { await api.delete(`/api/categories/${id}`); invalidateCatalog(); }}
                />
              );
            }
            if (view === 'addons') {
              return (
                <AdminAddOns
                  addOns={catalog.items}
                  pagination={catalog.pagination}
                  menus={[]}
                  types={catalog.types}
                  onQueryChange={catalog.setQuery}
                  onRefresh={catalog.refresh}
                  onCreate={async (payload) => { await api.post('/api/addons', payload); invalidateCatalog(); }}
                  onUpdate={async (id, payload) => { await api.put(`/api/addons/${id}`, payload); invalidateCatalog(); }}
                  onToggle={async (addon) => {
                    const nextActive = !addon.active;
                    catalog.patchItem(addon._id, { active: nextActive });
                    try {
                      await api.put(`/api/addons/${addon._id}`, { active: nextActive });
                    } catch (err) {
                      catalog.patchItem(addon._id, { active: !nextActive });
                      pushToast({
                        id: `addon-toggle-err-${Date.now()}`,
                        title: 'Update Failed',
                        message: err?.response?.data?.message || 'Could not update add-on availability.',
                        type: 'error',
                      });
                    }
                  }}
                  onDelete={async (id) => { await api.delete(`/api/addons/${id}`); invalidateCatalog(); }}
                />
              );
            }
            if (view === 'submenus') {
              return (
                <AdminSubMenus
                  submenus={catalog.items}
                  pagination={catalog.pagination}
                  menus={[]}
                  combos={[]}
                  onQueryChange={catalog.setQuery}
                  onCreate={async (payload) => { await api.post('/api/submenus', payload); invalidateCatalog(); }}
                  onUpdate={async (id, payload) => { await api.put(`/api/submenus/${id}`, payload); invalidateCatalog(); }}
                  onToggle={async (submenu) => {
                    const nextActive = !submenu.active;
                    catalog.patchItem(submenu._id, { active: nextActive });
                    try {
                      await api.put(`/api/submenus/${submenu._id}`, { active: nextActive });
                    } catch (err) {
                      catalog.patchItem(submenu._id, { active: !nextActive });
                      pushToast({
                        id: `submenu-toggle-err-${Date.now()}`,
                        title: 'Update Failed',
                        message: err?.response?.data?.message || 'Could not update sub-menu status.',
                        type: 'error',
                      });
                    }
                  }}
                  onDelete={async (id) => { await api.delete(`/api/submenus/${id}`); invalidateCatalog(); }}
                />
              );
            }
            if (view === 'combos') {
              return (
                <AdminCombos combos={catalog.items} onRefresh={catalog.refresh} onQueryChange={catalog.setQuery} />
              );
            }
              return (
                <AdminDishes
                  dishes={catalog.items}
                  pagination={catalog.pagination}
                  onQueryChange={catalog.setQuery}
                  onRequestOptions={() => setDishOptionsRequested(true)}
                  categories={categories}
                  submenus={submenus}
                  addOns={addons}
                  onToggle={async (dish) => {
                    const nextAvailable = !dish.isAvailable;
                    try {
                      const res = await api.put(`/api/menus/${dish._id}`, {
                        isAvailable: nextAvailable,
                      });
                      const updated = res.data;
                      if (updated?._id) invalidateCatalog();
                    } catch (err) {
                      pushToast({
                        id: `dish-toggle-err-${Date.now()}`,
                        title: 'Update Failed',
                        message: err?.response?.data?.message || 'Could not update dish availability.',
                        type: 'error',
                      });
                    }
                  }}
                  onRefresh={catalog.refresh}
                  onCreate={createDish}
                  onUpdate={updateDish}
                  onDelete={deleteDish}
              />
            );
          })()}
          <MenuPagination
            catalog={catalog}
            label={
              {
                dishes: 'dishes',
                categories: 'categories',
                addons: 'add-ons',
                submenus: 'sub-menus',
                combos: 'combos'
              }[activeSection.split(':')[1] || 'dishes'] || 'items'
            }
          />
          </>}
          {activeSection === 'history' && canAccessAdminSection('history') && <AdminHistory history={history} />}
          </div>{/* end section-wrapper */}
        </div>
      </div>
          {/* Step 1: Target Selection Modal */}
          {showAdminAddOrderModal && (
            <AdminAddOrderModal
              open={showAdminAddOrderModal}
              type={adminOrderType}
              initialTab={adminOrderType === 'dine_in' ? 'table' : 'customer'}
              onClose={() => setShowAdminAddOrderModal(false)}
              tables={tables}
              customers={customers}
              staff={users.filter(u => u.role === 'waiter' || u.role === 'admin')}
              onSelect={(target) => {
                setSelectedOrderTarget(target);
                if (target.type === 'table') {
                  setAdminOrderTableId(target.id);
                }
                setShowAdminAddOrderModal(false);
                setShowAdminOrderModal(true);
                setAddOrderStep(2);
              }}
            />
          )}

          <AdminDeliveryPlatformModal
             show={showAdminDeliveryPlatformModal}
             onClose={() => setShowAdminDeliveryPlatformModal(false)}
             onContinue={(platform) => {
                setDeliveryPlatform(platform);
                setShowAdminDeliveryPlatformModal(false);
                setShowAdminDeliveryOrderModal(true);
             }}
          />

          {showAdminDeliveryOrderModal && (
            <AdminDeliveryOrderModal
              open={showAdminDeliveryOrderModal}
              onClose={() => setShowAdminDeliveryOrderModal(false)}
              deliveryPlatform={deliveryPlatform}
              menus={menus}
              categories={categories}
              staff={users}
              customers={customers}
              items={adminOrderItems}
              onAddItem={(item) => {
                const menuItem = menus.find(m => m._id === (item.menuItem?._id || item.menuItem || item._id));
                const enrichedItem = {
                  ...item,
                  menuItem: {
                    _id: menuItem?._id,
                    name: menuItem?.name || 'Item'
                  },
                  quantity: item.quantity || 1,
                  priceAtOrderTime: item.priceAtOrderTime ?? item.variantPrice ?? menuItem?.price ?? 0
                };

                const updated = [...adminOrderItems];
                const existIdx = updated.findIndex(
                  (i) => getOrderItemKey(i) === getOrderItemKey(enrichedItem)
                );
                
                if (existIdx >= 0) {
                  updated[existIdx].quantity += enrichedItem.quantity;
                } else {
                  updated.push(enrichedItem);
                }
                setAdminOrderItems(updated);
              }}
              onUpdateItemQuantity={(idx, q) => {
                if (q <= 0) {
                  setAdminOrderItems(adminOrderItems.filter((_, i) => i !== idx));
                } else {
                  const updated = [...adminOrderItems];
                  updated[idx].quantity = q;
                  setAdminOrderItems(updated);
                }
              }}
              onClearCart={() => setAdminOrderItems([])}
              onConfirmDeliveryOrder={handleAdminSubmitDeliveryOrder}
              confirmDisabled={adminOrderItems.length === 0}
            />
          )}

          {/* Step 2: Dish Selection Modal */}
          {showAdminOrderModal && (
            <AddItemsModal
              open={showAdminOrderModal}
              orderTargetName={selectedOrderTarget?.name} // Pass the target name for the header
              onClose={() => setShowAdminOrderModal(false)}
              menus={menus}
              categories={categories}
              staff={users.filter((u) => u.role === 'waiter' || u.role === 'admin')}
              items={adminOrderItems}
              onAddItem={(item) => {
                const menuItem = menus.find(m => m._id === (item.menuItem?._id || item.menuItem));
                const enrichedItem = {
                  ...item,
                  menuItem: {
                    _id: menuItem?._id,
                    name: menuItem?.name || 'Item'
                  },
                  priceAtOrderTime: item.priceAtOrderTime ?? item.variantPrice ?? menuItem?.price ?? 0
                };

                const existing = [...adminOrderItems];
                const idx = existing.findIndex(
                  (i) => getOrderItemKey(i) === getOrderItemKey(enrichedItem)
                );
                if (idx >= 0) {
                  existing[idx].quantity += enrichedItem.quantity;
                  setAdminOrderItems(existing);
                } else {
                  setAdminOrderItems([...existing, enrichedItem]);
                }
              }}
              onUpdateItemQuantity={(menuId, variantId, qty, lineKey) => {
                const updated = adminOrderItems
                  .map((i) => {
                    const id = i.menuItem?._id || i.menuItem;
                    const vId = i.variantId || i.variant?._id || null;
                    if (lineKey ? getOrderItemKey(i) === lineKey : id === menuId && vId === (variantId || null)) {
                      return { ...i, quantity: qty };
                    }
                    return i;
                  })
                  .filter((i) => i.quantity > 0);
                setAdminOrderItems(updated);
              }}
              onUpdateItemNote={(menuId, variantId, note, lineKey) => {
                const updated = adminOrderItems.map((i) => {
                  const id = i.menuItem?._id || i.menuItem;
                  const vId = i.variantId || i.variant?._id || null;
                  if (lineKey ? getOrderItemKey(i) === lineKey : id === menuId && vId === (variantId || null)) {
                    return { ...i, itemNote: note };
                  }
                  return i;
                });
                setAdminOrderItems(updated);
              }}
              onClearCart={() => setAdminOrderItems([])}
              onConfirm={(options) => {
                // handles both "Confirm & Print" and "Confirm Order"
                setShowAdminOrderModal(false);
                setShowAdminConfirmModal(true);
              }}
              confirmLabel="Proceed to Waiter Assignment"
              confirmDisabled={adminOrderItems.length === 0}
              onAssignStaff={setAdminOrderWaiterId}
              assignedStaffId={adminOrderWaiterId}
              tableOptions={tables
                .filter((t) => t.status !== 'occupied' || t._id === adminOrderTableId)
                .map((t) => ({ value: t._id, label: `Table ${t.tableNumber}` }))}
              selectedTableId={adminOrderTableId}
              onTableChange={setAdminOrderTableId}
            />
          )}

          {showAdminConfirmModal && (
            <AdminOrderConfirmModal
              open={showAdminConfirmModal}
              onClose={() => setShowAdminConfirmModal(false)}
              onConfirm={handleAdminSubmitOrder}
              items={adminOrderItems}
              staff={users}
              assignedStaffId={adminOrderWaiterId}
              tableNumber={tables.find((t) => t._id === adminOrderTableId)?.tableNumber || selectedOrderTarget?.name}
            />
          )}

          {showAdminSuccessPopup && lastCreatedOrder && (
            <div
              className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
              onClick={() => setShowAdminSuccessPopup(false)}
            >
              <div
                className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 p-6 pb-[calc(24px+env(safe-area-inset-bottom))] text-center animate-in"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sm:hidden flex justify-center pb-3">
                  <span className="w-10 h-1 rounded-full bg-slate-200" />
                </div>
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <CheckCircle size={34} strokeWidth={2.2} />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1">Order Confirmed!</h3>
                <p className="text-sm text-slate-500 mb-5">
                  {lastCreatedOrder.table?.tableNumber
                    ? `Table ${lastCreatedOrder.table.tableNumber} has been sent to the kitchen.`
                    : 'Your order has been sent to the kitchen.'}
                </p>
                <button
                  type="button"
                  className="w-full h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-md shadow-orange-500/20 transition-all active:scale-[0.98]"
                  onClick={() => setShowAdminSuccessPopup(false)}
                >
                  Great!
                </button>
              </div>
            </div>
          )}

      <AdminMobileNavigation
        isMobile={isMobile}
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        canAccess={canAccessAdminSection}
      />

      <AiFloatingButton
        isAllowedRole={isSuperAdmin || userRole === 'admin'}
        hidden={activeSection === 'finance:ai'}
      />
    </div>
  );
};

export default AdminDashboard;
