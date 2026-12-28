import React, { useMemo, useState } from 'react';
import {
  LayoutGrid, LayoutList, MoreHorizontal, ListOrdered, Pencil, Trash2,
  RefreshCw, FolderKanban, Plus, Layers, TrendingUp, UtensilsCrossed, Calculator
} from 'lucide-react';
import SearchInput from '../../ui/SearchInput.jsx';

const SORTS = { default: 'Arrange', az: 'A–Z', most: 'Most dishes' };
const SORT_KEYS = Object.keys(SORTS);

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';
const surface = 'rounded-2xl border border-slate-200 bg-white';
const control = `inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors ${focus}`;
const idle = 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50';
const active = 'border-orange-500 bg-orange-50 text-orange-600';
const heading = 'text-slate-900';
const muted = 'text-slate-500';

const initials = (name) => String(name || '?').slice(0, 2).toUpperCase();
const dishes = (n) => `${n} ${n === 1 ? 'dish' : 'dishes'}`;

const AdminCategoryList = ({
  stats, categories, menus, search, onSearch, view, onViewChange,
  onAdd, onEdit, onDelete, onRefresh, sortMode, onSortChange, dishTotal
}) => {
  const [openMenuId, setOpenMenuId] = useState(null);

  const rows = useMemo(() => {
    const counts = menus.reduce((acc, m) => {
      const id = m.category?._id || m.category;
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {});
    const mapped = categories.map((c) => ({ ...c, count: c.dishCount ?? counts[c._id] ?? 0 }));
    if (sortMode === 'az') mapped.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    if (sortMode === 'most') mapped.sort((a, b) => b.count - a.count);
    return mapped;
  }, [categories, menus, sortMode]);

  const cycleSort = () =>
    onSortChange((p) => SORT_KEYS[(SORT_KEYS.indexOf(p) + 1) % SORT_KEYS.length]);

  const actions = (cat) => (
    <ActionMenu
      cat={cat}
      open={openMenuId === cat._id}
      toggle={() => setOpenMenuId(openMenuId === cat._id ? null : cat._id)}
      close={() => setOpenMenuId(null)}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );

  return (
    <div className="p-4 sm:p-5">
      <header className="mb-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-500 text-white">
              <FolderKanban size={21} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className={`text-xl font-extrabold ${heading}`}>Categories</h2>
                <span className="rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs font-bold text-orange-600">
                  {stats.total} total
                </span>
              </div>
              <p className={`mt-0.5 text-sm ${muted}`}>Organize your menu and group dishes</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SearchInput
              value={search}
              onChange={(e) => onSearch(e.target ? e.target.value : e)}
              placeholder="Search categories..."
            />
            <button
              type="button"
              onClick={cycleSort}
              title={`Sort: ${SORTS[sortMode]}`}
              className={`${control} ${sortMode !== 'default' ? active : idle} cursor-pointer`}
            >
              <ListOrdered size={16} />
              <span className="hidden sm:inline">{SORTS[sortMode]}</span>
            </button>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => onViewChange('list')}
                aria-label="List view"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  view === 'list' ? 'bg-orange-50 text-orange-600' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <LayoutList size={16} />
              </button>
              <button
                type="button"
                onClick={() => onViewChange('grid')}
                aria-label="Grid view"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  view === 'grid' ? 'bg-orange-50 text-orange-600' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                <LayoutGrid size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh categories"
              title="Refresh"
              className={`${control} ${idle} w-10 px-0 cursor-pointer`}
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              onClick={onAdd}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white shadow-sm hover:bg-orange-600 transition-colors cursor-pointer ${focus}`}
            >
              <Plus size={16} />
              <span>Add Category</span>
            </button>
          </div>
        </div>
      </header>

      <div className={`${surface} mb-6 grid grid-cols-1 gap-px overflow-hidden !bg-slate-200 sm:grid-cols-2 xl:grid-cols-4`}>
        <StatCard icon={Layers} label="Total categories" value={stats.total} note="Configured groups" />
        <StatCard icon={TrendingUp} label="Top category" value={stats.topSold || '-'} note="Best seller" />
        <StatCard icon={UtensilsCrossed} label="Most dishes" value={stats.mostDishes || '-'} note={dishes(stats.mostDishesCount || 0)} />
        <StatCard icon={Calculator} label="Average dishes" value={stats.avg} note="Per category" />
      </div>

      {rows.length === 0 ? (
        <div className={`${surface} px-6 py-12 text-center`}>
          <div className="mb-3 inline-grid size-12 place-items-center rounded-2xl bg-orange-500/10 text-orange-500">
            <FolderKanban size={24} />
          </div>
          <h4 className={`font-bold ${heading}`}>No categories found</h4>
          <p className={`mt-1 text-sm ${muted}`}>
            {search ? `No categories match “${search}”.` : 'Create your first category to start organizing dishes.'}
          </p>
          {!search && (
            <button
              type="button"
              onClick={onAdd}
              className={`mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white shadow-sm hover:bg-orange-600 transition-colors cursor-pointer ${focus}`}
            >
              <Plus size={16} />
              <span>Add Category</span>
            </button>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
          {rows.map((cat) => (
            <article key={cat._id} className={`${surface} group relative transition hover:border-orange-300 hover:shadow-xl hover:shadow-slate-900/5`}>
              <Thumb cat={cat} className="aspect-[4/3] w-full rounded-t-[15px] text-3xl" />
              <div className="absolute right-2 top-2">{actions(cat)}</div>
              <div className="p-4">
                <h3 className={`truncate font-bold ${heading}`} title={cat.name}>{cat.name}</h3>
                <p className={`mb-3 mt-0.5 text-sm ${muted}`}>{dishes(cat.count)}</p>
                <Share count={cat.count} total={dishTotal ?? menus.length} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={surface}>
          <table className="w-full border-collapse text-left text-sm">
            <thead className={`bg-slate-50 ${muted}`}>
              <tr>
                <th className="hidden rounded-tl-2xl p-4 sm:table-cell">SN</th>
                <th className="p-4">Name</th>
                <th className="p-4">Dishes</th>
                <th className="hidden p-4 md:table-cell">Share of menu</th>
                <th className="rounded-tr-2xl p-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className={heading}>
              {rows.map((cat, i) => (
                <tr key={cat._id} className="border-t border-slate-200 hover:bg-orange-50/40">
                  <td className={`hidden p-4 tabular-nums sm:table-cell ${muted}`}>{String(i + 1).padStart(2, '0')}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Thumb cat={cat} className="size-12 rounded-lg" />
                      <span className="font-semibold">{cat.name}</span>
                    </div>
                  </td>
                  <td className="p-4">{dishes(cat.count)}</td>
                  <td className="hidden w-56 p-4 md:table-cell"><Share count={cat.count} total={dishTotal ?? menus.length} /></td>
                  <td className="p-4"><div className="flex justify-end">{actions(cat)}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={`border-t border-slate-200 px-4 py-3 text-xs ${muted}`}>
            Showing {rows.length} {rows.length === 1 ? 'category' : 'categories'}
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, note }) => (
  <div className="flex items-start justify-between gap-3 bg-white p-5">
    <div className="min-w-0">
      <div className={`text-sm ${muted}`}>{label}</div>
      <div className={`mt-1 truncate text-2xl font-bold ${heading}`}>{value}</div>
      <div className={`mt-1 text-xs ${muted}`}>{note}</div>
    </div>
    <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-500/10 text-orange-500">
      <Icon size={18} />
    </div>
  </div>
);

const Share = ({ count, total }) => {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2" title="Share of all dishes">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-9 text-right text-xs tabular-nums text-slate-500">{pct}%</span>
    </div>
  );
};

const Thumb = ({ cat, className }) => (
  <div className={`grid shrink-0 place-items-center overflow-hidden bg-orange-50 font-bold text-orange-600 ${className}`}>
    {cat.imageUrl ? <img src={cat.imageUrl} alt="" className="size-full object-cover" /> : initials(cat.name)}
  </div>
);

const ActionMenu = ({ cat, open, toggle, close, onEdit, onDelete }) => {
  const item = `flex w-full items-center gap-2.5 rounded-lg p-2.5 text-sm ${focus}`;
  return (
    <div className="relative" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <button type="button" onClick={toggle} aria-label={`Actions for ${cat.name}`} aria-expanded={open} className={`${control} border-transparent bg-white/90 text-slate-600 hover:bg-slate-100`}>
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={close} />
          <div className={`${surface} absolute right-0 top-full z-50 mt-2 w-48 p-1.5 text-left shadow-xl`}>
            <button type="button" className={`${item} text-slate-700 hover:bg-orange-50 hover:text-orange-600`} onClick={() => { onEdit(cat); close(); }}>
              <Pencil size={14} /> Edit category
            </button>
            <button type="button" className={`${item} text-red-600 hover:bg-red-50`} onClick={() => { onDelete(cat._id); close(); }}>
              <Trash2 size={14} /> Delete category
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminCategoryList;
