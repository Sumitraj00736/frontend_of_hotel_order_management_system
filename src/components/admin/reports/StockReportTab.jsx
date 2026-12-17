import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BarChart3, AlertTriangle, Package, History } from 'lucide-react';

const StockReportTab = ({ stockData = {} }) => {
  const topConsumers = stockData.topConsumers || [];
  const lowStock = stockData.lowStock || [];
  const byIngredient = stockData.byIngredient || [];
  const restocks = stockData.restocks || [];

  return (
    <div className="flex flex-col gap-4">
      {/* Top Row: Top Consumers Chart + Low Stock Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <BarChart3 size={16} />
            </div>
            <div>
              <h6 className="text-sm font-extrabold text-slate-900 m-0">Top Consumed Ingredients</h6>
              <p className="text-[11px] text-slate-400 m-0">Highest usage ingredients across orders</p>
            </div>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topConsumers.map((i) => ({ name: i.name || 'Ingredient', qty: i.totalConsumed }))}
                margin={{ top: 5, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 14px rgba(0,0,0,0.1)', fontSize: 12 }} />
                <Bar dataKey="qty" name="Qty Consumed" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-rose-500" />
              <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">
                Low Stock Warnings
              </h6>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-extrabold">
              {lowStock.length} items
            </span>
          </div>
          <div className="p-3 max-h-64 overflow-y-auto divide-y divide-slate-100">
            {lowStock.map((i) => (
              <div key={i._id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="font-bold text-slate-800 truncate">{i.name}</span>
                  <span className="text-slate-400 ml-1">({i.unit})</span>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 font-bold shrink-0">
                  {i.currentStock} / {i.reorderLevel}
                </span>
              </div>
            ))}
            {lowStock.length === 0 && (
              <div className="py-10 text-center text-xs text-slate-400">Stock levels are healthy!</div>
            )}
          </div>
        </div>
      </div>

      {/* Usage vs Restock Ledger */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center gap-2">
          <Package size={15} className="text-orange-500" />
          <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">
            Usage vs Restock Detailed Ledger
          </h6>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {byIngredient.map((i) => (
            <div key={i.ingredientId} className="p-3.5 flex items-center justify-between gap-2 text-xs">
              <div className="font-bold text-slate-800">{i.name}</div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-rose-600 font-bold">-{i.totalConsumed || 0}</span>
                <span className="text-emerald-600 font-bold">+{i.totalRestocked || 0}</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 font-extrabold text-slate-800">
                  {i.currentStock ?? '—'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto max-h-80">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-left">Material Name</th>
                <th className="px-4 py-3 text-right">Consumed</th>
                <th className="px-4 py-3 text-right">Restocked</th>
                <th className="px-4 py-3 text-right">Current Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byIngredient.map((i) => (
                <tr key={i.ingredientId} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-800">{i.name}</td>
                  <td className="px-4 py-3 text-right font-bold text-rose-600">{i.totalConsumed || 0}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-600">+{i.totalRestocked || 0}</td>
                  <td className="px-4 py-3 text-right font-extrabold text-slate-900">{i.currentStock ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock Activity History */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={15} className="text-orange-500" />
            <h6 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 m-0">
              Restock Activity History
            </h6>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-500">
            Last 100 Entries
          </span>
        </div>
        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {restocks.map((r) => (
            <div key={r._id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-slate-800 truncate">{r.ingredient?.name || 'Ingredient'}</div>
                <div className="text-[11px] text-slate-400">
                  {new Date(r.createdAt).toLocaleString()} · logged by {r.createdBy?.name || 'System'}
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold shrink-0">
                +{r.delta}
              </span>
            </div>
          ))}
          {restocks.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400">No logged restocks yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StockReportTab;
