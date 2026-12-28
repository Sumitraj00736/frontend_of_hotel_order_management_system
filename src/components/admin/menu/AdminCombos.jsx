import React, { useEffect, useState, useMemo } from 'react';
import { Package, RefreshCw, Search } from 'lucide-react';

const FILTERS = ['All', 'Active', 'Hidden'];
const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';
const surface = 'rounded-2xl border border-slate-200 bg-white';

const AdminCombos = ({ combos = [], onRefresh, onQueryChange }) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  useEffect(() => {
    onQueryChange?.({ search, status: status === 'Hidden' ? 'inactive' : status.toLowerCase() });
  }, [search, status, onQueryChange]);

  const counts = useMemo(() => {
    const activeCount = combos.filter((c) => c.active).length;
    return { All: combos.length, Active: activeCount, Hidden: combos.length - activeCount };
  }, [combos]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return combos.filter(
      (c) =>
        (c.name || '').toLowerCase().includes(term) &&
        (status === 'All' || (status === 'Active') === Boolean(c.active))
    );
  }, [combos, search, status]);

  const reset = () => {
    setSearch('');
    setStatus('All');
  };

  return (
    <div className="p-4 sm:p-5">
      <header className="mb-6 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-500 text-white">
            <Package size={21} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Combos</h2>
            <p className="text-sm text-slate-500">Manage your promotional bundles</p>
          </div>
        </div>

        <div className={`${surface} flex flex-wrap items-center gap-2.5 p-2.5`}>
          <label className="flex h-10 min-w-56 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 text-slate-400 focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/10 sm:max-w-sm">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name"
              aria-label="Search combos by name"
              className="w-full border-0 bg-transparent text-sm text-slate-900 outline-none"
            />
          </label>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 sm:ml-auto">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatus(f)}
                aria-pressed={status === f}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${focus} ${status === f ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {f} <span className="ml-1 text-xs tabular-nums opacity-70">{counts[f]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className={`inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 ${focus}`}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className={`${surface} px-6 py-14 text-center`}>
          <div className="mb-3 inline-grid size-12 place-items-center rounded-2xl bg-orange-500/10 text-orange-500">
            <Package size={24} />
          </div>
          <h4 className="font-bold text-slate-900">
            {combos.length ? 'No matching combos' : 'No combos yet'}
          </h4>
          {combos.length > 0 && (
            <button type="button" onClick={reset} className={`mt-2 rounded text-sm font-semibold text-orange-600 hover:underline ${focus}`}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className={`${surface} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Combo</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 text-right font-semibold">Price</th>
                  <th className="px-5 py-3 text-center font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => {
                  const discounted = c.priceOffer > 0 && Number(c.priceOffer) < Number(c.priceActual);
                  return (
                    <tr key={c._id || idx} className="border-t border-slate-100 transition-colors hover:bg-orange-50/40">
                      <td className="px-5 py-4 tabular-nums text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-4">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.subMenu?.name || 'Standard Menu'}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {c.category?.name || 'General'}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right tabular-nums">
                        <div className="font-bold text-slate-900">Rs {c.priceOffer || c.priceActual}</div>
                        {discounted && <div className="text-xs text-slate-400 line-through">Rs {c.priceActual}</div>}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                          <span className={`size-1.5 rounded-full ${c.active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                          {c.active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            Showing {filtered.length} of {combos.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCombos;
