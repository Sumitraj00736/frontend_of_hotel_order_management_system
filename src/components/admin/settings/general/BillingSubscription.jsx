import React from 'react';
import { CreditCard, Sparkles, Calendar, Users, Utensils, Layers, LayoutGrid, UserCheck, Package, GitBranch, AlertTriangle, Clock } from 'lucide-react';

const formatLimit = (val) => (Number(val) === -1 ? 'Unlimited' : Number(val ?? 0).toLocaleString());

const BillingSubscription = ({ data }) => {
  const plan = data?.plan || {};
  const usage = data?.usage || {};
  const history = data?.history || [];
  const exceededEntries = Object.values(plan.exceededLimits || {});
  const notification = plan.trialNotification;

  const tiles = [
    { key: 'branches', label: 'Branches', color: '#0f172a', bg: 'bg-slate-100 text-slate-700', Icon: GitBranch },
    { key: 'members', label: 'Members', color: '#f97316', bg: 'bg-orange-50 text-orange-600', Icon: Users },
    { key: 'tables', label: 'Tables', color: '#8b5cf6', bg: 'bg-violet-50 text-violet-600', Icon: LayoutGrid },
    { key: 'customers', label: 'Customers', color: '#fc8019', bg: 'bg-amber-50 text-amber-600', Icon: UserCheck },
    { key: 'dishes', label: 'Dishes', color: '#2563eb', bg: 'bg-blue-50 text-blue-600', Icon: Utensils },
    { key: 'addOns', label: 'Add-ons', color: '#f59e0b', bg: 'bg-yellow-50 text-yellow-600', Icon: Package },
    { key: 'spaces', label: 'Spaces', color: '#0ea5e9', bg: 'bg-sky-50 text-sky-600', Icon: Layers }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
          <CreditCard size={20} />
        </div>
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
            Billing &amp; Subscription
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
            Organization-wide subscription status, shared multi-branch limits, and billing history.
          </p>
        </div>
      </div>

      {/* Trial / Expiry Alert */}
      {notification && (
        <div
          className={`rounded-2xl p-4 border flex items-start gap-3 text-xs font-semibold ${
            notification.level === 'critical'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : notification.level === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}
        >
          <Clock size={18} className="shrink-0 mt-0.5" />
          <div>
            <div className="font-extrabold">{notification.title}</div>
            <div className="mt-0.5">{notification.message}</div>
          </div>
        </div>
      )}

      {/* Exceeded Limits Warning */}
      {exceededEntries.length > 0 && (
        <div className="rounded-2xl p-4 border border-amber-300 bg-amber-50 text-amber-900 flex items-start gap-3 text-xs">
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
          <div>
            <div className="font-extrabold">Plan Limit Exceeded</div>
            <p className="m-0 mt-1">
              Existing records remain intact, but new additions are blocked for:{' '}
              {exceededEntries.map((e) => `${e.label} (${e.current}/${e.limit})`).join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Active Plan Banner */}
      <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 text-[11px] font-bold">
              <Sparkles size={11} /> merorestro {plan.name || '15-Day Free Trial'}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
              plan.status === 'expired' || plan.status === 'suspended'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                : plan.status === 'trial'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
            }`}>
              {plan.status || 'trial'}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold m-0 tracking-tight">
            {plan.name || '15-Day Free Trial'}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} />
              Started {plan.startDate || plan.activeSince ? new Date(plan.startDate || plan.activeSince).toLocaleDateString() : '—'}
            </span>
            {plan.expiryDate && (
              <span>
                Expires {new Date(plan.expiryDate).toLocaleDateString()}
              </span>
            )}
            {plan.remainingDays != null && (
              <span className="font-bold text-amber-300">
                {plan.remainingDays} day{plan.remainingDays === 1 ? '' : 's'} remaining
              </span>
            )}
          </div>
        </div>

        <div className="text-xs text-slate-300 sm:text-right">
          <div className="font-bold text-white">Need an upgrade or renewal?</div>
          <div className="mt-0.5">Contact Mero Restro Central Control Administrator</div>
        </div>
      </div>

      {/* Usage Details */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
          <h2 className="text-sm font-extrabold text-slate-900 m-0">Shared Organization Usage</h2>
          <p className="text-xs text-slate-500 m-0">Combined consumption across all branches under your organization</p>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiles.map((tile) => {
            const item = usage[tile.key] || { used: 0, limit: 0 };
            const isUnlimited = Number(item.limit) === -1;
            const pct = isUnlimited ? 0 : item.limit > 0 ? Math.min(100, Math.round((item.used / item.limit) * 100)) : item.used > 0 ? 100 : 0;
            const isExceeded = !isUnlimited && item.used > item.limit;
            const isNear = !isUnlimited && pct >= 80 && !isExceeded;
            const Icon = tile.Icon;
            return (
              <div
                key={tile.key}
                className={`p-4 rounded-xl border flex flex-col gap-3 ${
                  isExceeded ? 'border-rose-300 bg-rose-50/50' : isNear ? 'border-amber-200 bg-amber-50/40' : 'border-slate-200/80 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tile.bg}`}>
                      <Icon size={15} />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{tile.label}</span>
                  </div>
                  <span className={`text-xs font-extrabold ${isExceeded ? 'text-rose-600' : 'text-slate-900'}`}>
                    {item.used} <span className="text-slate-400 font-semibold">/ {formatLimit(item.limit)}</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: isUnlimited ? '100%' : `${pct}%`,
                      background: isUnlimited ? '#10b981' : isExceeded || pct >= 100 ? '#e11d48' : isNear ? '#f59e0b' : tile.color,
                      opacity: isUnlimited ? 0.35 : 1
                    }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-slate-400">
                  <span>{isExceeded ? 'Limit exceeded' : isUnlimited ? 'Unlimited' : `${Math.max(0, item.limit - item.used)} left`}</span>
                  <span>{isUnlimited ? '∞' : `${pct}% used`}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Previous Subscription Details */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
          <h2 className="text-sm font-extrabold text-slate-900 m-0">Subscription History</h2>
          <p className="text-xs text-slate-500 m-0">Trial activations, plan upgrades, renewals, and quota changes</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left w-10">SN</th>
                <th className="px-4 py-3 text-left">Action</th>
                <th className="px-4 py-3 text-left">Plan</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Expiry Date</th>
                <th className="px-4 py-3 text-left">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-xs font-semibold text-slate-400">
                    No subscription history found
                  </td>
                </tr>
              ) : (
                history.map((row, idx) => (
                  <tr key={row._id || idx} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-slate-400 font-semibold">{idx + 1}</td>
                    <td className="px-4 py-3 text-xs font-bold text-slate-600 uppercase">
                      {String(row.actionType || 'plan_changed').replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {row.previousPlanName && row.previousPlanName !== row.planName
                        ? `${row.previousPlanName} → ${row.planName}`
                        : row.planName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {row.purchaseDate ? new Date(row.purchaseDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {row.expiryDate ? new Date(row.expiryDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{row.remarks || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BillingSubscription;
