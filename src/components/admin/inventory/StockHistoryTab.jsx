import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpRight,
  ArrowDownRight,
  History,
  Download,
  Calendar,
  ShoppingBag,
  PackagePlus,
  SlidersHorizontal
} from 'lucide-react';

const REASON_META = {
  order: { label: 'Order', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: ShoppingBag },
  restock: { label: 'Restock', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: PackagePlus },
  adjustment: { label: 'Adjustment', cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: SlidersHorizontal }
};

const StockHistoryTab = ({
  filteredTransactions = [],
  ingredients = [],
  logType,
  setLogType,
  logDate,
  setLogDate
}) => {
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('all');

  const visibleRows = useMemo(() => {
    let rows = filteredTransactions;
    if (reasonFilter !== 'all') {
      rows = rows.filter((t) => t.reason === reasonFilter);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((t) => {
        const ingName = (t.ingredient?.name || '').toLowerCase();
        const note = (t.note || '').toLowerCase();
        const user = (t.createdBy?.name || '').toLowerCase();
        const refId = (t.referenceOrder?._id || '').toLowerCase();
        return (
          ingName.includes(q) ||
          note.includes(q) ||
          user.includes(q) ||
          refId.includes(q)
        );
      });
    }
    return rows;
  }, [filteredTransactions, reasonFilter, search]);

  const summary = useMemo(() => {
    let inCount = 0;
    let outCount = 0;
    let orderCount = 0;
    let totalRestockCost = 0;

    visibleRows.forEach((t) => {
      if (t.delta > 0) {
        inCount += 1;
        totalRestockCost += Number(t.totalCost || 0);
      } else if (t.delta < 0) {
        outCount += 1;
      }
      if (t.reason === 'order') orderCount += 1;
    });

    return {
      total: visibleRows.length,
      inCount,
      outCount,
      orderCount,
      totalRestockCost: Math.round(totalRestockCost * 100) / 100
    };
  }, [visibleRows]);

  const setToday = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    setLogDate(`${yyyy}-${mm}-${dd}`);
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Ingredient', 'Unit', 'Delta', 'Reason', 'Note', 'Total Cost', 'Recorded By'];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.join(','),
      ...visibleRows.map((t) =>
        [
          new Date(t.createdAt).toISOString(),
          t.ingredient?.name || 'Unknown',
          t.ingredient?.unit || '',
          t.delta,
          t.reason || '',
          t.note || '',
          t.totalCost ?? '',
          t.createdBy?.name || 'System'
        ]
          .map(escapeCsv)
          .join(',')
      )
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `stock-history-${logDate || 'all'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-in flex flex-col gap-4">
      {/* Summary KPI Strip */}
      <div className="inv-kpi-grid">
        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Filtered Movements</div>
              <div className="inv-kpi-value">{summary.total}</div>
            </div>
            <div className="stat-icon bg-blue-soft">
              <History size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span>{summary.orderCount} triggered by kitchen orders</span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Stock In (+)</div>
              <div className="inv-kpi-value text-emerald-600">{summary.inCount}</div>
            </div>
            <div className="stat-icon bg-emerald-soft">
              <ArrowUpRight size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span>
              {summary.totalRestockCost > 0
                ? `Logged cost: Rs ${summary.totalRestockCost.toLocaleString()}`
                : 'Restocks & positive adjustments'}
            </span>
          </div>
        </div>

        <div className="inv-kpi-card">
          <div className="inv-kpi-top">
            <div>
              <div className="inv-kpi-label">Stock Out (-)</div>
              <div className="inv-kpi-value text-rose-600">{summary.outCount}</div>
            </div>
            <div className="stat-icon bg-red-soft">
              <ArrowDownRight size={20} />
            </div>
          </div>
          <div className="inv-kpi-foot">
            <span>Order deductions & usage</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="search-filter-bar flex-wrap">
        <div className="search-input-wrapper" style={{ minWidth: '220px' }}>
          <i><Search size={16} /></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search ingredient, staff, note, or #ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inv-filter-pills">
            {[
              { key: 'all', label: 'All' },
              { key: 'in', label: 'Restock (+)' },
              { key: 'out', label: 'Used (-)' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={`inv-filter-pill ${logType === item.key ? 'active' : ''}`}
                onClick={() => setLogType(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <select
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white focus:outline-none focus:border-orange-500"
            value={reasonFilter}
            onChange={(e) => setReasonFilter(e.target.value)}
          >
            <option value="all">All Reasons</option>
            <option value="order">Order</option>
            <option value="restock">Restock</option>
            <option value="adjustment">Adjustment</option>
          </select>

          <div className="flex items-center gap-1.5">
            <input
              type="date"
              className="h-9 px-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
            />
            <button
              type="button"
              className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 inline-flex items-center gap-1"
              onClick={setToday}
              title="Filter today"
            >
              <Calendar size={13} /> Today
            </button>
            {logDate && (
              <button
                type="button"
                className="h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50"
                onClick={() => setLogDate('')}
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            className="inv-btn-secondary"
            onClick={handleExportCsv}
            disabled={visibleRows.length === 0}
            title="Export filtered history to CSV"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="table-glass overflow-x-auto">
        <div className="inv-panel-head">
          <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
            Stock Movement Audit Log ({visibleRows.length})
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Movement</th>
              <th>Reason & Context</th>
              <th>Cost</th>
              <th>Current Stock</th>
              <th>Recorded By</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((t) => {
              const isIn = t.delta > 0;
              const reasonInfo = REASON_META[t.reason] || {
                label: t.reason || 'Movement',
                cls: 'bg-slate-100 text-slate-700 border-slate-200',
                icon: History
              };
              const ReasonIcon = reasonInfo.icon;
              const currentStockVal = ingredients.find(
                (i) => i._id === (t.ingredient?._id || t.ingredient)
              )?.currentStock;
              const initials = (t.createdBy?.name || 'S')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <tr key={t._id}>
                  <td>
                    <div className="font-bold text-slate-800">{t.ingredient?.name || 'Unknown'}</div>
                    <div className="text-[11px] text-slate-400">Unit: {t.ingredient?.unit || '—'}</div>
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center gap-1 font-extrabold text-xs px-2.5 py-1 rounded-lg ${
                        isIn ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {isIn ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {isIn ? '+' : ''}
                      {t.delta} {t.ingredient?.unit || ''}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${reasonInfo.cls}`}
                      >
                        <ReasonIcon size={11} />
                        {reasonInfo.label}
                      </span>
                      {t.referenceOrder?._id && (
                        <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          #{t.referenceOrder._id.slice(-6).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {t.note && <div className="text-[11px] text-slate-500 mt-1">{t.note}</div>}
                  </td>
                  <td className="text-xs font-semibold text-slate-700">
                    {t.totalCost > 0 ? `Rs ${Number(t.totalCost).toLocaleString()}` : '—'}
                  </td>
                  <td className="text-xs font-bold text-slate-700">
                    {currentStockVal !== undefined ? `${currentStockVal} ${t.ingredient?.unit || ''}` : '—'}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-700 text-[10px] font-extrabold flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-700 truncate">
                          {t.createdBy?.name || 'System'}
                        </div>
                        {t.createdBy?.email && (
                          <div className="text-slate-400 text-[11px] truncate">{t.createdBy.email}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-500 text-xs whitespace-nowrap">
                    {new Date(t.createdAt).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </td>
                </tr>
              );
            })}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-12">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <History size={24} className="text-slate-300" />
                    <div className="text-sm font-semibold">No stock history records match your filters.</div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockHistoryTab;
