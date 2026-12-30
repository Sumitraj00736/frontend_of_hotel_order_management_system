import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart as PieChartIcon,
  LineChart,
  Line,
  Legend,
  CartesianGrid
} from 'recharts';
import {
  TrendingUp,
  PieChart,
  Users,
  Utensils,
  Wallet,
  Activity,
  Calendar,
  Plus,
  ShoppingCart,
  Receipt
} from 'lucide-react';

const CHART_COLORS = ['#f97316', '#10b981', '#8b5cf6', '#ef4444'];
const inputCls =
  'w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15';

const ChartPanel = ({ title, subtitle, Icon, children }) => (
  <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
        <Icon size={16} />
      </div>
      <div>
        <h6 className="text-sm font-extrabold text-slate-900 m-0">{title}</h6>
        {subtitle && <p className="text-[11px] text-slate-400 m-0">{subtitle}</p>}
      </div>
    </div>
    <div className="w-full h-60">{children}</div>
  </div>
);

const CompanyReportTab = ({
  analytics,
  salesSummary,
  topWaiter,
  topKitchen,
  frequentItems = [],
  financeSeries = [],
  purchases = [],
  expenses = [],
  financeFilters = {},
  onChangeFinanceFilters,
  onCreatePurchase,
  onCreateExpense
}) => {
  const [purchaseForm, setPurchaseForm] = useState({ title: '', amount: '', paymentMethod: 'cash', paidAt: '' });
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', paymentMethod: 'cash', paidAt: '' });

  return (
    <div className="flex flex-col gap-4">
      {/* Finance Filter Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Finance & Period Filters
          </div>
          <p className="text-[11px] text-slate-400 m-0 mt-0.5">
            Filters affect Sales, Purchase, Expenses, and Payment In/Out cards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 h-9">
            <Calendar size={13} className="text-slate-400 shrink-0" />
            <input
              type="date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={financeFilters?.dateFrom || ''}
              onChange={(e) => onChangeFinanceFilters?.({ ...financeFilters, dateFrom: e.target.value })}
            />
            <span className="text-slate-300 text-xs">→</span>
            <input
              type="date"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
              value={financeFilters?.dateTo || ''}
              onChange={(e) => onChangeFinanceFilters?.({ ...financeFilters, dateTo: e.target.value })}
            />
          </div>
          {(financeFilters?.dateFrom || financeFilters?.dateTo) && (
            <button
              type="button"
              className="px-3 h-9 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50"
              onClick={() => onChangeFinanceFilters?.({ dateFrom: '', dateTo: '' })}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Hero Total Sales Card */}
      <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-orange-500 via-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/20 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/85 mb-1">
            <Wallet size={15} /> Total Sales
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            NPR {Number(salesSummary?.totalSales || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-white/85 mt-1 font-semibold">
            Total Orders: {salesSummary?.totalOrders || 0}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold flex items-center gap-2">
            <Users size={14} />
            <span>Top Waiter: <strong>{topWaiter?.name || 'N/A'}</strong></span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-xs font-semibold flex items-center gap-2">
            <Utensils size={14} />
            <span>Top Kitchen: <strong>{topKitchen?.name || 'N/A'}</strong></span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPanel title="Company Sales Trend" subtitle="Last 6 months performance" Icon={TrendingUp}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics?.companyMonthly || []} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="sales" name="Sales" stroke={CHART_COLORS[0]} strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="orders" name="Orders" stroke={CHART_COLORS[1]} strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Frequent Menu Items" subtitle="Most ordered dishes" Icon={PieChart}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequentItems.map(([name, count]) => ({ name, count }))} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Bar dataKey="count" name="Orders" fill={CHART_COLORS[0]} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      {/* Purchase vs Expense Chart */}
      <ChartPanel title="Purchase vs Expense" subtitle="Daily outflow comparison" Icon={Activity}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={financeSeries} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="purchase" name="Purchase" fill={CHART_COLORS[2]} radius={[6, 6, 0, 0]} />
            <Bar dataKey="expense" name="Expense" fill={CHART_COLORS[3]} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      {/* Quick Entry + Recent Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Add Purchase */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <ShoppingCart size={15} />
            </div>
            <h6 className="text-sm font-extrabold text-slate-900 m-0">Quick Add Purchase</h6>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              className={inputCls}
              placeholder="Title"
              value={purchaseForm.title}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, title: e.target.value })}
            />
            <input
              className={inputCls}
              type="number"
              min="0"
              placeholder="Amount (NPR)"
              value={purchaseForm.amount}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, amount: e.target.value })}
            />
            <select
              className={inputCls}
              value={purchaseForm.paymentMethod}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, paymentMethod: e.target.value })}
            >
              <option value="cash">Cash</option>
              <option value="fonepay">Fonepay</option>
              <option value="card">Card</option>
              <option value="bank">Bank</option>
            </select>
            <input
              className={inputCls}
              type="date"
              value={purchaseForm.paidAt}
              onChange={(e) => setPurchaseForm({ ...purchaseForm, paidAt: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            onClick={() => {
              if (!purchaseForm.amount) return;
              onCreatePurchase?.({
                title: purchaseForm.title,
                amount: Number(purchaseForm.amount || 0),
                paymentMethod: purchaseForm.paymentMethod,
                paidAt: purchaseForm.paidAt || undefined
              });
              setPurchaseForm({ title: '', amount: '', paymentMethod: 'cash', paidAt: '' });
            }}
          >
            <Plus size={14} /> Save Purchase
          </button>
        </div>

        {/* Add Expense */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Receipt size={15} />
            </div>
            <h6 className="text-sm font-extrabold text-slate-900 m-0">Quick Add Expense</h6>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              className={inputCls}
              placeholder="Title"
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
            />
            <input
              className={inputCls}
              type="number"
              min="0"
              placeholder="Amount (NPR)"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
            />
            <select
              className={inputCls}
              value={expenseForm.paymentMethod}
              onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
            >
              <option value="cash">Cash</option>
              <option value="fonepay">Fonepay</option>
              <option value="card">Card</option>
              <option value="bank">Bank</option>
            </select>
            <input
              className={inputCls}
              type="date"
              value={expenseForm.paidAt}
              onChange={(e) => setExpenseForm({ ...expenseForm, paidAt: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="h-9 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            onClick={() => {
              if (!expenseForm.amount || !expenseForm.title) return;
              onCreateExpense?.({
                title: expenseForm.title,
                amount: Number(expenseForm.amount || 0),
                paymentMethod: expenseForm.paymentMethod,
                paidAt: expenseForm.paidAt || undefined
              });
              setExpenseForm({ title: '', amount: '', paymentMethod: 'cash', paidAt: '' });
            }}
          >
            <Plus size={14} /> Save Expense
          </button>
        </div>

        {/* Recent Purchases */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">Recent Purchases</h6>
            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-500">Latest 5</span>
          </div>
          <div className="divide-y divide-slate-100">
            {purchases.slice(0, 5).map((p) => (
              <div key={p._id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 truncate">{p.title || 'Purchase'}</span>
                <span className="font-extrabold text-slate-900 shrink-0">NPR {Number(p.amount || 0).toFixed(2)}</span>
              </div>
            ))}
            {purchases.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">No purchases yet.</div>
            )}
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">Recent Expenses</h6>
            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-500">Latest 5</span>
          </div>
          <div className="divide-y divide-slate-100">
            {expenses.slice(0, 5).map((e) => (
              <div key={e._id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 truncate">{e.title || 'Expense'}</span>
                <span className="font-extrabold text-rose-600 shrink-0">NPR {Number(e.amount || 0).toFixed(2)}</span>
              </div>
            ))}
            {expenses.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">No expenses yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyReportTab;
