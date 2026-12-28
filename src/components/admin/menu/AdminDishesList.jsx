import React, { useEffect, useMemo, useState } from 'react';
import {
  MoreHorizontal,
  SlidersHorizontal,
  Plus,
  RefreshCw,
  UtensilsCrossed,
  CheckCircle2,
  Leaf,
  LayoutGrid,
  List,
  Clock,
  Pencil,
  Trash2,
  ChefHat
} from 'lucide-react';
import SearchInput from '../../ui/SearchInput.jsx';
import IconButton from '../../ui/IconButton.jsx';

const getTypeBadgeClass = (type) => {
  const t = String(type || '').toLowerCase();
  if (t === 'veg') return 'dish-type-pill veg';
  if (t === 'non-veg') return 'dish-type-pill nonveg';
  if (t === 'vegan') return 'dish-type-pill vegan';
  return 'dish-type-pill other';
};

const AdminDishesList = ({
  stats,
  dishes,
  pagination,
  search,
  onSearch,
  categories,
  submenus,
  onRefresh,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  onQueryChange,
  onRequestOptions
}) => {
  const catMap = useMemo(() => new Map(categories.map((c) => [c._id, c.name])), [categories]);
  const subMap = useMemo(() => new Map(submenus.map((s) => [s._id, s.name])), [submenus]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  useEffect(() => {
    onQueryChange?.({
      search, category: categoryFilter, availability: availabilityFilter,
      type: { veg: 'Veg', 'non-veg': 'Non-Veg', vegan: 'Vegan', other: 'Other' }[typeFilter] || 'all'
    });
  }, [search, categoryFilter, availabilityFilter, typeFilter, onQueryChange]);

  const filteredDishes = useMemo(() => {
    return dishes.filter((d) => {
      if (typeFilter !== 'all' && String(d.type || 'Other').toLowerCase() !== typeFilter) return false;
      if (categoryFilter !== 'all') {
        const cid = d.category?._id || d.category || '';
        if (String(cid) !== String(categoryFilter)) return false;
      }
      if (availabilityFilter === 'available' && !d.isAvailable) return false;
      if (availabilityFilter === 'unavailable' && d.isAvailable) return false;
      return true;
    });
  }, [dishes, typeFilter, categoryFilter, availabilityFilter]);

  const pageOffset = ((pagination?.page || 1) - 1) * (pagination?.limit || 10);
  const pageCount = stats.pageTotal ?? dishes.length;
  const activePct = pageCount ? Math.round((stats.active / pageCount) * 100) : 0;
  const topTypePct = pageCount ? Math.round(((stats.topTypeCount || 0) / pageCount) * 100) : 0;
  const hasFilters = typeFilter !== 'all' || categoryFilter !== 'all' || availabilityFilter !== 'all' || Boolean(search.trim());

  return (
    <div className="dishes-list">
      {/* Header */}
      <div className="dishes-header-card">
        <div className="dishes-header-left">
          <div className="dishes-header-icon">
            <ChefHat size={22} />
          </div>
          <div>
            <div className="dishes-title-row">
              <h2>Dishes</h2>
              <span className="dishes-count-pill">{stats.total} Total</span>
            </div>
            <p className="dishes-subtitle">Manage dish pricing, variants, dietary tags, and kitchen availability</p>
          </div>
        </div>

        <div className="dishes-actions">
          <SearchInput value={search} onChange={onSearch} className="dishes-search" />
          <button
            type="button"
            className={`btn-filter ${showFilters ? 'active' : ''}`}
            onClick={() => { if (!showFilters) onRequestOptions?.(); setShowFilters((v) => !v); }}
          >
            <SlidersHorizontal size={15} />
            Filter
          </button>
          <button type="button" className="btn-add" onClick={onAdd}>
            <Plus size={16} />
            Add Dish
          </button>
          <IconButton className="btn-more" onClick={onRefresh} title="Refresh dishes">
            <RefreshCw size={16} />
          </IconButton>
        </div>
      </div>

      {/* Collapsible Filter Toolbar */}
      <div className="dishes-toolbar">
        <div className="dishes-filter-pills">
          {[
            { key: 'all', label: 'All Types' },
            { key: 'veg', label: 'Veg' },
            { key: 'non-veg', label: 'Non-Veg' },
            { key: 'vegan', label: 'Vegan' }
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`dishes-filter-pill ${typeFilter === item.key ? 'active' : ''}`}
              onClick={() => setTypeFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="dishes-toolbar-right">
          {showFilters && (
            <>
              <select
                className="dishes-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="dishes-select"
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                aria-label="Filter by availability"
              >
                <option value="all">All Status</option>
                <option value="available">Available Only</option>
                <option value="unavailable">Unavailable Only</option>
              </select>
            </>
          )}

          <div className="dishes-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`dishes-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={15} />
              List
            </button>
            <button
              type="button"
              className={`dishes-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={15} />
              Grid
            </button>
          </div>
        </div>
      </div>

      {/* Real Dynamic KPI Cards */}
      <div className="menu-dishes-stats">
        <div className="menu-stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <span className="stat-label">Total Dishes</span>
              <span className="stat-large-number">{stats.total}</span>
            </div>
            <div className="stat-icon-badge orange">
              <UtensilsCrossed size={18} />
            </div>
          </div>
          <div className="stat-progress-container">
            <div className="stat-progress-bar highlight" style={{ width: `${Math.min(100, stats.total > 0 ? Math.max(12, activePct) : 0)}%` }} />
          </div>
          <div className="stat-sub-text">{stats.categoriesCount} categories configured</div>
        </div>

        <div className="menu-stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <span className="stat-label">Available Dishes</span>
              <span className="stat-large-number emerald">{stats.active}</span>
            </div>
            <div className="stat-icon-badge emerald">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="stat-progress-container">
            <div className="stat-progress-bar emerald" style={{ width: `${activePct}%` }} />
          </div>
          <div className="stat-sub-text">{activePct}% active ({stats.inactive} paused)</div>
        </div>

        <div className="menu-stat-card">
          <div className="stat-header">
            <div className="stat-info">
              <span className="stat-label">Top Dish Type</span>
              <span className="stat-large-number">{stats.topType || '-'}</span>
            </div>
            <div className="stat-icon-badge indigo">
              <Leaf size={18} />
            </div>
          </div>
          <div className="stat-progress-container">
            <div className="stat-progress-bar indigo" style={{ width: `${topTypePct}%` }} />
          </div>
          <div className="stat-sub-text">
            {stats.topTypeCount || 0} of {pageCount} on page • Avg Rs {stats.avgPrice || 0}
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="dishes-table-wrap overflow-x-auto">
          <table className="dishes-table min-w-[780px]">
            <thead>
              <tr>
                <th>SN</th>
                <th>Dish Name</th>
                <th>Price</th>
                <th>Category</th>
                <th>Type</th>
                <th>Sub Menu</th>
                <th>Prep Time</th>
                <th>KOT Type</th>
                <th>Available</th>
                <th style={{ textAlign: 'right' }}>Manage</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map((d, idx) => (
                <tr key={d._id}>
                  <td className="tabular-nums">{String(pageOffset + idx + 1).padStart(2, '0')}</td>
                  <td className="dish-name-cell">
                    <div className="dish-avatar">
                      {d.imageUrl ? <img src={d.imageUrl} alt={d.name} /> : <span>{d.name.slice(0, 2).toUpperCase()}</span>}
                    </div>
                    <div className="dish-name">{d.name}</div>
                  </td>
                  <td className="price-cell">
                    Rs {d.price}{d.maxPrice ? ` – Rs ${d.maxPrice}` : ''}
                  </td>
                  <td>{d.category?.name || catMap.get(d.category) || '-'}</td>
                  <td>
                    <span className={getTypeBadgeClass(d.type)}>
                      <span className="dish-type-dot" />
                      {d.type || 'Other'}
                    </span>
                  </td>
                  <td>{d.subMenu?.name || subMap.get(d.subMenu) || '-'}</td>
                  <td>{d.preparationTimeMinutes ? `${d.preparationTimeMinutes} min` : '-'}</td>
                  <td>{d.kotType || '-'}</td>
                  <td>
                    <label className="switch-lite">
                      <input type="checkbox" checked={!!d.isAvailable} onChange={() => onToggle(d)} />
                      <span />
                    </label>
                  </td>
                  <td className="actions-cell" style={{ textAlign: 'right' }}>
                    <div className="action-menu">
                      <IconButton onClick={() => setOpenMenuId(openMenuId === d._id ? null : d._id)}>
                        <MoreHorizontal size={18} />
                      </IconButton>
                      {openMenuId === d._id && (
                        <>
                          <div
                            style={{ position: 'fixed', inset: 0, zIndex: 90 }}
                            onClick={() => setOpenMenuId(null)}
                          />
                          <div className="action-dropdown" style={{ zIndex: 100 }}>
                            <button type="button" onClick={() => { setOpenMenuId(null); onEdit(d); }}>Edit</button>
                            <button type="button" className="danger" onClick={() => { setOpenMenuId(null); onDelete(d._id); }}>Delete</button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDishes.length === 0 && (
                <tr>
                  <td colSpan={10} className="empty-row">
                    <div>No dishes match your filters.</div>
                    {hasFilters && (
                      <button
                        type="button"
                        className="dishes-clear-btn"
                        onClick={() => {
                          onSearch('');
                          setTypeFilter('all');
                          setCategoryFilter('all');
                          setAvailabilityFilter('all');
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="dishes-cards-grid">
          {filteredDishes.map((d) => {
            const catName = d.category?.name || catMap.get(d.category) || 'Uncategorized';
            const subName = d.subMenu?.name || subMap.get(d.subMenu) || '-';
            return (
              <div key={d._id} className="dish-grid-card">
                <div className="dish-grid-media">
                  {d.imageUrl ? (
                    <img src={d.imageUrl} alt={d.name} />
                  ) : (
                    <div className="dish-grid-placeholder">
                      {d.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className={`${getTypeBadgeClass(d.type)} dish-grid-type`}>
                    <span className="dish-type-dot" />
                    {d.type || 'Other'}
                  </span>
                </div>

                <div className="dish-grid-body">
                  <div className="dish-grid-top">
                    <div>
                      <h4 className="dish-grid-title">{d.name}</h4>
                      <div className="dish-grid-sub">{catName} • {subName}</div>
                    </div>
                    <div className="dish-grid-price">
                      Rs {d.price}{d.maxPrice ? `–${d.maxPrice}` : ''}
                    </div>
                  </div>

                  <div className="dish-grid-meta">
                    <span className="dish-grid-prep">
                      <Clock size={13} />
                      {d.preparationTimeMinutes ? `${d.preparationTimeMinutes} min` : 'No prep time'}
                    </span>
                    <label className="switch-lite" title="Toggle availability">
                      <input type="checkbox" checked={!!d.isAvailable} onChange={() => onToggle(d)} />
                      <span />
                    </label>
                  </div>

                  <div className="dish-grid-actions">
                    <button type="button" className="dish-card-btn" onClick={() => onEdit(d)}>
                      <Pencil size={13} /> Edit
                    </button>
                    <button type="button" className="dish-card-btn danger" onClick={() => onDelete(d._id)}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredDishes.length === 0 && (
            <div className="dishes-empty-card">
              <div>No dishes match your filters.</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDishesList;
