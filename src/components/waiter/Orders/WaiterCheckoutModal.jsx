import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, CreditCard, UtensilsCrossed } from 'lucide-react';
import { escapeHtml } from '../../../utils/security/escapeHtml.js';
import OrderPaymentPanel from '../../admin/orders/checkout/OrderPaymentPanel.jsx';
import OrderSummaryPanel from '../../admin/orders/checkout/OrderSummaryPanel.jsx';
import OrderInvoicePanel from '../../admin/orders/checkout/OrderInvoicePanel.jsx';

const WaiterCheckoutModal = ({ order, onClose, onConfirm, onPrint, checkoutUser, menus = [] }) => {
  const [paymentStatus, setPaymentStatus] = useState(order?.paymentStatus || 'paid');
  const [paymentMode, setPaymentMode] = useState(order?.paymentMethod || 'cash');
  const [discountType, setDiscountType] = useState(order?.discountType || 'amount');
  const [discount, setDiscount] = useState(order?.discountValue || 0);
  const [tenderAmount, setTenderAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(order?.status === 'paid');

  const items = order?.items || [];
  const menuItemsById = useMemo(() => new Map(menus.map((menu) => [String(menu._id), menu])), [menus]);
  const getMenuItem = (item) => {
    const populatedMenuItem = item.menuItem && typeof item.menuItem === 'object' ? item.menuItem : null;
    return populatedMenuItem || menuItemsById.get(String(item.menuItem || ''));
  };
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item.isComplimentary ? 0 : (item.priceAtOrderTime || 0) * (item.quantity || 1)), 0),
    [items]
  );
  const discountValue =
    discountType === 'percent'
      ? (subtotal * Number(discount || 0)) / 100
      : Number(discount || 0);
  const total = Math.max(0, subtotal - discountValue);

  const printPaymentSlip = () => {
    const win = window.open('', '_blank', 'width=420,height=720');
    if (!win) return alert('Please allow pop-ups to print the payment slip.');
    const itemRows = items.map((item) => `<tr><td>${escapeHtml(item.menuItem?.name || item.name || 'Item')}</td><td>${Number(item.quantity || 0)}</td><td>${(Number(item.priceAtOrderTime || 0) * Number(item.quantity || 0)).toFixed(2)}</td></tr>`).join('');
    const tableLabel = order.table?.tableNumber ? `Table ${order.table.tableNumber}` : (order.orderType || 'Order');
    const waiterName = checkoutUser?.name || checkoutUser?.displayName || order.paidBy?.name || 'N/A';
    win.document.write(`<!doctype html><html><head><title>Payment Slip</title><style>body{font:13px Arial,sans-serif;width:300px;margin:20px auto;color:#111}h2,p{text-align:center;margin:5px 0}.line{border-top:1px dashed #777;margin:10px 0}table{width:100%;border-collapse:collapse}td{padding:5px 0}td:last-child{text-align:right}.total{font-size:16px;font-weight:bold}.meta{display:flex;justify-content:space-between;margin:5px 0}</style></head><body><h2>PAYMENT SLIP</h2><p>${escapeHtml(tableLabel)}</p><div class="line"></div><div class="meta"><span>Invoice</span><strong>${escapeHtml(order.invoiceNo || order.kotNo || order._id?.slice(-6) || '-')}</strong></div><div class="meta"><span>Date</span><span>${new Date().toLocaleString()}</span></div><table><tbody>${itemRows}</tbody></table><div class="line"></div><div class="meta total"><span>Total Paid</span><span>Rs ${total.toFixed(2)}</span></div><div class="meta"><span>Payment</span><span>${escapeHtml(paymentMode)}</span></div><div class="meta"><span>Checked out by</span><span>${escapeHtml(waiterName)}</span></div><div class="line"></div><p>Thank you</p><script>window.onload=()=>{window.print();window.close()}</script></body></html>`);
    win.document.close();
  };

  if (!order) return null;

  return createPortal(
    <div className="checkout-overlay waiter-checkout-overlay" onClick={onClose}>
      <div className="checkout-panel waiter-checkout-panel" onClick={(e) => e.stopPropagation()}>
        <div className="checkout-header">
          <div className="checkout-title">Checkout — Table {order.table?.tableNumber || '-'}</div>
          <div className="checkout-actions">
            <button className="ghost-btn" onClick={() => onPrint?.(order._id)}><Printer size={15} /> Print Estimate</button>
          </div>
          <button className="checkout-close" aria-label="Close checkout" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="checkout-body">
          <div className="checkout-left waiter-checkout-items-column">
            <h3 className="waiter-checkout-section-title">Order Items</h3>
            <div className="items-card">
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const menuItem = getMenuItem(item);
                    const imageUrl = menuItem?.imageUrl || item.imageUrl;
                    return (
                      <tr key={item._id || idx}>
                        <td className="waiter-checkout-item-cell">
                          <div className="waiter-checkout-item-content">
                            <span className="waiter-checkout-item-thumb">
                              {imageUrl && <img src={imageUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.nextElementSibling.hidden = false; }} />}
                              <span className="waiter-checkout-item-thumb-fallback" hidden={Boolean(imageUrl)}><UtensilsCrossed size={15} /></span>
                            </span>
                            <span>{menuItem?.name || item.menuItem?.name || item.name || 'Item'}</span>
                          </div>
                        </td>
                        <td>{item.quantity || 0}</td>
                        <td>Rs {(item.priceAtOrderTime || 0).toFixed(2)}</td>
                        <td>Rs {((item.quantity || 0) * (item.priceAtOrderTime || 0)).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <OrderPaymentPanel
              payments={[{ type: paymentMode, amount: total }]}
              onUpdatePayments={(nextPayments) => setPaymentMode(nextPayments[0]?.type || 'cash')}
              totalToPay={total}
            />
          </div>

          <div className="waiter-checkout-summary-column">
            <h3 className="waiter-checkout-section-title">Bill Summary</h3>
            <OrderSummaryPanel
              subtotal={subtotal}
              discountType={discountType}
              discount={discount}
              onDiscountTypeChange={setDiscountType}
              onDiscountChange={setDiscount}
              tenderAmount={tenderAmount}
              onTenderAmountChange={setTenderAmount}
              total={total}
            />
            {paymentComplete ? (
              <div className="waiter-payment-complete">
                <strong>Payment received</strong>
                <span>Checked out by {checkoutUser?.name || checkoutUser?.displayName || 'you'}</span>
                <button type="button" className="waiter-checkout-confirm" onClick={printPaymentSlip}><Printer size={16} /> Print Payment Slip</button>
              </div>
            ) : (
              <button
                className="waiter-checkout-confirm"
                disabled={isSubmitting}
                onClick={async () => {
                  setIsSubmitting(true);
                  try {
                    const confirmed = await onConfirm?.({
                      orderId: order._id,
                      paymentMethod: paymentMode,
                      paymentStatus,
                      discountType,
                      discountValue: Number(discount || 0),
                      tenderAmount: Number(tenderAmount || 0)
                    });
                    if (confirmed !== false) setPaymentComplete(true);
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
              >
                <CreditCard size={17} /> {isSubmitting ? 'Processing...' : 'Confirm Checkout'}
              </button>
            )}
          </div>

          <div className="checkout-right waiter-checkout-invoice-column">
            <h3 className="waiter-checkout-section-title">Invoice Preview</h3>
            <OrderInvoicePanel
              order={order}
              total={total}
              staff={[]}
              previewState={{
                subtotal,
                discountType,
                discountValue: discount,
                taxableAmount: Math.max(0, subtotal - discountValue),
                taxRate: 0,
                taxAmount: 0,
                tipsAmount: 0,
                roundOff: 0,
                tenderAmount: Number(tenderAmount || 0),
                paymentStatus,
                paymentMethod: paymentMode,
                payments: [{ type: paymentMode, amount: total }],
                paidByName: checkoutUser?.name || checkoutUser?.displayName || '',
                customerName: order.customerName || '',
                assignedStaffId: order.assignedStaff?._id || order.assignedStaff || '',
              }}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default WaiterCheckoutModal;
