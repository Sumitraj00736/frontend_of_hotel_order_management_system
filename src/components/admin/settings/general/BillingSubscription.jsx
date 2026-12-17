import React from 'react';
import { CreditCard, Sparkles, Calendar, Users, Utensils, Layers, LayoutGrid, UserCheck, Package } from 'lucide-react';

const BillingSubscription = ({ data }) => {
  const plan = data?.plan || {};
  const usage = data?.usage || {};
  const history = data?.history || [];

  const tiles = [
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
            Billing & Subscription
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
            Monitor your active plan limits, resource usage, and subscription history.
          </p>
        </div>
      </div>

      {/* Active Plan Banner */}
      <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-orange-500/20 border border-orange-400/40 text-orange-300 text-[11px] font-bold">
            <Sparkles size={11} /> merorestro {plan.name || 'Free'}
          </span>
          <h2 className="text-2xl font-extrabold m-0 tracking-tight">
            {plan.name || 'Free Plan'}
          </h2>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Calendar size={13} />
            <span>
              Active Since {plan.activeSince ? new Date(plan.activeSince).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-1.5 px-5 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-md shadow-orange-500/25 transition-all self-start sm:self-center"
        >
          <Sparkles size={14} /> Upgrade Plan
        </button>
      </div>

      {/* Usage Details */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
          <h2 className="text-sm font-extrabold text-slate-900 m-0">Usage Details</h2>
          <p className="text-xs text-slate-500 m-0">Current consumption against your branch limits</p>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiles.map((tile) => {
            const item = usage[tile.key] || { used: 0, limit: 0 };
            const pct = item.limit ? Math.min(100, Math.round((item.used / item.limit) * 100)) : 0;
            const Icon = tile.Icon;
            return (
              <div
                key={tile.key}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tile.bg}`}>
                      <Icon size={15} />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{tile.label}</span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-900">
                    {item.used} <span className="text-slate-400 font-semibold">/ {item.limit}</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, background: tile.color }}
                  />
                </div>
                <div className="text-[11px] font-semibold text-slate-400 text-right">{pct}% used</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Previous Subscription Details */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60">
          <h2 className="text-sm font-extrabold text-slate-900 m-0">Previous Subscription Details</h2>
          <p className="text-xs text-slate-500 m-0">Historical plan purchases and renewals</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left w-10">SN</th>
                <th className="px-4 py-3 text-left">Plan</th>
                <th className="px-4 py-3 text-left">Purchase Date</th>
                <th className="px-4 py-3 text-left">Expiry Date</th>
                <th className="px-4 py-3 text-left">Documents</th>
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
                    <td className="px-4 py-3 font-bold text-slate-800">{row.planName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {row.purchaseDate ? new Date(row.purchaseDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {row.expiryDate ? new Date(row.expiryDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{row.documents || '—'}</td>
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
