import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { CheckCircle, ShoppingCart, Search, Home, UtensilsCrossed, ShoppingBag, Bike, ArrowRight, ChefHat, ClipboardList, MapPin, ReceiptText } from 'lucide-react';
import api from '../api/client.js';
import NotificationToasts from '../components/NotificationToasts.jsx';
import { createSocket } from '../api/socket.js';
import { clearSession, getBranchPermissions, getBranchRole, getCurrentUser } from '../api/session.js';
import { WAITER_ALLOWED_PERMISSIONS } from '../common/permissions.js';
import { ensureNotificationPermission, pushSystemNotification } from '../utils/systemNotifications.js';
import { playNotificationChime, unlockAudioContext } from '../utils/sound.js';
import { getPushStatus, isPushSupported, subscribePush, getCurrentBrowserToken } from '../utils/pushClient.js';
import { getMessagingInstance, onMessage } from '../utils/firebase.js';

import WaiterSidebar from '../components/waiter/Sidebar/WaiterSidebar.jsx';
import WaiterCart from '../components/waiter/Cart/WaiterCart.jsx';
import WaiterMenu from '../components/waiter/Menu/WaiterMenu.jsx';
import WaiterHeader from '../components/waiter/Header/WaiterHeader.jsx';
import WaiterOrders from '../components/waiter/Orders/WaiterOrders.jsx';
import WaiterOrdersContainer from '../components/waiter/Orders/WaiterOrdersContainer.jsx';
import WaiterCheckoutModal from '../components/waiter/Orders/WaiterCheckoutModal.jsx';
import WaiterPOSDashboard from '../components/waiter/Dashboard/WaiterPOSDashboard.jsx';
import WaiterProfile from '../components/waiter/Profile/WaiterProfile.jsx';
import WaiterAnalytics from '../components/waiter/Analytics/WaiterAnalytics.jsx';
import WaiterPromotionTimeline from '../components/waiter/PromotionTimeline/WaiterPromotionTimeline.jsx';
import NotificationPage from '../components/admin/notifications/NotificationPage.jsx';
import MenuSection from '../components/admin/orders/create/MenuSection.jsx';
import CustomizeDishModal from '../components/admin/orders/create/CustomizeDishModal.jsx';
import '../common/css/admin/common/adminLayout.css';
import '../common/css/admin/common/adminResponsive.css';
import '../common/css/waiter/dashboard/waiterDashboard.css';

