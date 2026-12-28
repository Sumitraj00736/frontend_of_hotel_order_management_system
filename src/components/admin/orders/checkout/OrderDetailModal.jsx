import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Save, CreditCard, Receipt, PlusCircle } from 'lucide-react';
import api from '../../../../api/client.js';
import AddItemsModal from '../addItems/AddItemsModal.jsx';
import OrderHeader from './OrderHeader.jsx';
import OrderItemsTable from './OrderItemsTable.jsx';
import OrderCustomerPanel from './OrderCustomerPanel.jsx';
import OrderPaymentPanel from './OrderPaymentPanel.jsx';
import OrderSummaryPanel from './OrderSummaryPanel.jsx';
import OrderInvoicePanel from './OrderInvoicePanel.jsx';
import ThermalReceiptModal from './ThermalReceiptModal.jsx';
import { printInvoiceElement } from '../../../../utils/orders/printInvoice.js';
import { getAddOnIds } from '../../../../utils/orders/addOns.js';
import {
  getOrderItemKey,
  getOrderVersion,
  isOrderNewerOrEqual,
} from '../../../../utils/orders/orderSync.js';

const OrderDetailModal = ({
  order,
  menus = [],
  categories = [],
  staff = [],
  customers = [],
  paymentMethods,
  onChangePaymentMethod,
  onPay,
  onPrint,
  onUpdateOrder,
  onAddOrderItems,
  onClose,
  initialShowAddItem = false,
}) => {
  const [localOrder, setLocalOrder] = useState(order);
  const [activeTab, setActiveTab] = useState('customer');
  const [mobileSection, setMobileSection] = useState('items'); // 'items' | 'summary' | 'invoice'
  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus || 'paid');
  const initialMethod = order.paymentMethod || paymentMethods?.[order._id] || '';
  // Payment objects use { type, amount } — not method
  const [payments, setPayments] = useState(
    initialMethod ? [{ type: initialMethod, amount: 0 }] : []
  );
  const [showAddItem, setShowAddItem] = useState(initialShowAddItem);
  const [showReceipt, setShowReceipt] = useState(false);
  const [tenderAmount, setTenderAmount] = useState(0);
  const [finalOrder, setFinalOrder] = useState(null);

  const [assignedStaffId, setAssignedStaffId] = useState(order.assignedStaff?._id || '');
  const [customerName, setCustomerName] = useState(order.customerName || '');
  const [customerId, setCustomerId] = useState(order.customerId || '');
  const [discountType, setDiscountType] = useState(order.discountType || 'amount');
  const [discount, setDiscount] = useState(order.discountValue || 0);
  const [taxRate, setTaxRate] = useState(order.taxRate || 0);
  const [tipsAmount, setTipsAmount] = useState(order.tipsAmount || 0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [stagedAddItems, setStagedAddItems] = useState([]);
  const [isSavingStaged, setIsSavingStaged] = useState(false);
  const [voidTarget, setVoidTarget] = useState(null);
  const [voidReason, setVoidReason] = useState('');
  const [voiding, setVoiding] = useState(false);
  const [voidError, setVoidError] = useState('');
  const [alreadyPaid, setAlreadyPaid] = useState(0);
  const [isPartialMode, setIsPartialMode] = useState(false);
  const [lastSaved, setLastSaved] = useState(new Date(order.updatedAt || order.createdAt));

  const updateTimersRef = React.useRef({});
  const pendingUpdateRef = React.useRef({
    items: null,
    customerName: null,
    customerId: undefined,
    assignedStaff: null,
  });
  const lastPayloadRef = React.useRef('');
  const requestSeqRef = React.useRef(0);
  const lastAppliedReqIdRef = React.useRef(0);
  const mutationSeqRef = React.useRef(0);
  const orderVersionRef = React.useRef(getOrderVersion(order));
  const localOrderRef = React.useRef(order);
  const invoicePanelRef = React.useRef(null);

  const hasPendingLocalChanges = () => {
    const p = pendingUpdateRef.current;
    return (
      p.items !== null ||
      p.customerName !== null ||
      p.customerId !== undefined ||
      p.assignedStaff !== null
    );
  };

  const applyServerOrder = React.useCallback((incoming) => {
    if (!incoming) return false;
    if (!isOrderNewerOrEqual(incoming, localOrderRef.current)) {
      return false;
    }
    localOrderRef.current = incoming;
    orderVersionRef.current = getOrderVersion(incoming);
    setLocalOrder(incoming);
    latestItemsRef.current = incoming.items || [];
    setLastSaved(new Date());
    return true;
  }, []);

  React.useEffect(() => {
    // Ignore stale incoming prop updates or updates that would clobber active local edits
    if (isSyncing || isSavingStaged || hasPendingLocalChanges()) return;
    if (!isOrderNewerOrEqual(order, localOrderRef.current)) return;

    localOrderRef.current = order;
    orderVersionRef.current = getOrderVersion(order);
    setLocalOrder(order);
    setPaymentStatus(order.paymentStatus || 'paid');
    const nextMethod = order.paymentMethod || paymentMethods?.[order._id] || '';
    setPayments(nextMethod ? [{ type: nextMethod, amount: Number(order.finalAmount ?? order.totalAmount ?? 0) }] : []);
    setAssignedStaffId(order.assignedStaff?._id || '');
    setCustomerName(order.customerName || '');
    setCustomerId(order.customerId || '');
  }, [order, paymentMethods, isSyncing, isSavingStaged]);

  React.useEffect(() => {
    let active = true;
    if (!order?._id) return undefined;
    api
      .get(`/api/bills/${order._id}`)
      .then((res) => {
        if (active && res.data) {
          setAlreadyPaid(Number(res.data.amountPaid || 0));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [order?._id, order?.updatedAt]);

  React.useEffect(() => {
    return () => {
      if (updateTimersRef.current.order) {
        clearTimeout(updateTimersRef.current.order);
      }
    };
  }, []);

  const items = localOrder?.items || [];
  const latestItemsRef = React.useRef(items);

  React.useEffect(() => {
    latestItemsRef.current = items;
  }, [items]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (item.voided || item.isComplimentary ? 0 : (item.priceAtOrderTime || 0) * (item.quantity || 1)),
        0
      ),
    [items]
  );

  const discountValue =
    discountType === 'percent'
      ? (subtotal * Number(discount || 0)) / 100
      : Number(discount || 0);
  const taxableAmount = Math.max(0, subtotal - discountValue);
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;
  const total = Math.max(0, taxableAmount + taxAmount + Number(tipsAmount || 0));

  const buildItemPayload = (item) => ({
    menuItem: item.menuItem?._id || item.menuItem,
    quantity: item.quantity,
    isComplimentary: Boolean(item.isComplimentary),
    variantId: item.variantId || item.variant?._id,
    variantName: item.variantName,
    variantPrice: item.variantPrice,
    addOnIds: getAddOnIds(item),
    itemNote: item.itemNote,
  });

  const syncWithBackend = async (options = {}) => {
    const snapshot = {
      items: pendingUpdateRef.current.items || latestItemsRef.current,
      customerName: pendingUpdateRef.current.customerName,
      customerId: pendingUpdateRef.current.customerId,
      assignedStaff: pendingUpdateRef.current.assignedStaff,
    };
    const payloadItems = snapshot.items.map(buildItemPayload);
    const payload = { orderId: order._id, items: payloadItems };
    if (orderVersionRef.current !== null) {
      payload.expectedVersion = orderVersionRef.current;
    }
    if (snapshot.customerName !== null) payload.customerName = snapshot.customerName;
    if (snapshot.customerId !== undefined) payload.customerId = snapshot.customerId;
    if (snapshot.assignedStaff !== null) payload.assignedStaff = snapshot.assignedStaff;

    const nextKey = JSON.stringify({ ...payload, expectedVersion: undefined });
    if (!options.force && nextKey === lastPayloadRef.current) return null;

    const reqId = ++requestSeqRef.current;
    const mutationAtStart = mutationSeqRef.current;
    lastPayloadRef.current = nextKey;

    setIsSyncing(true);
    setSyncError('');
    try {
      const updated = await onUpdateOrder?.(payload);
      // Drop stale responses if a newer request has already been applied
      if (reqId < lastAppliedReqIdRef.current) {
        return null;
      }
      if (updated) {
        lastAppliedReqIdRef.current = reqId;
        // Only overwrite local items if the user hasn't made newer edits while this request was in flight
        if (mutationSeqRef.current === mutationAtStart) {
          applyServerOrder(updated);
          pendingUpdateRef.current = {
            items: null,
            customerName: null,
            customerId: undefined,
            assignedStaff: null,
          };
        } else {
          // Keep latest local edits, just advance our known server version
          orderVersionRef.current = getOrderVersion(updated);
        }
      }
      return updated;
    } catch (err) {
      if (err?.response?.status === 409 && err?.response?.data?.order) {
        const latest = err.response.data.order;
        applyServerOrder(latest);
        pendingUpdateRef.current = {
          items: null,
          customerName: null,
          customerId: undefined,
          assignedStaff: null,
        };
        setSyncError('Order was updated elsewhere. Latest items have been loaded — please review and save again.');
      } else {
        setSyncError(err?.response?.data?.message || 'Failed to save order changes. Please try again.');
      }
      lastPayloadRef.current = '';
      return null;
    } finally {
      if (reqId === requestSeqRef.current) {
        setIsSyncing(false);
      }
    }
  };

  const scheduleOrderSync = (updates = {}) => {
    if (isSyncing || isSavingStaged) return;
    const { items: nextItems, customerName: nextCustomer, customerId: nextCustomerId, assignedStaff: nextStaff } = updates;
    mutationSeqRef.current += 1;
    if (nextItems) {
      latestItemsRef.current = nextItems;
      setLocalOrder((prev) => {
        const next = { ...prev, items: nextItems };
        localOrderRef.current = next;
        return next;
      });
      pendingUpdateRef.current.items = nextItems;
    }
    if (typeof nextCustomer === 'string') pendingUpdateRef.current.customerName = nextCustomer;
    if (nextCustomerId !== undefined) pendingUpdateRef.current.customerId = nextCustomerId;
    if (nextStaff !== undefined) pendingUpdateRef.current.assignedStaff = nextStaff;
    if (updateTimersRef.current.order) clearTimeout(updateTimersRef.current.order);
    updateTimersRef.current.order = setTimeout(() => syncWithBackend(), 1500);
  };

  const handleManualSave = () => {
    if (updateTimersRef.current.order) {
      clearTimeout(updateTimersRef.current.order);
      updateTimersRef.current.order = null;
    }
    syncWithBackend({ force: true });
  };

  const validPayments = (payments || []).filter(
    (p) => (p.type || p.method) && Number(p.amount || 0) > 0
  );
  const selectedPaymentMethod = validPayments[0]?.type || payments[0]?.type || '';
  const dueNow = Math.max(0, Number((total - alreadyPaid).toFixed(2)));
  const allocatedSum = validPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const isSplitValid =
    validPayments.length > 0 &&
    (dueNow === 0 || allocatedSum + 0.01 >= dueNow || isPartialMode);

  const handleConfirmPay = async () => {
    if (!selectedPaymentMethod || !isSplitValid) return;
    try {
      setIsSyncing(true);
      const effectivePayments =
        validPayments.length > 1
          ? validPayments.map((p) => ({ method: p.type || p.method, amount: Number(p.amount) }))
          : [
              {
                method: selectedPaymentMethod,
                amount: isPartialMode ? Number(validPayments[0]?.amount || dueNow) : dueNow
              }
            ];
      const nextStatus =
        isPartialMode && allocatedSum + 0.01 < dueNow
          ? 'partial'
          : paymentStatus === 'unpaid_credit'
            ? 'unpaid_credit'
            : 'paid';

      const result = await onPay({
        orderId: order._id,
        paymentMethod: effectivePayments.length > 1 ? 'other' : selectedPaymentMethod,
        payments: effectivePayments,
        paymentStatus: nextStatus,
        customerName,
        customerId,
        discountType,
        discountValue: discount,
        tenderAmount: Number(tenderAmount || 0),
        taxRate: Number(taxRate || 0),
        tipsAmount: Number(tipsAmount || 0),
        roundOff: 0,
      });
      const merged = {
        ...localOrder,
        ...(result && typeof result === 'object' ? result : {}),
        items: (result?.items?.length ? result.items : localOrder?.items) || [],
        totalAmount: total,
        customerName,
        customerPhone: localOrder.customerPhone,
        deliveryAddress: localOrder.deliveryAddress,
      };
      setFinalOrder(merged);
      setShowReceipt(true);
    } catch (err) {
      console.error('Payment failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleStageAddItem = (payload) => {
    if (isSavingStaged || isSyncing) return;
    setSyncError('');
    setStagedAddItems((prev) => {
      const next = prev.map((i) => ({ ...i }));
      const key = getOrderItemKey(payload);
      const idx = next.findIndex((i) => getOrderItemKey(i) === key);
      if (idx >= 0) {
        next[idx] = { ...next[idx], quantity: (next[idx].quantity || 0) + (payload.quantity || 1) };
      } else {
        next.push({ ...payload, quantity: payload.quantity || 1 });
      }
      return next;
    });
  };

  const handleUpdateStagedItemQuantity = (menuItemId, variantId, nextQty, lineKey) => {
    if (isSavingStaged || isSyncing) return;
    const targetKey = lineKey || `${String(menuItemId)}::${variantId || ''}`;
    const existingItem = items.find((i) => getOrderItemKey(i) === targetKey);
    const existingQty = existingItem?.quantity || 0;
    const desiredStagedQty = Number(nextQty || 0) - existingQty;

    setStagedAddItems((prev) => {
      const copy = prev.map((i) => ({ ...i }));
      const idx = copy.findIndex((i) => getOrderItemKey(i) === targetKey);
      if (desiredStagedQty <= 0) {
        if (idx >= 0) copy.splice(idx, 1);
        return copy;
      }
      if (idx >= 0) {
        copy[idx] = { ...copy[idx], quantity: desiredStagedQty };
      } else if (existingItem) {
        copy.push({ ...existingItem, quantity: desiredStagedQty });
      }
      return copy;
    });
  };

  const handleUpdateStagedItemNote = (menuItemId, variantId, note, lineKey) => {
    if (isSavingStaged || isSyncing) return;
    const targetKey = lineKey || `${String(menuItemId)}::${variantId || ''}`;
    setStagedAddItems((prev) => {
      const idx = prev.findIndex((i) => getOrderItemKey(i) === targetKey);
      if (idx < 0) return prev;
      const copy = prev.map((i) => ({ ...i }));
      copy[idx] = { ...copy[idx], itemNote: note };
      return copy;
    });
  };

  const addModalItems = useMemo(() => {
    const merged = items.map((i) => ({ ...i }));
    const indexByKey = new Map(merged.map((i, idx) => [getOrderItemKey(i), idx]));
    stagedAddItems.forEach((staged) => {
      const key = getOrderItemKey(staged);
      const idx = indexByKey.get(key);
      if (idx !== undefined) {
        merged[idx] = {
          ...merged[idx],
          quantity: (merged[idx].quantity || 0) + (staged.quantity || 0),
          itemNote: staged.itemNote ?? merged[idx].itemNote,
        };
      } else {
        merged.push({ ...staged });
        indexByKey.set(key, merged.length - 1);
      }
    });
    return merged;
  }, [items, stagedAddItems]);

  const handleConfirmAddItems = async (options) => {
    if (isSavingStaged || isSyncing) return;

    // Flush any pending checkout edits first so server state is up-to-date
    if (updateTimersRef.current.order) {
      clearTimeout(updateTimersRef.current.order);
      updateTimersRef.current.order = null;
    }

    if (stagedAddItems.length === 0) {
      if (options?.print) onPrint(order._id);
      setShowAddItem(false);
      return;
    }

    setIsSavingStaged(true);
    setSyncError('');
    try {
      const itemsToAdd = stagedAddItems.map(buildItemPayload);
      let updated = null;
      if (onAddOrderItems) {
        updated = await onAddOrderItems(order._id, itemsToAdd);
      } else {
        // Fallback: merge into latest items and send versioned update
        updated = await onUpdateOrder?.({
          orderId: order._id,
          items: addModalItems.map(buildItemPayload),
          ...(orderVersionRef.current !== null ? { expectedVersion: orderVersionRef.current } : {}),
        });
      }
      if (updated) {
        applyServerOrder(updated);
      }
      setStagedAddItems([]);
      if (options?.print) onPrint(order._id);
      setShowAddItem(false);
    } catch (err) {
      setSyncError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          'Failed to add items. Please try again.'
      );
    } finally {
      setIsSavingStaged(false);
    }
  };

  const updateItemQuantity = (menuItemId, variantId, nextQty, lineKey) => {
    const safeQty = Number(nextQty || 0);
    const updatedItems = items
      .map((i) => {
        const iMenuId = i.menuItem?._id || i.menuItem;
        const iVariantId = i.variantId || i.variant?._id || null;
        if (lineKey ? getOrderItemKey(i) === lineKey : iMenuId === menuItemId && iVariantId === (variantId || null)) return { ...i, quantity: safeQty };
        return i;
      })
      .filter((i) => (i.quantity || 0) > 0);
    scheduleOrderSync({ items: updatedItems });
  };

  const updateItemNote = (menuItemId, variantId, note) => {
    const updatedItems = items.map((i) => {
      const iMenuId = i.menuItem?._id || i.menuItem;
      const iVariantId = i.variantId || i.variant?._id || null;
      if (iMenuId === menuItemId && iVariantId === (variantId || null)) return { ...i, itemNote: note };
      return i;
    });
    scheduleOrderSync({ items: updatedItems });
  };

  const toggleComplimentary = (menuId, variantId, lineKey) => {
    const updatedItems = items.map((i) => {
      const iMenuId = i.menuItem?._id || i.menuItem;
      const iVariantId = i.variantId || i.variant?._id || null;
      if (lineKey ? getOrderItemKey(i) === lineKey : iMenuId === menuId && iVariantId === (variantId || null)) return { ...i, isComplimentary: !i.isComplimentary };
      return i;
    });
    scheduleOrderSync({ items: updatedItems });
  };

  const assignStaff = async (staffId) => {
    setAssignedStaffId(staffId || '');
    scheduleOrderSync({ assignedStaff: staffId || null });
  };

  const handleConfirmVoid = async (e) => {
    e.preventDefault();
    if (!voidTarget || voiding) return;
    const reason = voidReason.trim();
    if (reason.length < 3) {
      setVoidError('Please enter a reason (at least 3 characters).');
      return;
    }
    setVoiding(true);
    setVoidError('');
    try {
      const itemKey = voidTarget.item?._id || voidTarget.idx;
      const res = await api.post(`/api/orders/${order._id}/items/${itemKey}/void`, { reason });
      if (res.data) {
        applyServerOrder(res.data);
      }
      setVoidTarget(null);
      setVoidReason('');
    } catch (err) {
      setVoidError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          (err?.response?.status === 404
            ? 'Void endpoint not found (404). Please restart your backend server.'
            : err?.message || 'Could not void this item.')
      );
    } finally {
      setVoiding(false);
    }
  };

  if (!localOrder) return null;

  const isPaid = order.status === 'paid';

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[1200] flex items-end lg:items-stretch bg-slate-900/50 backdrop-blur-[2px] lg:bg-gray-50 lg:backdrop-blur-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-full h-[92dvh] lg:h-full bg-gray-50 flex flex-col overflow-hidden rounded-t-3xl lg:rounded-none shadow-2xl lg:shadow-none"
          initial={{ y: '100%', opacity: 0.9 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0.9 }}
          transition={{ type: 'spring', damping: 30, stiffness: 310 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Mobile Sheet Grabber */}
          <div className="lg:hidden flex justify-center pt-2 pb-1 bg-white shrink-0">
            <span className="w-10 h-1 rounded-full bg-gray-300" />
          </div>

          {/* Header */}
          <OrderHeader
            title={`Checkout — Table ${order.table?.tableNumber || '–'}`}
            onClose={onClose}
            printLabel="Print Estimate"
            onPrint={() => {
              const printed = printInvoiceElement(
                invoicePanelRef.current,
                `Estimate - Table ${order.table?.tableNumber || order._id?.slice(-6) || ''}`
              );
              if (!printed) onPrint?.(order._id);
            }}
          />

          {/* Mobile Section Tabs */}
          <div className="lg:hidden grid grid-cols-3 gap-1.5 px-3 py-2 bg-white border-b border-gray-100 shrink-0">
            {[
              { id: 'items', label: `Items (${items.length})` },
              { id: 'summary', label: 'Summary' },
              { id: 'invoice', label: 'Invoice' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMobileSection(tab.id)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold transition ${
                  mobileSection === tab.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
            {/* ─── Left column: items + customer + remarks + payment ─── */}
            <div className={`${mobileSection === 'items' ? 'flex' : 'hidden'} lg:flex flex-col flex-1 min-w-0 gap-3 p-3 sm:p-4 overflow-y-auto`}>
              {/* Section header */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Order Items</h3>
                {!isPaid && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAddItem(true)}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary border border-primary/30 rounded-lg hover:bg-primary/5 transition"
                    >
                      <PlusCircle size={13} /> Add Item
                    </button>
                  </div>
                )}
              </div>

              <OrderItemsTable
                items={items}
                onQtyChange={updateItemQuantity}
                onToggleComplimentary={toggleComplimentary}
                onRemove={(menuId, variantId, lineKey) => updateItemQuantity(menuId, variantId, 0, lineKey)}
                onVoidItem={(item, idx) => {
                  setVoidTarget({ item, idx });
                  setVoidReason('');
                  setVoidError('');
                }}
                isPaid={isPaid}
              />

              <OrderCustomerPanel
                activeTab={activeTab}
                onTabChange={setActiveTab}
                customerName={customerName}
                customerId={customerId}
                customers={customers}
                onCustomerChange={(id, name) => {
                  setCustomerId(id);
                  setCustomerName(name);
                  scheduleOrderSync({ customerName: name, customerId: id });
                }}
                staff={staff}
                assignedStaffId={assignedStaffId}
                onAssignStaff={assignStaff}
              />

              {/* Remarks */}
              <div className="rounded-xl border border-gray-100 bg-white shadow-sm px-3 py-2">
                <input
                  className="w-full text-sm text-gray-600 placeholder-gray-400 focus:outline-none"
                  placeholder="Add remarks to invoice..."
                />
              </div>

              <OrderPaymentPanel
                payments={payments}
                onUpdatePayments={setPayments}
                totalToPay={total}
                alreadyPaid={alreadyPaid}
                isPartialMode={isPartialMode}
                onTogglePartialMode={setIsPartialMode}
                isPaid={isPaid}
              />
            </div>

            {/* ─── Middle column: summary ─── */}
            <div className={`${mobileSection === 'summary' ? 'flex' : 'hidden'} lg:flex w-full lg:w-80 flex-1 lg:flex-none flex-col gap-3 p-3 sm:p-4 lg:border-l border-gray-100 overflow-y-auto shrink-0`}>
              <h3 className="text-sm font-semibold text-gray-700">Bill Summary</h3>

              <OrderSummaryPanel
                subtotal={subtotal}
                discountType={discountType}
                discount={discount}
                onDiscountTypeChange={setDiscountType}
                onDiscountChange={setDiscount}
                taxRate={taxRate}
                onTaxRateChange={setTaxRate}
                tipsAmount={tipsAmount}
                onTipsChange={setTipsAmount}
                tenderAmount={tenderAmount}
                onTenderAmountChange={setTenderAmount}
                total={total}
              />

              {/* Sync status */}
              {syncError && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 text-center">
                  {syncError}
                </p>
              )}
              <p className="text-xs text-gray-400 text-center">
                {isSyncing || isSavingStaged
                  ? 'Syncing...'
                  : `Saved ${lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
              </p>

              {/* Action buttons */}
              {!isPaid ? (
                <div className="flex flex-col gap-2 mt-auto">
                  <button
                    onClick={handleManualSave}
                    disabled={isSyncing}
                    className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-100 transition disabled:opacity-50"
                  >
                    <Save size={15} />
                    {isSyncing ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleConfirmPay}
                    disabled={isSyncing || !selectedPaymentMethod || !isSplitValid}
                    title={
                      !selectedPaymentMethod
                        ? 'Please select a payment method first'
                        : !isSplitValid
                          ? 'Allocate full amount or enable partial payment'
                          : undefined
                    }
                    className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-bold text-white bg-primary rounded-xl hover:bg-primary-hover transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CreditCard size={15} />
                    {isSyncing
                      ? 'Processing...'
                      : !selectedPaymentMethod
                        ? 'Select Payment Method'
                        : !isSplitValid
                          ? 'Complete Split Amount'
                          : isPartialMode && allocatedSum + 0.01 < dueNow
                            ? `Collect Partial (Rs ${allocatedSum.toFixed(0)})`
                            : 'Confirm Checkout'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setFinalOrder(order); setShowReceipt(true); }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold text-green-700 border border-green-300 rounded-xl hover:bg-green-50 transition mt-auto"
                >
                  <Receipt size={15} /> Print Receipt
                </button>
              )}
            </div>

            {/* ─── Right column: invoice preview (independently scrollable) ─── */}
            <div className={`${mobileSection === 'invoice' ? 'flex' : 'hidden'} lg:flex w-full lg:w-96 flex-1 lg:flex-none flex-col p-3 sm:p-4 lg:border-l border-gray-100 shrink-0 overflow-hidden`}>
              <h3 className="text-sm font-semibold text-gray-700 mb-3 shrink-0">Invoice Preview</h3>
              <div className="flex-1 overflow-y-auto">
                <OrderInvoicePanel
                  panelRef={invoicePanelRef}
                  order={localOrder}
                  total={total}
                  staff={staff}
                  previewState={{
                    subtotal,
                    discountType,
                    discountValue: discount,
                    taxableAmount,
                    taxRate,
                    taxAmount,
                    tipsAmount,
                    roundOff: 0,
                    tenderAmount: Number(tenderAmount || 0),
                    paymentStatus,
                    paymentMethod: payments[0]?.type,
                    payments,
                    customerName,
                    assignedStaffId,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Mobile Sticky Checkout Footer */}
          <div className="lg:hidden shrink-0 bg-white border-t border-gray-200 px-3 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] flex items-center justify-between gap-2 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {selectedPaymentMethod ? `Pay via ${selectedPaymentMethod}` : 'Total Amount'}
              </div>
              <div className="text-base font-extrabold text-gray-900">
                Rs {total.toFixed(2)}
              </div>
            </div>
            {!isPaid ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleManualSave}
                  disabled={isSyncing}
                  className="flex items-center justify-center gap-1 px-3 h-10 text-xs font-bold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{isSyncing ? 'Saving' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedPaymentMethod) {
                      setMobileSection('items');
                      return;
                    }
                    handleConfirmPay();
                  }}
                  disabled={isSyncing}
                  className="flex items-center justify-center gap-1.5 px-4 h-10 text-xs font-bold text-white bg-primary rounded-xl shadow-md disabled:opacity-50"
                >
                  <CreditCard size={14} />
                  <span>
                    {isSyncing
                      ? 'Processing...'
                      : !selectedPaymentMethod
                        ? 'Select Method'
                        : 'Confirm Pay'}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setFinalOrder(order); setShowReceipt(true); }}
                className="flex items-center justify-center gap-1.5 px-4 h-10 text-xs font-bold text-green-700 border border-green-300 bg-green-50 rounded-xl"
              >
                <Receipt size={14} /> Print Receipt
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>

      {showAddItem && (
        <AddItemsModal
          open={showAddItem}
          onClose={() => {
            if (isSavingStaged) return;
            setStagedAddItems([]);
            setShowAddItem(false);
          }}
          menus={menus}
          staff={staff}
          assignedStaffId={assignedStaffId}
          onAssignStaff={assignStaff}
          orderTableNumber={order.table?.tableNumber}
          items={addModalItems}
          onAddItem={handleStageAddItem}
          onUpdateItemQuantity={handleUpdateStagedItemQuantity}
          onUpdateItemNote={handleUpdateStagedItemNote}
          categories={categories}
          onClearCart={() => setStagedAddItems([])}
          onConfirm={handleConfirmAddItems}
          confirmDisabled={isSyncing || isSavingStaged}
          isSaving={isSavingStaged}
        />
      )}

      {voidTarget && (
        <div
          className="fixed inset-0 z-[1350] flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
          onClick={() => !voiding && setVoidTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-rose-100 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
              <div>
                <h3 className="m-0 text-base font-extrabold text-rose-900">Void Prepared Item</h3>
                <p className="m-0 text-xs text-rose-700 mt-0.5">
                  {voidTarget.item?.menuItem?.name || 'Item'} × {voidTarget.item?.quantity || 1}
                </p>
              </div>
              <button
                type="button"
                disabled={voiding}
                onClick={() => setVoidTarget(null)}
                className="w-8 h-8 rounded-lg bg-white/80 text-rose-700 hover:bg-white flex items-center justify-center"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleConfirmVoid} className="p-5 space-y-3.5">
              <p className="text-xs text-slate-600 m-0 leading-relaxed">
                This item is already in the kitchen. Voiding sets its billed amount to{' '}
                <strong>Rs 0</strong>, notifies the kitchen once, and keeps an audit trail for the Night Auditor.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Customer complaint',
                  'Wrong order punched',
                  'Kitchen error / burnt',
                  'Item unavailable'
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setVoidReason(preset)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                      voidReason === preset
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Void Reason *
                </label>
                <textarea
                  autoFocus
                  required
                  rows={2}
                  maxLength={300}
                  value={voidReason}
                  onChange={(e) => {
                    setVoidReason(e.target.value);
                    if (voidError) setVoidError('');
                  }}
                  placeholder="Why is this prepared item being voided?"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>
              {voidError && (
                <p className="m-0 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">
                  {voidError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={voiding}
                  onClick={() => setVoidTarget(null)}
                  className="px-4 h-9 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={voiding}
                  className="px-4 h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {voiding ? 'Voiding...' : 'Confirm Void'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showReceipt && finalOrder && (
        <ThermalReceiptModal
          isOpen={showReceipt}
          order={finalOrder}
          total={total}
          staff={staff}
          previewState={{
            subtotal,
            discountType,
            discountValue: discount,
            taxableAmount,
            taxRate,
            taxAmount,
            tipsAmount,
            roundOff: 0,
            tenderAmount: Number(tenderAmount || 0),
            paymentStatus,
            paymentMethod: payments[0]?.type,
            payments,
            customerName,
            assignedStaffId,
          }}
          onClose={() => {
            setShowReceipt(false);
            onClose();
          }}
        />
      )}
    </AnimatePresence>,
    document.body
  );
};

export default OrderDetailModal;
