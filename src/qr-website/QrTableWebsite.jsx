import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ShoppingBag, CheckCircle2, Loader2, UtensilsCrossed, BellRing, X } from 'lucide-react';
import { fetchGuestMenu, fetchGuestStatus, createGuestOrder, requestWaiter } from './api/guestApi.js';
import { createGuestSocket } from '../api/socket.js';

const SERVED_BELL_URL = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';
import GuestHeroHeader from './components/GuestHeroHeader.jsx';
import GuestMenuFilters from './components/GuestMenuFilters.jsx';
import GuestMenuCard from './components/GuestMenuCard.jsx';
import GuestCartDrawer from './components/GuestCartDrawer.jsx';
import GuestActiveOrdersSheet from './components/GuestActiveOrdersSheet.jsx';
import CustomizeDishModal from '../components/admin/orders/create/CustomizeDishModal.jsx';
import { getAddOnIds, getOrderItemKey } from '../utils/orders/addOns.js';

const isObjectId = (val) => typeof val === 'string' && /^[a-f\d]{24}$/i.test(val.trim());

const getCategoryName = (item) => {
  if (item?.category?.name) return item.category.name;
  if (item?.categoryName) return item.categoryName;
  if (typeof item?.category === 'string' && item.category.trim() && !isObjectId(item.category)) {
    return item.category.trim();
  }
  if (item?.subMenu?.name) return item.subMenu.name;
  return 'Menu';
};

