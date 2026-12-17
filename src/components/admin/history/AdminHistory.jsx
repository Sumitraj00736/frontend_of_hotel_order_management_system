import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  ChefHat,
  Calendar,
  Wallet,
  History,
  TrendingUp,
  DollarSign,
  ShoppingCart,
  ReceiptText,
  Armchair,
  Search,
  LayoutGrid,
  List,
  X,
  Download
} from 'lucide-react';

const PAYMENT_META = {
  cash: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Cash' },
  card: { cls: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Card' },
  fonepay: { cls: 'bg-violet-50 text-violet-700 border-violet-200', label: 'Fonepay' },
  esewa: { cls: 'bg-amber-50 text-amber-700 border-amber-200', label: 'eSewa' },
  bank: { cls: 'bg-cyan-50 text-cyan-700 border-cyan-200', label: 'Bank' },
  split: { cls: 'bg-orange-50 text-orange-700 border-orange-200', label: 'Split' }
};

const getHistoryPaymentMethod = (item) => {
  if (item.paymentMethod) return item.paymentMethod;
  if (Array.isArray(item.paymentMethods) && item.paymentMethods.length === 1) return item.paymentMethods[0];
  if (Array.isArray(item.paymentMethods) && item.paymentMethods.length > 1) return 'split';
  return 'N/A';
};

const getHistoryTotal = (item) => Number(item.grandTotal ?? item.totalAmount ?? item.finalAmount ?? 0);
const getHistoryDate = (item) => item.closedAt || item.paidAt || item.createdAt;
const getWaiterName = (item) => item.waiterName || item.waiter?.name || 'N/A';

const PaymentBadge = ({ method }) => {
  const cfg = PAYMENT_META[String(method || '').toLowerCase()] || {
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
    label: method || 'N/A'
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${cfg.cls}`}>
      <Wallet size={11} />
      <span>{cfg.label}</span>
    </span>
  );
};

const HistoryCard = ({ item, variants }) => {
  const total = getHistoryTotal(item);
  const dateStr = getHistoryDate(item);
  return (
    <motion.div
      variants={variants}
      layout
      className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col gap-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Armchair size={16} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-slate-900 truncate">
              {item.tableNumber ? `Table ${item.tableNumber}` : item.customerName || 'Sales Invoice'}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              #{item.invoiceNo || item._id?.slice(-6)}
            </div>
          </div>
        </div>
        <PaymentBadge method={getHistoryPaymentMethod(item)} />
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <User size={11} className="text-slate-400" />
          {getWaiterName(item)}
        </span>
        <span className="inline-flex items-center gap-1">
          <ChefHat size={11} className="text-slate-400" />
          {item.kitchen?.name || 'Kitchen'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar size={11} className="text-slate-400" />
          {dateStr ? new Date(dateStr).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
        </span>
      </div>

      {/* Receipt Items */}
      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex flex-col gap-1.5 flex-1">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-0.5">
          Order Items ({item.items?.length || 0})
        </div>
        {(item.items || []).slice(0, 4).map((menu, index) => (
          <div key={index} className="flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-700 font-medium truncate">
              {menu.name} <span className="text-slate-400">×{menu.quantity}</span>
            </span>
            <span className="font-bold text-slate-800 shrink-0">
              NPR {((menu.priceAtOrderTime || menu.price || 0) * menu.quantity).toFixed(0)}
            </span>
          </div>
        ))}
        {item.items?.length > 4 && (
          <div className="text-[11px] font-semibold text-orange-600 pt-0.5">
            +{item.items.length - 4} more items
          </div>
        )}
      </div>

      {/* Footer Total */}
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total</span>
        <span className="text-base font-extrabold text-orange-600">NPR {total.toFixed(2)}</span>
      </div>
    </motion.div>
  );
};

const AdminHistory = ({ history = [] }) => {
  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');
  const [payFilter, setPayFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return history.filter((item) => {
      const matchSearch =
        !search ||
        String(item.tableNumber || '').includes(search) ||
        (item.invoiceNo || '').toLowerCase().includes(search.toLowerCase()) ||
        getWaiterName(item).toLowerCase().includes(search.toLowerCase()) ||
        (item.customerName || '').toLowerCase().includes(search.toLowerCase());
      const paymentMethod = String(getHistoryPaymentMethod(item)).toLowerCase();
      const matchPay = payFilter === 'all' || paymentMethod === payFilter;
      let matchDate = true;
      if (dateFilter) {
        const d = new Date(getHistoryDate(item));
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        matchDate = iso === dateFilter;
      }
      return matchSearch && matchPay && matchDate;
    });
  }, [history, search, payFilter, dateFilter]);

  const stats = useMemo(() => {
    const total = filtered.reduce((sum, item) => sum + getHistoryTotal(item), 0);
    const count = filtered.length;
    return {
      total: total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      count,
      avg: count > 0 ? (total / count).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'
    };
  }, [filtered]);

  const exportCsv = () => {
    const headers = ['Invoice', 'Table/Customer', 'Waiter', 'Payment', 'Total', 'Date'];
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((item) =>
      [
        item.invoiceNo || item._id?.slice(-6),
        item.tableNumber ? `Table ${item.tableNumber}` : item.customerName || 'Invoice',
        getWaiterName(item),
        getHistoryPaymentMethod(item),
        getHistoryTotal(item).toFixed(2),
        new Date(getHistoryDate(item)).toISOString()
      ]
        .map(escape)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `order-history-${dateFilter || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.03 } }
  };

  const itemVariants = {
    hidden: { y: 12, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.2 } },
    exit: { y: -8, opacity: 0, transition: { duration: 0.15 } }
  };

  if (history.length === 0) {
    return (
      <div className="w-full max-w-5xl mx-auto p-10 bg-white border border-slate-200/80 rounded-2xl shadow-sm text-center flex flex-col items-center gap-3 mt-4">
        <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
          <ReceiptText size={32} />
        </div>
        <h5 className="text-base font-extrabold text-slate-900 m-0">No Order History Yet</h5>
        <p className="text-xs text-slate-500 m-0 max-w-sm">
          Paid orders and checked-out invoices will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-4 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <History size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Order History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Completed & paid orders ({filtered.length} of {history.length} shown)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-45 self-end sm:self-center"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { title: 'Paid Orders', value: stats.count, Icon: ShoppingCart, cls: 'bg-blue-50 text-blue-600' },
          { title: 'Total Revenue', value: `NPR ${stats.total}`, Icon: DollarSign, cls: 'bg-emerald-50 text-emerald-600' },
          { title: 'Avg. Order Value', value: `NPR ${stats.avg}`, Icon: TrendingUp, cls: 'bg-violet-50 text-violet-600' }
        ].map((k, idx) => (
          <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.title}</div>
              <div className="text-lg font-extrabold text-slate-900 truncate mt-0.5">{k.value}</div>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.cls}`}>
              <k.Icon size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full h-9 pl-8 pr-8 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500"
            placeholder="Search table, invoice, customer, waiter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value)}
          >
            <option value="all">All Payments</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="fonepay">Fonepay</option>
            <option value="esewa">eSewa</option>
            <option value="split">Split</option>
          </select>

          <input
            type="date"
            className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="px-2.5 h-9 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          )}

          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
            <button
              type="button"
              onClick={() => setView('grid')}
              title="Grid View"
              className={`w-8 h-7 rounded-lg flex items-center justify-center transition-all ${
                view === 'grid' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              title="List View"
              className={`w-8 h-7 rounded-lg flex items-center justify-center transition-all ${
                view === 'list' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center text-xs text-slate-400">
          No orders match your current filters.
        </div>
      ) : view === 'grid' ? (
        <AnimatePresence mode="wait">
          <motion.div
            key="grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filtered.map((item) => (
              <HistoryCard key={item._id} item={item} variants={itemVariants} />
            ))}
          </motion.div>
        </AnimatePresence>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left">Invoice</th>
                  <th className="px-4 py-3 text-left">Table / Customer</th>
                  <th className="px-4 py-3 text-left">Waiter</th>
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-left">Payment</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-orange-600">
                      #{item.invoiceNo || item._id?.slice(-6)}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {item.tableNumber ? `Table ${item.tableNumber}` : item.customerName || 'Sales Invoice'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{getWaiterName(item)}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.items?.length || 0} items</td>
                    <td className="px-4 py-3">
                      <PaymentBadge method={getHistoryPaymentMethod(item)} />
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-slate-900">
                      NPR {getHistoryTotal(item).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(getHistoryDate(item)).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHistory;
