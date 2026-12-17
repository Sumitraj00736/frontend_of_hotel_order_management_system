import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  CartesianGrid
} from 'recharts';
import { PieChart as PieIcon, Users, Utensils, TrendingUp, Trophy } from 'lucide-react';
import AdminPromotionTimeline from '../promotions/AdminPromotionTimeline.jsx';

const CHART_COLORS = ['#f97316', '#10b981', '#8b5cf6', '#0ea5e9', '#f59e0b'];
const TREND_OPTIONS = [
  { value: 'week', label: 'Last 1 Week' },
  { value: 'month1', label: 'Last 1 Month' },
  { value: 'month3', label: 'Last 3 Months' },
  { value: 'month6', label: 'Last 6 Months' }
];

const PerformanceCard = ({ title, data = [] }) => (
  <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
      <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">{title}</h6>
      <Trophy size={14} className="text-orange-500" />
    </div>
    <div className="p-3 flex-1">
      {data.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">No data yet.</div>
      ) : (
        <div className="flex flex-col gap-2">
          {data.map((row, idx) => (
            <div
              key={row._id || row.name || idx}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-50/70 border border-slate-100 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="font-bold text-slate-800 truncate">{row.name || 'Unknown'}</span>
              </div>
              <div className="text-right shrink-0">
                <div className="font-extrabold text-slate-900">NPR {Number(row.sales || 0).toFixed(0)}</div>
                <div className="text-[10px] text-slate-400">{row.orders || 0} orders</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

const PerformanceReportTab = ({
  roleType = 'waiter', // 'waiter' | 'kitchen'
  performance = {},
  pieData = [],
  barData = [],
  lineData = [],
  options = [],
  selectedId,
  onSelectId,
  trendRange,
  onChangeTrendRange,
  promotionUser,
  promotionList
}) => {
  const isWaiter = roleType === 'waiter';
  const label = isWaiter ? 'Waiter' : 'Kitchen';
  const RankIcon = isWaiter ? Users : Utensils;

  return (
    <div className="flex flex-col gap-4">
      {/* 1/3/6 Month Leaderboards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PerformanceCard title="Last 1 Month" data={performance?.last1Month || []} />
        <PerformanceCard title="Last 3 Months" data={performance?.last3Months || []} />
        <PerformanceCard title="Last 6 Months" data={performance?.last6Months || []} />
      </div>

      {/* Pie & Ranking Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <PieIcon size={16} />
            </div>
            <div>
              <h6 className="text-sm font-extrabold text-slate-900 m-0">{label} Sales Share</h6>
              <p className="text-[11px] text-slate-400 m-0">Revenue distribution by {label.toLowerCase()}</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius="78%" cx="50%" cy="50%" label>
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <RankIcon size={16} />
            </div>
            <div>
              <h6 className="text-sm font-extrabold text-slate-900 m-0">{label} Ranking</h6>
              <p className="text-[11px] text-slate-400 m-0">Sales, orders, and tables served</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="sales" name="Sales" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="orders" name="Orders" fill={CHART_COLORS[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="tables" name="Tables" fill={CHART_COLORS[2]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Individual Trend */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
            <div>
              <h6 className="text-sm font-extrabold text-slate-900 m-0">Individual {label} Trend</h6>
              <p className="text-[11px] text-slate-400 m-0">Select a {label.toLowerCase()} to inspect performance over time</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
              value={selectedId}
              onChange={(e) => onSelectId?.(e.target.value)}
            >
              <option value="">Select {label.toLowerCase()}</option>
              {options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
            <select
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
              value={trendRange}
              onChange={(e) => onChangeTrendRange?.(e.target.value)}
            >
              {TREND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey={trendRange === 'week' ? 'day' : 'month'}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="sales" name="Sales" stroke={CHART_COLORS[0]} strokeWidth={2.5} />
              <Line type="monotone" dataKey="orders" name="Orders" stroke={CHART_COLORS[1]} strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {isWaiter && promotionUser && promotionUser._id === selectedId && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm">
          <AdminPromotionTimeline user={promotionUser} promotions={promotionList} onAdd={() => {}} />
        </div>
      )}
    </div>
  );
};

export default PerformanceReportTab;
