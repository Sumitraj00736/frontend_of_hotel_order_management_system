import React from 'react';
import { Plus, Printer, Clock, UtensilsCrossed } from 'lucide-react';
import '../../../common/css/waiter/orders/kotCards.css';

const formatAge = (createdAt) => {
  const timestamp = new Date(createdAt).getTime();
  if (!Number.isFinite(timestamp)) return 'Time unavailable';
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours}h ${remainingMinutes}m ago` : `${hours}h ago`;
};

const formatMoney = (amount) => `₹${(Number(amount) || 0).toLocaleString('en-IN')}`;

const WaiterOrders = ({ orders, onEdit, onBill, onCheckout }) => (
  <div className="orders-container">
    <div className="orders-header">
      <UtensilsCrossed size={24} color="#fc8019" />
      <h2>Order History & KOTs</h2>
    </div>
    
    <div className="kot-grid">
      {orders.map((order) => (
        <div key={order._id} className={`waiter-order-card status-${order.status || 'pending'}`}>
          <div className="waiter-order-card-header">
            <div className="waiter-order-title-block">
              <h3>{order.table?.tableNumber ? `Table ${order.table.tableNumber}` : `KOT #${order.kotNo || order._id?.slice(-4)}`}</h3>
              <div className="waiter-order-meta">
                <UtensilsCrossed size={15} />
                <span>{order.orderType?.replace('_', ' ') || 'Dine In'}</span>
                <span className="waiter-order-meta-dot">·</span>
                <Clock size={15} />
                <span>{formatAge(order.createdAt)}</span>
              </div>
              {order.table?.tableNumber && <span className="waiter-order-kot">KOT #{order.kotNo || order._id?.slice(-4)}</span>}
            </div>
            <span className={`waiter-order-status status-${order.status || 'pending'}`}>
              {order.status || 'Pending'}
            </span>
          </div>

          <div className="waiter-order-items">
            {(order.items || []).slice(0, 3).map((item, idx) => (
              <div key={item._id || idx} className="waiter-order-item">
                <span className={`waiter-order-item-name ${item.voided ? 'line-through text-rose-600' : ''}`}>
                  {item.menuItem?.name || item.name || 'Item'}
                  {item.voided && (
                    <span className="ml-1.5 rounded bg-rose-100 px-1 py-0.5 text-[9px] font-extrabold text-rose-700">
                      VOID
                    </span>
                  )}
                </span>
                <span className="waiter-order-item-qty">x{item.quantity || 1}</span>
              </div>
            ))}
            {(order.items || []).length > 3 && (
              <div className="waiter-order-more">+{order.items.length - 3} more items</div>
            )}
          </div>

          <div className="waiter-order-total">
            <span>{(order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)} Dishes</span>
            <strong>{formatMoney(order.finalAmount ?? order.totalAmount ?? order.amount)}</strong>
          </div>

          <div className="waiter-order-actions">
            {order.status !== 'paid' && (
              <button type="button" className="waiter-order-icon-action" aria-label="Edit order" title="Edit order" onClick={() => onEdit(order)}>
                <Plus size={21} />
              </button>
            )}
            <button type="button" className="waiter-order-icon-action" aria-label="Print bill" title="Print bill" onClick={() => onBill(order._id)}>
              <Printer size={20} />
            </button>
            {order.status !== 'paid' && (
              <button type="button" className="waiter-order-checkout" onClick={() => onCheckout?.(order)}>Checkout</button>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default WaiterOrders;