const WaiterApp = () => {
  const currentUser = getCurrentUser();
  const [tables, setTables] = useState([]);
  const [menus, setMenus] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedTable, setSelectedTable] = useState(null);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [spiceLevel, setSpiceLevel] = useState('medium');
  const [instructions, setInstructions] = useState('');
  const [profile, setProfile] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [myAnalytics, setMyAnalytics] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showCheckout, setShowCheckout] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [checkoutOrderData, setCheckoutOrderData] = useState(null);
  const [addCategory, setAddCategory] = useState('all');
  const [addSubMenu, setAddSubMenu] = useState('all');
  const [customizeItem, setCustomizeItem] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [orderType, setOrderType] = useState('dine_in');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const initAttemptedRef = useRef(false);
  const lastAlertIdRef = useRef(null);
  const audioRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

  const playBell = useCallback((eventId = null) => {
    // Deduplicate: Don't ring twice for the same event ID within a short window (5s)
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
    // Ring the bell unless explicitly silenced
    if (payload.sound !== false) {
      playBell(payload.id);
    }

    const id = payload.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const toast = { id, toast: true, ...payload };
    setToasts((prev) => [toast, ...prev].slice(0, 5));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, payload.duration || 3500);
  }, []);

  // Toggle body scroll when mobile cart drawer is open
  useEffect(() => {
    if (mobileCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [mobileCartOpen]);

  const branchRole = useMemo(() => (getBranchRole() || currentUser?.role || '').toLowerCase(), [currentUser?.role]);
  const effectiveRole = (branchRole || currentUser?.role || '').toLowerCase();
  const allowedPermissions = useMemo(() => {
    const perms = getBranchPermissions().map((p) => p.toLowerCase());
    if (perms.includes('*')) return ['*'];
    if (branchRole === 'waiter') {
      const defaults = WAITER_ALLOWED_PERMISSIONS.map((p) => p.toLowerCase());
      if (!perms.length) return defaults;
      return Array.from(new Set([...perms, ...defaults]));
    }
    return perms;
  }, [branchRole]);

  const can = (perm) => {
    if (!perm) return true;
    if (branchRole && ['admin', 'superadmin'].includes(branchRole)) return true;
    if (allowedPermissions.includes('*')) return true;
    return allowedPermissions.includes(perm.toLowerCase());
  };

  const availableSections = useMemo(() => {
    const sectionPermissions = {
      dashboard: 'dashboard:view',
      orders: 'orders:view',
      menu: 'menu:view',
      notifications: 'notifications:view'
    };

    if (effectiveRole === 'waiter') {
      return ['dashboard', 'orders', 'menu', 'notifications', 'profile', 'analytics'].filter((section) => {
        if (section === 'profile') return true;
        const perm = sectionPermissions[section];
        return perm ? can(perm) : true;
      });
    }

    const items = [];
    if (can('orders:view')) items.push('orders');
    if (can('notifications:view')) items.push('notifications');
    if (can('dashboard:view')) items.push('dashboard');
    if (can('menu:view')) items.push('menu');
    items.push('profile');
    items.push('analytics');
    return items;
  }, [allowedPermissions.join('|'), effectiveRole]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 992);
  const [notificationFilters, setNotificationFilters] = useState({});

  const loadData = async (ordersScope = 'all') => {
    const fetchPromises = [
      api.get('/api/tables'),
      api.get('/api/menus'),
      api.get('/api/orders', { params: ordersScope === 'all' ? { scope: 'all' } : {} }),
      api.get('/api/profile/me'),
      api.get('/api/analytics/waiter/me').catch(() => ({ data: null })),
      api.get('/api/analytics/promotions/me').catch(() => ({ data: [] }))
    ];

    // Optional fetches based on implicit or explicit permissions
    const analyticsIdx = fetchPromises.length;
    fetchPromises.push(api.get('/api/waiter/analytics').catch(() => ({ data: null })));
    
    const promoIdx = fetchPromises.length;
    fetchPromises.push(api.get('/api/analytics/promotions/me').catch(() => ({ data: [] })));

    const results = await Promise.allSettled(fetchPromises);

    if (results[0].status === 'fulfilled') setTables(results[0].value.data);
    if (results[1].status === 'fulfilled') setMenus(results[1].value.data);
    if (results[2].status === 'fulfilled') {
      const payload = results[2].value.data;
      setOrders(Array.isArray(payload?.data) ? payload.data : payload);
    }
    if (results[3].status === 'fulfilled') setProfile(results[3].value.data);
    const waiterAnalyticsRes = results[analyticsIdx];
    const promotionsRes = results[promoIdx];
    if (waiterAnalyticsRes?.status === 'fulfilled' && waiterAnalyticsRes.value.data) {
      setMyAnalytics(waiterAnalyticsRes.value.data);
    } else if (results[4]?.status === 'fulfilled' && results[4].value.data) {
      setMyAnalytics(results[4].value.data);
    }
    if (promotionsRes?.status === 'fulfilled') {
      setPromotions(promotionsRes.value.data || []);
    } else if (results[5]?.status === 'fulfilled') {
      setPromotions(results[5].value.data || []);
    }
  };

  const loadCustomers = async () => {
    if (!can('customers:view')) return;
    try {
      const res = await api.get('/api/customers');
      setCustomers(res.data || []);
    } catch (error) {
      setCustomers([]);
    }
  };

  const loadNotifications = async (filters = {}) => {
    const res = await api.get('/api/notifications', { params: filters });
    setNotifications(res.data);
  };

  const saveProfile = async (payload) => {
    setProfileSaving(true);
    try {
      const res = await api.put('/api/profile/me', payload);
      setProfile(res.data);
      pushToast({
        title: 'Profile updated',
        message: 'Your details were saved successfully.',
        type: 'success',
        sound: false
      });
    } catch (error) {
      pushToast({
        title: 'Profile update failed',
        message: error.response?.data?.message || 'Unable to save your profile.',
        type: 'error',
        sound: false
      });
    } finally {
      setProfileSaving(false);
    }
  };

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
    loadData('all');
    loadNotifications();
    loadCustomers();
  }, []);

  useEffect(() => {
    if (activeSection === 'allOrders') {
      loadData('all');
    } else if (activeSection === 'myOrders' || activeSection === 'orders' || activeSection === 'dashboard') {
      loadData('all');
    }
  }, [activeSection]);

  useEffect(() => {
    if (!availableSections.includes(activeSection) && !['myOrders', 'allOrders'].includes(activeSection)) {
      setActiveSection(availableSections[0] || 'dashboard');
    }
  }, [availableSections, activeSection]);

  useEffect(() => {
    loadNotifications(notificationFilters);
  }, [notificationFilters]);

  useEffect(() => {
    ensureNotificationPermission();
    const socket = createSocket();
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
      pushToast({
        id: `socket-connect-${error?.message || 'unknown'}`,
        title: 'Realtime disconnected',
        message: error?.message || 'Socket connection failed.',
        type: 'error',
        sound: false,
        duration: 4500
      });
    });
    socket.on('orders:update', (order) => {
      setOrders((prev) =>
        prev.some((o) => o._id === order._id)
          ? prev.map((o) => (o._id === order._id ? order : o))
          : [order, ...prev]
      );
    });
    socket.on('orders:new', (order) => {
      setOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        return [order, ...prev];
      });
      
      const tableLabel = order?.table?.tableNumber ? `Table ${order.table.tableNumber}` : 'Takeaway';
      pushToast({
        id: order._id, // Use order ID for deduplication and sound triggering
        title: 'New Order Received',
        message: `${tableLabel} has a new order.`,
        type: 'success'
      });
      
      pushSystemNotification({
        title: 'New Order Received',
        body: `${tableLabel} has a new order.`,
        tag: 'waiter-order-new'
      });
    });
    socket.on('tables:update', (table) => {
      setTables((prev) => prev.map((t) => (t._id === table._id ? table : t)));
    });
    socket.on('notify', (payload) => {
      if (payload.waiterId && payload.waiterId !== (currentUser?._id || currentUser?.id)) return;
      setNotifications((prev) => [{ ...payload, read: false }, ...prev].slice(0, 50));
      pushToast({
        id: payload._id || payload.id || `notify-${payload.type || 'info'}-${payload.orderId || Date.now()}`,
        title: payload.title || 'Notification',
        message: payload.message || 'Notification received',
        type: 'info'
      });
      if (payload.type === 'order:paid') {
        pushSystemNotification({
          title: 'Order Checkout Completed',
          body: payload.message || 'An order has been checked out.',
          tag: 'waiter-order-paid'
        });
      }
      if (payload.type === 'order:status') {
        pushSystemNotification({
          title: 'Order Status Updated',
          body: payload.message || 'Kitchen changed order status.',
          tag: `waiter-order-status-${payload.orderId || Date.now()}`
        });
      }
    });

    const initPush = async () => {
      if (initAttemptedRef.current) return;
      initAttemptedRef.current = true;
      console.log('[FCM] initPush attempted');
      const supported = await isPushSupported();
      if (!supported) return;
      try {
        const [status, browserToken] = await Promise.all([
          getPushStatus(),
          getCurrentBrowserToken()
        ]);

        if (Notification.permission === 'denied') {
          console.warn('Notifications blocked by browser');
          return;
        }

        const shouldSubscribe = !status?.exists || !status?.enabled || (browserToken && status.fcmToken !== browserToken);

        if (shouldSubscribe) {
          if (Notification.permission === 'default' || Notification.permission === 'granted') {
            const handleSubscribe = async () => {
              try {
                const res = await subscribePush();
                console.log('Subscribe successful:', res);
                pushToast({ title: 'Success', message: 'Notifications enabled!', type: 'success' });
              } catch (err) {
                console.error('Subscribe failed:', err);
                const isRegistrationIssue = /gettoken failed|registration failed|push service error/i.test(err?.message || '');
                if (!isRegistrationIssue) {
                  pushToast({
                    title: 'Notification Error',
                    message: `Registration failed: ${err.message}. Check browser settings or branch access.`,
                    type: 'error',
                    duration: 8000
                  });
                }
              }
            };

            if (Notification.permission === 'granted') {
              handleSubscribe().catch(() => {});
            } else {
              pushToast({
                title: '🔔 Notifications',
                message: 'Click here to enable real-time order alerts.',
                duration: 15000,
                onClick: handleSubscribe
              });
            }
          }
        }
      } catch (err) {
        console.warn('FCM setup for waiter failed:', err);
      }
    };
    initPush();

    // Foreground FCM listener
    let unsubscribeFCM = () => {};
    const setupFCMForeground = async () => {
      const messaging = await getMessagingInstance();
      if (messaging) {
        unsubscribeFCM = onMessage(messaging, (payload) => {
          console.log('[FCM] Foreground message received:', payload);
          pushToast({
            id: payload.data?.orderId || payload.messageId, // Deduplicate against socket events
            title: payload.notification?.title || 'New Update',
            message: payload.notification?.body || 'Check the details.',
            type: 'info'
          });
        });
      }
    };
    setupFCMForeground();

    return () => {
      socket.disconnect();
      unsubscribeFCM();
    };
  }, [currentUser]);

  const menuCategories = useMemo(() => {
    const names = new Set();
    menus.forEach((m) => {
      const catId = m.category?._id || (typeof m.category === 'string' ? m.category : null);
      const label = m.category?.name || m.categoryName || (catId && catId.length !== 24 ? catId : null) || 'Uncategorized';
      if (label && label !== 'Uncategorized') names.add(label);
    });
    const result = Array.from(names);
    if (result.length) result.push('Uncategorized');
    return result;
  }, [menus]);

  const menuSubMenus = useMemo(() => {
    const names = new Set();
    menus.forEach((m) => {
      const label = m.subMenu?.name || m.subMenuName || (typeof m.subMenu === 'string' && m.subMenu.length !== 24 ? m.subMenu : null) || '';
      if (label) names.add(label);
    });
    return Array.from(names);
  }, [menus]);

  const filteredMenu = useMemo(() => {
    return menus.filter((m) => {
      const name = (m.name || '').toLowerCase();
      const catId = m.category?._id || (typeof m.category === 'string' ? m.category : null);
      const cat = m.category?.name || m.categoryName || (catId && catId.length !== 24 ? catId : null) || 'Uncategorized';
      const sub = m.subMenu?.name || m.subMenuName || (typeof m.subMenu === 'string' && m.subMenu.length !== 24 ? m.subMenu : null) || '';
      if (m.isAvailable === false) return false;
      if (addCategory === 'recommended' && !m.isRecommended) return false;
      if (addCategory !== 'all' && cat !== addCategory) return false;
      if (addSubMenu !== 'all' && sub !== addSubMenu) return false;
      if (search && !name.includes(search.toLowerCase())) return false;
      return true;
    });
  }, [menus, addCategory, addSubMenu, search]);

  const addToCart = (itemPayload) => {
    const payloadMenuItem = itemPayload.menuItem;
    const itemId = payloadMenuItem?._id || payloadMenuItem || itemPayload._id;
    const item = payloadMenuItem && typeof payloadMenuItem === 'object'
      ? payloadMenuItem
      : (itemPayload._id ? itemPayload : menus.find(m => m._id === itemId));
    if (!item || item.isAvailable === false) {
      alert('This item is unavailable');
      return;
    }
    
    // Handle variants from MenuSection
    const variantId = itemPayload.variantId || null;
    const variantName = itemPayload.variantName || null;
    const variantPrice = itemPayload.variantPrice ?? null;
    const basePrice = typeof item.price === 'object' ? (item.price?.base ?? item.price?.amount ?? 0) : item.price;
    const price = variantPrice ?? itemPayload.priceAtOrderTime ?? basePrice ?? 0;

    setCart((prev) => {
      const existing = prev.find((c) => 
        c.menuItem === item._id && 
        (c.variantId || null) === (variantId || null)
      );
      if (existing) {
        return prev.map((c) => (
          (c.menuItem === item._id && (c.variantId || null) === (variantId || null))
            ? { ...c, quantity: c.quantity + (itemPayload.quantity || 1) } 
            : c
        ));
      }
      return [
        ...prev, 
        { 
          menuItem: item._id, 
          name: item.name, 
          imageUrl: item.imageUrl || '',
          price, 
          quantity: itemPayload.quantity || 1,
          variantId,
          variantName,
          variantPrice,
          itemNote: itemPayload.itemNote
        }
      ];
    });
  };

  const updateQty = (menuItem, quantity, variantId = null) => {
    setCart((prev) => {
      const qty = Number(quantity);
      if (qty <= 0) return prev.filter((c) => !(c.menuItem === menuItem && (c.variantId || null) === (variantId || null)));
      return prev.map((c) => (c.menuItem === menuItem && (c.variantId || null) === (variantId || null)) ? { ...c, quantity: qty } : c);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const filteredOrders = orders;

  const handleInitCheckout = () => {
    if (orderType === 'dine_in' && !selectedTable) return alert('Select a table first');
    if (orderType === 'takeaway' && !selectedCustomer && !customers.length) {
      // If takeaway but no customer selected and no customers list, we might still allow it as "Walk-in"
    }
    if (cart.length === 0) return alert('Add at least one item');
    if (cart.some((c) => !c.quantity || c.quantity < 1)) {
      return alert('Quantity must be at least 1 for all items');
    }
    setShowCheckout(true);
    setMobileCartOpen(false);
  };

  const placeOrder = async () => {
    if (isPlacingOrder) return;
    setIsPlacingOrder(true);
    const payload = {
      table: orderType === 'dine_in' ? selectedTable : undefined,
      items: cart.map((c) => ({
        menuItem: c.menuItem,
        quantity: c.quantity,
        variantId: c.variantId || undefined,
        itemNote: c.itemNote || undefined
      })),
      spiceLevel,
      specialInstructions: instructions,
      customerName: selectedCustomer || (orderType !== 'dine_in' ? `${orderType.charAt(0).toUpperCase() + orderType.slice(1).replace('_', ' ')} Order` : undefined),
      orderType: orderType
    };

    let savedOrder = null;
    try {
      if (editingOrderId) {
        const response = await api.put(`/api/orders/${editingOrderId}`, payload);
        savedOrder = response.data?.order || response.data;
      } else {
        const response = await api.post('/api/orders', payload);
        savedOrder = response.data?.order || response.data;
      }
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.error || 'Failed to place order');
      setIsPlacingOrder(false);
      return;
    }

    setIsPlacingOrder(false);
    setShowCheckout(false);
    setOrderSuccess({
      action: editingOrderId ? 'updated' : 'placed',
      orderType,
      location: orderType === 'dine_in'
        ? `Table ${tables.find((table) => table._id === selectedTable)?.tableNumber || ''}`.trim()
        : selectedCustomer || `${orderType.charAt(0).toUpperCase() + orderType.slice(1).replace('_', ' ')} order`,
      itemCount: cart.reduce((count, item) => count + item.quantity, 0),
      total: cartTotal,
      reference: savedOrder?.kotNumber || savedOrder?.orderNumber || savedOrder?.kot?.kotNumber || ''
    });
  };

  const dismissOrderSuccess = () => {
    setOrderSuccess(null);
    setCart([]);
    setSelectedTable(null);
    setSelectedCustomer('');
    setEditingOrderId(null);
    setSpiceLevel('medium');
    setInstructions('');
    loadData();
    setShowEditModal(false);
  };

  const loadOrderToEdit = (order) => {
    setEditingOrderId(order._id);
    setSelectedTable(order.table?._id || order.table);
    const mapped = order.items.map((item) => ({
      menuItem: item.menuItem?._id || item.menuItem,
      name: item.menuItem?.name || 'Item',
      imageUrl: item.menuItem?.imageUrl || '',
      price: item.priceAtOrderTime,
      quantity: item.quantity
    }));
    setCart(mapped);
    setSpiceLevel(order.spiceLevel || 'medium');
    setInstructions(order.specialInstructions || '');
    setShowEditModal(true);
  };

  const generateBill = async (orderId) => {
    const bill = await api.get(`/api/bills/${orderId}`);
    alert(`Bill for table ${bill.data.tableNumber}: NPR ${bill.data.totalAmount.toFixed(2)}`);
  };

  const checkoutOrder = async (order) => {
    if (!order?._id) return;
    setCheckoutOrderData(order);
  };

  const confirmCheckoutOrder = async (payload) => {
    const paymentMethod = payload?.paymentMethod;
    if (!['cash', 'fonepay', 'card', 'bank'].includes(paymentMethod)) {
      alert('Invalid payment method. Use: cash, fonepay, card, bank');
      return false;
    }
    try {
      await api.post(`/api/bills/${payload.orderId}/pay`, {
        paymentMethod,
        paymentStatus: payload.paymentStatus || 'paid',
        discountType: payload.discountType,
        discountValue: payload.discountValue
      });
      alert('Order checked out successfully.');
      loadData('all');
      return true;
    } catch (error) {
      alert(error.response?.data?.message || 'Checkout failed');
      return false;
    }
  };

  const freeTable = async () => {
    if (!selectedTable) return;
    await api.patch(`/api/tables/${selectedTable}/free`);
    setSelectedTable(null);
    loadData();
  };

  const markAllRead = async () => {
    await api.patch('/api/notifications/read/all');
    loadNotifications();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const showFloatingCart = activeSection === 'dashboard' || activeSection === 'menu';
  const handleLogout = () => {
    clearSession();
    window.location.href = '/login';
  };

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 992);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  return (
    <div className={`admin-shell ${isMobile ? 'mobile-app-shell' : ''} staff-app-shell`}>
      <NotificationToasts notifications={notifications} />

      {showEditModal && (
        <div className="checkout-modal-overlay" style={{ zIndex: 1500 }}>
          <style>{`
            .edit-modal-box .pos-cart-sidebar {
              height: 100% !important;
              top: 0 !important;
            }
          `}</style>
          <div className="bg-white overflow-hidden d-flex flex-column shadow-lg edit-modal-box" style={{ width: '95vw', maxWidth: '1600px', height: '90vh', borderRadius: '24px' }}>
            <div className="d-flex justify-content-between align-items-center p-4 border-bottom bg-light edit-modal-header">
              <h4 className="m-0 fw-bold text-dark">Edit Order Details (KOT {editingOrderId?.slice(-4)})</h4>
              <button 
                className="btn btn-outline-dark rounded-circle fw-bold" 
                style={{ width: '40px', height: '40px' }}
                onClick={() => {
                   setShowEditModal(false);
                   setCart([]);
                   setEditingOrderId(null);
                }}>
                X
              </button>
            </div>
            <div className="waiter-pos-layout flex-grow-1 p-4 bg-white overflow-hidden">
              <div className="pos-menu-section h-100 overflow-auto pe-2" style={{ paddingBottom: '80px' }}>
                {can('menu:view') ? (
                  <WaiterMenu search={search} onSearch={setSearch} menuItems={filteredMenu} onAdd={addToCart} />
                ) : <div />}
              </div>
              <div className="pos-cart-section h-100 overflow-hidden">
                {can('orders:view') ? (
                  <WaiterCart
                    cart={cart}
                    menuItems={menus}
                    cartTotal={cartTotal}
                    onUpdateQty={updateQty}
                    onPlaceOrder={handleInitCheckout}
                    editing={Boolean(editingOrderId)}
                    spiceLevel={spiceLevel}
                    onSpiceChange={setSpiceLevel}
                    instructions={instructions}
                    onInstructionsChange={setInstructions}
                    tables={tables}
                    selectedTable={selectedTable}
                    onSelectTable={setSelectedTable}
                    onFreeTable={freeTable}
                    customers={customers}
                    selectedCustomer={selectedCustomer}
                    onSelectCustomer={setSelectedCustomer}
                    showCustomer={can('customers:view')}
                  />
                ) : <div />}
              </div>
            </div>
            </div>
        </div>
      )}

      {showCheckout && (
        <div className="checkout-modal-overlay waiter-order-review-overlay">
          <section className="checkout-modal-box waiter-order-review-box" role="dialog" aria-modal="true" aria-labelledby="waiter-order-review-title">
            <header className="waiter-order-review-header">
              <div className="waiter-order-review-icon"><ClipboardList size={20} /></div>
              <div className="waiter-order-review-heading">
                <span>Final review</span>
                <h4 id="waiter-order-review-title">Confirm order details</h4>
                <p>Check the order before sending it to the kitchen.</p>
              </div>
              <button type="button" className="waiter-order-review-close" onClick={() => setShowCheckout(false)} aria-label="Back to order">
                <span aria-hidden="true">×</span>
              </button>
            </header>

            <div className="waiter-order-review-summary">
              <div className="waiter-order-review-stat">
                <span className="waiter-order-review-stat-icon"><MapPin size={15} /></span>
                <span className="waiter-order-review-stat-copy"><small>{orderType === 'dine_in' ? 'Table' : 'Order type'}</small><strong>{orderType === 'dine_in' ? tables.find(t => t._id === selectedTable)?.tableNumber || '—' : orderType.replace('_', ' ')}</strong></span>
              </div>
              <div className="waiter-order-review-stat">
                <span className="waiter-order-review-stat-icon"><ShoppingBag size={15} /></span>
                <span className="waiter-order-review-stat-copy"><small>Items</small><strong>{cart.reduce((count, item) => count + item.quantity, 0)} {cart.reduce((count, item) => count + item.quantity, 0) === 1 ? 'item' : 'items'}</strong></span>
              </div>
              <div className="waiter-order-review-stat waiter-order-review-total">
                <span className="waiter-order-review-stat-icon"><ReceiptText size={15} /></span>
                <span className="waiter-order-review-stat-copy"><small>Total</small><strong>NPR {cartTotal.toFixed(2)}</strong></span>
              </div>
            </div>

            <div className="waiter-order-review-items-heading">
              <span>Order items</span><span>{cart.length} {cart.length === 1 ? 'dish' : 'dishes'}</span>
            </div>
            <div className="checkout-items-preview">
              {cart.map((c, index) => (
                <div key={`${c.menuItem}-${c.variantId || 'base'}-${index}`} className="checkout-preview-item waiter-order-review-item">
                  <span className="waiter-order-review-item-name"><span className="waiter-order-review-qty">{c.quantity}×</span><span>{c.name}</span></span>
                  <strong>NPR {(c.price * c.quantity).toFixed(2)}</strong>
                </div>
              ))}
            </div>
            <div className="checkout-modal-actions">
              <button type="button" className="waiter-order-review-cancel" onClick={() => setShowCheckout(false)} disabled={isPlacingOrder}>Back to order</button>
              <button type="button" className="pos-btn-submit waiter-order-review-submit" onClick={placeOrder} disabled={isPlacingOrder} aria-busy={isPlacingOrder}>
                {isPlacingOrder ? 'Placing order…' : editingOrderId ? 'Confirm changes' : 'Confirm & place order'}
                {!isPlacingOrder && <ArrowRight size={16} />}
              </button>
            </div>
          </section>
        </div>
      )}

      {checkoutOrderData && (
        <WaiterCheckoutModal
          order={checkoutOrderData}
          menus={menus}
          onClose={() => setCheckoutOrderData(null)}
          onConfirm={confirmCheckoutOrder}
          onPrint={generateBill}
          checkoutUser={currentUser}
        />
      )}

      {orderSuccess && (
        <div className="checkout-modal-overlay waiter-order-success-overlay">
          <section className="success-animation-box waiter-order-success-box" role="dialog" aria-modal="true" aria-labelledby="waiter-order-success-title">
            <div className="waiter-success-mark"><CheckCircle size={31} className="success-pop-icon" /></div>
            <span className="waiter-success-eyebrow">{orderSuccess.action === 'updated' ? 'Order updated' : 'Order confirmed'}</span>
            <h3 id="waiter-order-success-title">{orderSuccess.action === 'updated' ? 'Changes saved' : 'Order placed successfully'}</h3>
            <p className="waiter-success-description">
              {orderSuccess.action === 'updated'
                ? 'The order details have been updated.'
                : 'Your order is now in the system and ready for the next step.'}
            </p>
            <div className="waiter-success-details">
              <div><span>Order for</span><strong>{orderSuccess.location}</strong></div>
              <div><span>Items</span><strong>{orderSuccess.itemCount} {orderSuccess.itemCount === 1 ? 'item' : 'items'}</strong></div>
              <div><span>Total</span><strong>NPR {orderSuccess.total.toFixed(2)}</strong></div>
              {orderSuccess.reference && <div><span>Reference</span><strong>{orderSuccess.reference}</strong></div>}
            </div>
            <div className="waiter-success-next-step"><ChefHat size={17} /><span>Kitchen staff can now see this order.</span></div>
            <button type="button" className="waiter-success-continue" onClick={dismissOrderSuccess}>
              Continue <ArrowRight size={17} />
            </button>
          </section>
        </div>
      )}

      <div className={`admin-body ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        <div className={`sidebar-placeholder ${sidebarOpen ? '' : 'closed'}`}>
          <WaiterSidebar
            activeSection={activeSection}
            onSelect={setActiveSection}
            isOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            unreadCount={unreadCount}
            sections={availableSections}
          />
        </div>
        
        {/* Notification toasts */}
        <div style={{ position: 'fixed', top: '15px', right: '15px', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
          <NotificationToasts notifications={toasts} />
        </div>


        {/* Global Mobile Header - Persistent across all tabs */}
        <div className="waiter-mobile-header-slot">
          <WaiterHeader user={currentUser} onLogout={handleLogout} />
        </div>

        {activeSection === 'dashboard' && can('dashboard:view') && (
          <WaiterPOSDashboard
            menus={menus}
            canViewMenu={can('menu:view')}
            canViewOrders={can('orders:view')}
            canViewCustomers={can('customers:view')}
            orderType={orderType}
            setOrderType={setOrderType}
            addSubMenu={addSubMenu}
            menuSubMenus={menuSubMenus}
            search={search}
            setSearch={setSearch}
            addCategory={addCategory}
            menuCategories={menuCategories}
            setAddCategory={setAddCategory}
            setAddSubMenu={setAddSubMenu}
            filteredMenu={filteredMenu}
            addToCart={addToCart}
            setCustomizeItem={setCustomizeItem}
            tables={tables}
            selectedTable={selectedTable}
            setSelectedTable={setSelectedTable}
            cart={cart}
            cartTotal={cartTotal}
            updateQty={updateQty}
            handleInitCheckout={handleInitCheckout}
            editingOrderId={editingOrderId}
            spiceLevel={spiceLevel}
            setSpiceLevel={setSpiceLevel}
            instructions={instructions}
            setInstructions={setInstructions}
            freeTable={freeTable}
            customers={customers}
            selectedCustomer={selectedCustomer}
            setSelectedCustomer={setSelectedCustomer}
            setMobileCartOpen={setMobileCartOpen}
          />
        )}

        {(activeSection === 'takeaway' || activeSection === 'orders') && (can('orders:view') || activeSection === 'takeaway') && (
          <div className="content waiter-orders-content position-relative p-0 pt-3 flex-column d-flex">
            <WaiterOrdersContainer 
               orders={filteredOrders} 
               onEdit={loadOrderToEdit} 
               onBill={generateBill} 
               onCheckout={checkoutOrder} 
            />
          </div>
        )}

        {activeSection === 'menu' && can('menu:view') && (
          <div className="content">
            <WaiterMenu search={search} onSearch={setSearch} menuItems={filteredMenu} onAdd={addToCart} />
          </div>
        )}

        {activeSection === 'notifications' && can('notifications:view') && (
          <div className="content">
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
          </div>
        )}

       {/* Profile Section */}
{activeSection === 'profile' && (
  <div className="content w-full min-w-0">
    <WaiterProfile profile={profile} onLogout={handleLogout} onSave={saveProfile} saving={profileSaving} />
  </div>
)}

{/* Analytics Section */}
{activeSection === 'analytics' && (
  <div className="content w-full min-w-0">
    <WaiterAnalytics analytics={myAnalytics} promotions={promotions} />
  </div>
)}

        {showFloatingCart && can('orders:view') && (
          <div className="waiter-mobile-cart-shell">
            {cart.length > 0 && (
              <button
                type="button"
                className="mobile-fab-cart"
                onClick={() => setMobileCartOpen(true)}
                aria-label={`View cart, ${cart.reduce((count, item) => count + item.quantity, 0)} items, NPR ${cartTotal.toFixed(2)}`}
              >
                <span className="mobile-cart-summary-icon"><ShoppingCart size={19} /></span>
                <span className="mobile-cart-summary-copy">
                  <strong>{cart.reduce((count, item) => count + item.quantity, 0)} {cart.reduce((count, item) => count + item.quantity, 0) === 1 ? 'item' : 'items'} in cart</strong>
                  <span>NPR {cartTotal.toFixed(2)}</span>
                </span>
                <span className="mobile-cart-summary-action">View cart <ArrowRight size={17} /></span>
              </button>
            )}
            {mobileCartOpen && <div className="cart-mobile-backdrop" onClick={() => setMobileCartOpen(false)} />}
            <div className={`pos-cart-section h-100 overflow-hidden ${mobileCartOpen ? 'mobile-open' : ''}`}>
              <div className="mobile-drawer-handle" onClick={() => setMobileCartOpen(false)} />
              <WaiterCart
                cart={cart}
                menuItems={menus}
                cartTotal={cartTotal}
                onUpdateQty={updateQty}
                onPlaceOrder={handleInitCheckout}
                editing={Boolean(editingOrderId)}
                spiceLevel={spiceLevel}
                onSpiceChange={setSpiceLevel}
                instructions={instructions}
                onInstructionsChange={setInstructions}
                tables={tables}
                selectedTable={selectedTable}
                onSelectTable={setSelectedTable}
                onFreeTable={freeTable}
                customers={customers}
                selectedCustomer={selectedCustomer}
                onSelectCustomer={setSelectedCustomer}
                showCustomer={can('customers:view') || orderType === 'takeaway'}
                orderType={orderType}
                onOrderTypeChange={setOrderType}
                onClose={() => setMobileCartOpen(false)}
              />
            </div>
          </div>
        )}
      <CustomizeDishModal
        open={Boolean(customizeItem)}
        item={customizeItem}
        onClose={() => setCustomizeItem(null)}
        onAdd={addToCart}
      />
      </div>
    </div>
  );
};
export default WaiterApp;
