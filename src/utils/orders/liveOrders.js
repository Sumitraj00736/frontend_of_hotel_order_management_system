import { isOrderNewerOrEqual } from './orderSync.js';

export const subscribeToOrderEvents = (socket, { onNew, onUpdate }) => {
  socket.on('orders:new', onNew);
  socket.on('orders:update', onUpdate);
  return () => {
    socket.off('orders:new', onNew);
    socket.off('orders:update', onUpdate);
  };
};

export const matchesOrderView = (order, { category, orderType } = {}) => {
  if (!order?._id) return false;
  if (orderType && order.orderType !== orderType) return false;
  if (category === 'active' || category === 'kot') {
    return ['pending', 'preparing', 'ready', 'served'].includes(order.status);
  }
  if (category === 'paid') return order.status === 'paid';
  if (category === 'cancelled') return order.status === 'cancelled';
  return true;
};

// Replay events received while a list request was in flight.
export const mergeLiveOrders = (snapshot, events, view) => {
  let orders = [...snapshot];
  for (const { order, kind } of events) {
    const index = orders.findIndex((item) => item._id === order._id);
    if (index >= 0) {
      if (!isOrderNewerOrEqual(order, orders[index])) continue;
      if (!matchesOrderView(order, view)) orders.splice(index, 1);
      else orders[index] = order;
    } else if (kind === 'new' && view.page === 1 && matchesOrderView(order, view)) {
      orders.unshift(order);
    }
  }
  return orders.slice(0, view.limit);
};