const QrTableWebsite = () => {
  const { tableId } = useParams();
  const [params] = useSearchParams();
  const branchId = params.get('branchId');

  const [menu, setMenu] = useState([]);
  const [status, setStatus] = useState(null);
  const [cart, setCart] = useState({});
  const [customizeItem, setCustomizeItem] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dietaryFilter, setDietaryFilter] = useState('all');

  const [guestName, setGuestName] = useState('');
  const [note, setNote] = useState('');
  const [spice, setSpice] = useState('medium');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState(null);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');
  const [servedAlert, setServedAlert] = useState(null);
  const [requestingWaiter, setRequestingWaiter] = useState(false);
  const [waiterRequested, setWaiterRequested] = useState(false);

  const prevStatusRef = useRef({ initialized: false, orders: new Map(), items: new Map() });
  const audioCtxRef = useRef(null);
  const bellAudioRef = useRef(null);

  useEffect(() => {
    bellAudioRef.current = new Audio(SERVED_BELL_URL);
    const unlockAudio = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx && !audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current?.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        if (bellAudioRef.current) {
          bellAudioRef.current.play().then(() => {
            bellAudioRef.current.pause();
            bellAudioRef.current.currentTime = 0;
          }).catch(() => {});
        }
      } catch {
        // ignore unlock errors
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const playServedSound = useCallback(() => {
    try {
      if (bellAudioRef.current) {
        bellAudioRef.current.currentTime = 0;
        bellAudioRef.current.play().catch(() => {});
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioCtxRef.current || new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // ignore audio restrictions
    }
  }, []);

  const detectServedTransitions = useCallback((activeOrders = []) => {
    const prev = prevStatusRef.current;
    const nextOrders = new Map();
    const nextItems = new Map();
    const newlyServed = [];

    activeOrders.forEach((order) => {
      nextOrders.set(order._id, order.status);
      const prevOrderStatus = prev.orders.get(order._id);
      if (prev.initialized && prevOrderStatus !== 'ready' && order.status === 'ready') {
        newlyServed.push({
          orderId: order._id,
          title: 'Order Prepared!',
          message: `Order #${(order._id || '').slice(-5).toUpperCase()} is ready and will be served shortly.`
        });
      }
      if (prev.initialized && prevOrderStatus !== 'served' && order.status === 'served') {
        newlyServed.push({
          orderId: order._id,
          title: 'Order Served!',
          message: `Order #${(order._id || '').slice(-5).toUpperCase()} has been served to your table. Enjoy your meal!`
        });
      }

      (order.items || []).forEach((it, idx) => {
        const key = `${order._id}:${it._id || idx}`;
        const st = it.kitchenStatus || order.status || 'pending';
        nextItems.set(key, st);
        const prevItemStatus = prev.items.get(key);
        const dishName = it.menuItem?.name || it.name || 'Your dish';
        if (prev.initialized && prevItemStatus !== 'ready' && st === 'ready') {
          newlyServed.push({
            orderId: order._id,
            title: 'Dish Prepared!',
            message: `${dishName} is ready and will be served shortly.`
          });
        }
        if (prev.initialized && prevItemStatus !== 'served' && st === 'served') {
          newlyServed.push({
            orderId: order._id,
            title: 'Dish Served!',
            message: `${dishName} has been served to your table.`
          });
        }
      });
    });

    prevStatusRef.current = { initialized: true, orders: nextOrders, items: nextItems };

    if (newlyServed.length > 0) {
      const latest = newlyServed[newlyServed.length - 1];
      setServedAlert(latest);
      playServedSound();
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(latest.title, { body: latest.message });
        } catch {
          // ignore browser notification restriction
        }
      }
    }
  }, []);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [m, s] = await Promise.all([
        fetchGuestMenu(branchId),
        fetchGuestStatus(tableId, branchId),
      ]);
      setMenu(Array.isArray(m.data) ? m.data : []);
      const statusData = s.data || null;
      setStatus(statusData);
      detectServedTransitions(statusData?.activeOrders || []);
    } catch (err) {
      console.error('Failed to load guest table data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tableId, branchId, detectServedTransitions, playServedSound]);

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => {
      loadData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Real-time Socket.IO listener for instant served / status updates at this table
  useEffect(() => {
    if (!tableId) return undefined;
    const socket = createGuestSocket(tableId);

    const handleLiveOrder = (updatedOrder) => {
      if (!updatedOrder?._id) return;
      setStatus((prev) => {
        const currentOrders = prev?.activeOrders || [];
        const isActive = ['pending', 'preparing', 'ready', 'served'].includes(updatedOrder.status);
        let nextOrders;
        if (!isActive) {
          nextOrders = currentOrders.filter((o) => o._id !== updatedOrder._id);
        } else if (currentOrders.some((o) => o._id === updatedOrder._id)) {
          nextOrders = currentOrders.map((o) => (o._id === updatedOrder._id ? updatedOrder : o));
        } else {
          nextOrders = [updatedOrder, ...currentOrders];
        }
        detectServedTransitions(nextOrders);
        return { ...(prev || {}), activeOrders: nextOrders };
      });
    };

    socket.on('orders:new', handleLiveOrder);
    socket.on('orders:update', handleLiveOrder);

    return () => socket.disconnect();
  }, [tableId, detectServedTransitions]);

  const categories = useMemo(() => {
    const set = new Set();
    menu.forEach((item) => {
      const cat = getCategoryName(item);
      if (cat && cat !== 'Menu') set.add(cat);
    });
    return [...set];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((item) => {
      if (item.isAvailable === false) return false;
      const cat = getCategoryName(item);
      if (selectedCategory !== 'all' && cat !== selectedCategory) return false;
      if (dietaryFilter !== 'all' && String(item.type || '').toLowerCase() !== dietaryFilter) return false;
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q)
      );
    });
  }, [menu, search, selectedCategory, dietaryFilter]);

  const addLine = (payload) => {
    const item = payload.menuItem;
    const key = getOrderItemKey(payload);
    setCart((c) => ({ ...c, [key]: {
      ...payload, item, key, qty: (c[key]?.qty || 0) + (payload.quantity || 1),
      unitPrice: payload.priceAtOrderTime ?? item.price
    } }));
    setOrderSuccess('');
  };

  const addToCart = (id) => {
    const item = menu.find((row) => row._id === id);
    if (!item) return;
    if (item.variants?.length || (item.addOns || []).some((row) => row && typeof row === 'object' && row.active !== false)) {
      setCustomizeItem(item);
    } else {
      addLine({ menuItem: item, quantity: 1, priceAtOrderTime: item.price });
    }
  };

  const incrementLine = (key) => {
    setCart((c) => c[key] ? { ...c, [key]: { ...c[key], qty: c[key].qty + 1 } } : c);
  };

  const removeFromCart = (key) => {
    setCart((c) => {
      const next = { ...c };
      if (!next[key]) return next;
      if (next[key].qty <= 1) delete next[key];
      else next[key] = { ...next[key], qty: next[key].qty - 1 };
      return next;
    });
  };

  const cartItems = useMemo(() => Object.values(cart), [cart]);

  const totalQty = useMemo(() => cartItems.reduce((sum, e) => sum + e.qty, 0), [cartItems]);
  const totalAmount = useMemo(
    () => cartItems.reduce((sum, e) => sum + Number(e.unitPrice || 0) * e.qty, 0),
    [cartItems]
  );

  const activeOrder = status?.activeOrders?.[0] || null;

  const placeOrder = async () => {
    if (cartItems.length === 0) {
      setOrderError('Please add at least one item.');
      return;
    }
    setOrderError('');
    setSubmitting(true);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    try {
      const items = cartItems.map((line) => ({
        menuItem: line.item._id, quantity: line.qty, variantId: line.variantId || undefined,
        addOnIds: getAddOnIds(line), itemNote: line.itemNote
      }));
      const res = await createGuestOrder(
        {
          table: tableId,
          items,
          guestName: guestName.trim() || undefined,
          specialInstructions: note.trim() || undefined,
          spiceLevel: spice,
        },
        branchId
      );
      setCart({});
      setNote('');
      setCartOpen(false);
      setOrderSuccess(
        res?.data?.appended || activeOrder
          ? 'Extra items added to your current table order!'
          : 'Order sent to the kitchen! We will keep you updated.'
      );
      if (res?.data?._id) {
        setTrackedOrderId(res.data._id);
      }
      await loadData(true);
    } catch (e) {
      setOrderError(e.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestWaiter = async () => {
    if (requestingWaiter || waiterRequested) return;
    setRequestingWaiter(true);
    setOrderError('');
    try {
      await requestWaiter(tableId, branchId);
      setWaiterRequested(true);
      setOrderSuccess('A waiter and admin have been notified for your table.');
      setTimeout(() => setWaiterRequested(false), 15000);
    } catch (e) {
      setOrderError(e.response?.data?.message || 'Unable to notify waiter right now.');
    } finally {
      setRequestingWaiter(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <GuestHeroHeader
        table={status?.table}
        activeOrdersCount={status?.activeOrders?.length || 0}
        onOpenOrders={() => {
          setTrackedOrderId(null);
          setOrdersOpen(true);
        }}
        onRefresh={() => loadData(true)}
        refreshing={refreshing}
        onRequestWaiter={handleRequestWaiter}
        requestingWaiter={requestingWaiter}
        waiterRequested={waiterRequested}
      />

      {servedAlert && (
        <div className="fixed top-4 left-0 right-0 z-[60] px-3 sm:px-4 pointer-events-none">
          <div className="max-w-lg mx-auto pointer-events-auto flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-xl shadow-emerald-600/30 border border-emerald-400/50">
            <span className="inline-flex items-center gap-2 min-w-0">
              <BellRing size={16} className="shrink-0 animate-bounce" />
              <span className="truncate">
                <strong>{servedAlert.title}</strong> {servedAlert.message}
              </span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setTrackedOrderId(servedAlert.orderId);
                  setOrdersOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-white text-emerald-700 text-[11px] font-extrabold"
              >
                View
              </button>
              <button
                type="button"
                onClick={() => setServedAlert(null)}
                className="p-1 rounded-lg hover:bg-white/15"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {orderSuccess && (
        <div className="max-w-5xl mx-auto px-4 pt-3">
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-sm">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              {orderSuccess}
            </span>
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="text-emerald-700 underline shrink-0"
            >
              Track Order
            </button>
          </div>
        </div>
      )}

      <GuestMenuFilters
        search={search}
        onSearchChange={setSearch}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        dietaryFilter={dietaryFilter}
        onDietaryChange={setDietaryFilter}
      />

      <main className="max-w-5xl mx-auto px-3 sm:px-4 pt-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 m-0">
            {selectedCategory === 'all' ? 'Menu' : selectedCategory}
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {filteredMenu.length} item{filteredMenu.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 size={28} className="animate-spin text-orange-500" />
            <span className="text-xs font-bold">Loading delicious menu...</span>
          </div>
        ) : filteredMenu.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredMenu.map((item) => (
              <GuestMenuCard
                key={item._id}
                item={item}
                qty={0}
                onAdd={addToCart}
                onRemove={removeFromCart}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-3">
              <UtensilsCrossed size={22} />
            </div>
            <h3 className="text-sm font-extrabold text-slate-800 m-0">No matching dishes found</h3>
            <p className="text-xs text-slate-400 mt-1 mb-0">Try clearing your search or category filter.</p>
          </div>
        )}
      </main>

      {/* Sticky Bottom Cart Bar */}
      {totalQty > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-40 px-4">
          <div className="max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => {
                setOrderError('');
                setCartOpen(true);
              }}
              className="w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xl shadow-orange-500/30 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <ShoppingBag size={18} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold opacity-90">{totalQty} Item{totalQty > 1 ? 's' : ''} in Cart</div>
                  <div className="text-sm font-black">Rs {totalAmount.toLocaleString()}</div>
                </div>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-white text-orange-600 text-xs font-extrabold shadow-sm">
                Review &amp; Order →
              </span>
            </button>
          </div>
        </div>
      )}

      <GuestCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        totalAmount={totalAmount}
        activeOrder={activeOrder}
        guestName={guestName}
        onGuestNameChange={setGuestName}
        spice={spice}
        onSpiceChange={setSpice}
        note={note}
        onNoteChange={setNote}
        onAdd={incrementLine}
        onRemove={removeFromCart}
        onSubmit={placeOrder}
        submitting={submitting}
        error={orderError}
      />
      <CustomizeDishModal open={Boolean(customizeItem)} item={customizeItem}
        onClose={() => setCustomizeItem(null)} onAdd={addLine} />

      <GuestActiveOrdersSheet
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={status?.activeOrders || []}
        initialOrderId={trackedOrderId}
      />
    </div>
  );
};

export default QrTableWebsite;
