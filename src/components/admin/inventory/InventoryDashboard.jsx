import React, { useMemo } from 'react';
import {
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  History,
  Soup,
  TrendingUp
} from 'lucide-react';

const InventoryDashboard = ({
  stats,
  ingredients = [],
  transactions = [],
  onViewIngredients,
  onViewHistory,
  onAddIngredient,
  onAddRecipe,
  onRestock
}) => {
  const criticalItems = useMemo(() => {
    return [...ingredients]
      .filter((i) => i.currentStock <= i.reorderLevel)
      .sort((a, b) => a.currentStock - b.currentStock)
      .slice(0, 6);
  }, [ingredients]);

  const totalValuation = useMemo(() => {
    return ingredients.reduce((sum, ing) => {
      const price = Number(ing.defaultPrice || ing.openingRate || 0);
      const stock = Math.max(0, Number(ing.currentStock || 0));
      return sum + price * stock;
    }, 0);
  }, [ingredients]);

  const totalCount = stats.total || 0;
  const healthyPct = totalCount ? Math.round((stats.healthy / totalCount) * 100) : 0;
  const lowPct = totalCount ? Math.round((stats.lowStock / totalCount) * 100) : 0;
  const outPct = totalCount ? Math.max(0, 100 - healthyPct - lowPct) : 0;

  return (
    <div className="animate-in flex flex-col gap-4">
      {/* KPI Cards */}
      <div className="inv-kpi-grid">
        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Total Ingredients</div>
              <div className="inv-kpi-value">{stats.total}</div>
            </div>
            <div className="stat-icon bg-blue-soft">
              <Package size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <TrendingUp size={13} className="text-orange-500" />
            <span>
              Est. value: <strong>Rs {Math.round(totalValuation).toLocaleString()}</strong>
            </span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Healthy Stock</div>
              <div className="inv-kpi-value text-emerald-600">{stats.healthy}</div>
            </div>
            <div className="stat-icon bg-emerald-soft">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span className="text-emerald-600 font-bold">{healthyPct}%</span>
            <span>of catalog above reorder level</span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Low Stock Alerts</div>
              <div className="inv-kpi-value text-amber-600">{stats.lowStock}</div>
            </div>
            <div className="stat-icon bg-amber-soft">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span className="text-amber-600 font-bold">{lowPct}%</span>
            <span>need restocking soon</span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Out of Stock</div>
              <div className="inv-kpi-value text-rose-600">{stats.outOfStock}</div>
            </div>
            <div className="stat-icon bg-red-soft">
              <XCircle size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span className="text-rose-600 font-bold">{outPct}%</span>
            <span>unavailable for orders</span>
          </div>
        </div>
      </div>

      {/* Stock Health Distribution + Quick Actions */}
      <div className="inv-health-strip">
        <div className="flex-1 min-w-[240px]">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-slate-700 uppercase tracking-wider">Stock Health Overview</span>
            <span className="text-slate-400">{totalCount} tracked items</span>
          </div>
          <div className="inv-health-bar">
            {healthyPct > 0 && (
              <div className="inv-health-seg healthy" style={{ width: `${healthyPct}%` }} title={`Healthy: ${stats.healthy}`} />
            )}
            {lowPct > 0 && (
              <div className="inv-health-seg low" style={{ width: `${lowPct}%` }} title={`Low: ${stats.lowStock}`} />
            )}
            {outPct > 0 && (
              <div className="inv-health-seg out" style={{ width: `${outPct}%` }} title={`Out: ${stats.outOfStock}`} />
            )}
          </div>
          <div className="flex items-center gap-4 mt-2 text-[11px] font-semibold text-slate-500 flex-wrap">
            <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Healthy ({stats.healthy})</span>
            <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Low ({stats.lowStock})</span>
            <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-rose-500 inline-block" /> Out ({stats.outOfStock})</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onAddIngredient && (
            <button type="button" className="inv-btn-primary" onClick={onAddIngredient}>
              <Plus size={14} /> Add Ingredient
            </button>
          )}
          {onAddRecipe && (
            <button type="button" className="inv-btn-secondary" onClick={onAddRecipe}>
              <Soup size={14} /> New Recipe
            </button>
          )}
        </div>
      </div>

      {/* Main Split Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <div className="table-glass overflow-x-auto h-full">
            <div className="inv-panel-head">
              <div>
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
                  Critical Attention Required
                </span>
              </div>
              <button
                type="button"
                className="text-xs font-bold text-orange-600 hover:underline bg-transparent border-0 cursor-pointer"
                onClick={onViewIngredients}
              >
                View All Ingredients →
              </button>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Current Stock</th>
                  <th>Threshold</th>
                  <th style={{ textAlign: 'right' }}>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {criticalItems.map((ing) => {
                  const isOut = ing.currentStock <= 0;
                  const ratio = ing.reorderLevel > 0 ? Math.min(100, Math.round((ing.currentStock / ing.reorderLevel) * 100)) : 0;
                  return (
                    <tr key={ing._id}>
                      <td>
                        <div className="font-bold text-slate-800">{ing.name}</div>
                        {ing.group && <div className="text-[11px] text-slate-400">{ing.group}</div>}
                      </td>
                      <td>
                        <div className={isOut ? 'text-rose-600 font-bold text-xs' : 'text-amber-600 font-bold text-xs'}>
                          {ing.currentStock} {ing.unit}
                        </div>
                        <div className="inv-mini-bar mt-1">
                          <div
                            className={`inv-mini-bar-fill ${isOut ? 'out' : 'low'}`}
                            style={{ width: `${Math.max(4, ratio)}%` }}
                          />
                        </div>
                      </td>
                      <td className="text-slate-500 text-xs">{ing.reorderLevel} {ing.unit}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors"
                          onClick={() => onRestock?.(ing)}
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {criticalItems.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-10 text-slate-400 text-sm">
                      All stock levels are healthy!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="table-glass h-full flex flex-col">
            <div className="inv-panel-head">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Recent Stock Activity</span>
              {onViewHistory && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:underline bg-transparent border-0 cursor-pointer"
                  onClick={onViewHistory}
                >
                  <History size={12} /> Full Log
                </button>
              )}
            </div>
            <div className="p-4 overflow-y-auto flex-1" style={{ maxHeight: '340px' }}>
              {transactions.slice(0, 8).map((t) => {
                const isIn = t.delta > 0;
                return (
                  <div
                    key={t._id}
                    className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100 last:border-0 last:mb-0 last:pb-0"
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isIn ? 'bg-emerald-soft' : 'bg-red-soft'}`}>
                      {isIn ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-slate-800 truncate">
                        {t.ingredient?.name || 'Unknown'}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {t.reason} • {new Date(t.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className={`font-extrabold text-xs shrink-0 px-2 py-0.5 rounded-md ${isIn ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {isIn ? '+' : ''}
                      {t.delta} {t.ingredient?.unit || ''}
                    </div>
                  </div>
                );
              })}
              {transactions.length === 0 && (
                <div className="text-center py-10 text-slate-400 text-sm">
                  No stock movements recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryDashboard;
