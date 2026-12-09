import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import OrderCard from './OrderCard.jsx';
import KotTicketCard from './KotTicketCard.jsx';

const OrdersGrid = ({ orders, onOpen, filter, onStatusChange, onPrint }) => {
  if (!orders || orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-3 border border-orange-100">
          <UtensilsCrossed size={24} />
        </div>
        <h4 className="text-sm font-extrabold text-slate-800 tracking-tight m-0">No orders found here</h4>
        <p className="text-xs font-medium text-slate-400 mt-1 max-w-xs mb-0">
          Active, kitchen, and historical orders matching your filters will appear in this space.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {orders.map((order) => {
        if (filter === 'kot') {
          return (
            <KotTicketCard
              key={order._id}
              order={order}
              onStatusChange={onStatusChange}
              onPrint={onPrint}
            />
          );
        }
        return (
          <OrderCard
            key={order._id}
            order={order}
            onOpen={onOpen}
            onPrint={onPrint}
          />
        );
      })}
    </div>
  );
};

export default OrdersGrid;
