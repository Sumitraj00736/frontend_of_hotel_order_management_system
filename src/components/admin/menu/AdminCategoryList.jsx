import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  LayoutList,
  MoreHorizontal,
  ListOrdered,
  Pencil,
  Trash2,
  RefreshCw,
  FolderKanban,
  Plus
} from 'lucide-react';
import SearchInput from '../../ui/SearchInput.jsx';
import IconButton from '../../ui/IconButton.jsx';

const SORT_MODES = ['default', 'az', 'most'];

const AdminCategoryList = ({
  stats,
  categories,
  menus,
  search,
  onSearch,
  view,
  onViewChange,
  onAdd,
  onEdit,
  onDelete,
  onRefresh
}) => {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [sortMode, setSortMode] = useState('default');

  const rows = useMemo(() => {
    const mapped = categories.map((cat) => ({
      ...cat,
      count: menus.filter((m) => (m.category?._id || m.category) === cat._id).length
    }));
    if (sortMode === 'az') {
      return [...mapped].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    if (sortMode === 'most') {
      return [...mapped].sort((a, b) => b.count - a.count);
    }
    return mapped;
  }, [categories, menus, sortMode]);

  const cycleSort = () => {
    setSortMode((prev) => SORT_MODES[(SORT_MODES.indexOf(prev) + 1) % SORT_MODES.length]);
  };

  const sortLabel = sortMode === 'az' ? 'A–Z' : sortMode === 'most' ? 'Most Dishes' : 'Arrange';

  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  return (
    <div className="admin-categories-list">
      {/* Header Section */}
      <div className="category-header-card">
        <div className="category-header-left">
          <div className="category-header-icon">
            <FolderKanban size={21} />
          </div>
          <div>
            <div className="category-title-row">
              <h2>Categories</h2>
              <span className="category-count-pill">{stats.total} Total</span>
            </div>
            <p className="category-subtitle">Organize your menu structure and group dishes cleanly</p>
          </div>
        </div>

        <div className="category-actions">
          <SearchInput value={search} onChange={onSearch} className="category-search" />
          <button
            className={`btn-arrange ${sortMode !== 'default' ? 'active' : ''}`}
            type="button"
            onClick={cycleSort}
            title="Cycle sort order"
          >
            <ListOrdered size={15} />
            {sortLabel}
          </button>
          <div className="view-toggle-group">
            <IconButton
              className={view === 'grid' ? 'active' : ''}
              onClick={() => onViewChange('grid')}
              title="Grid view"
            >
              <LayoutGrid size={16} />
            </IconButton>
            <IconButton
              className={view === 'list' ? 'active' : ''}
              onClick={() => onViewChange('list')}
              title="List view"
            >
              <LayoutList size={16} />
            </IconButton>
          </div>
          <button className="btn-add" onClick={onAdd} type="button">
            <Plus size={16} />
            Add Category
          </button>
          <IconButton onClick={onRefresh} title="Refresh">
            <RefreshCw size={16} />
          </IconButton>
        </div>
      </div>

      {/* Stats Section */}
      <div className="menu-categories-stats">
        <StatCard
          label="Total Categories"
          mainVal={stats.total}
          subText="Configured groups"
          progress={Math.min(100, stats.total > 0 ? Math.max(15, stats.total * 5) : 0)}
        />
        <StatCard
          label="Top Category"
          mainVal={stats.topSold || '-'}
          subText={`${stats.mostDishesCount || 0} menu items`}
          progress={75}
          highlight
        />
        <StatCard
          label="Most Dishes"
          mainVal={stats.mostDishes || '-'}
          subText={`${stats.mostDishesCount || 0} dishes`}
          progress={85}
          highlight
        />
        <StatCard
          label="Avg. Dishes"
          mainVal={stats.avg}
          subText="Per category"
          progress={Math.min(100, (stats.avg || 0) * 10)}
        />
      </div>

      {/* List/Grid View Rendering */}
      {rows.length === 0 ? (
        <div className="category-empty-state">
          <div className="category-empty-icon">
            <FolderKanban size={24} />
          </div>
          <h4>No categories found</h4>
          <p>{search ? `No categories match "${search}".` : 'Create your first category to start organizing dishes.'}</p>
        </div>
      ) : view === 'grid' ? (
        <div className="category-grid">
          {rows.map((cat) => (
            <div key={cat._id} className="category-card">
              <div className="card-action-wrapper">
                <button className="card-menu-trigger" onClick={() => toggleMenu(cat._id)}>
                  <MoreHorizontal size={18} />
                </button>
                {openMenuId === cat._id && (
                    <DropdownMenu 
                        cat={cat} 
                        onEdit={onEdit} 
                        onDelete={onDelete} 
                        close={() => setOpenMenuId(null)} 
                    />
                )}
              </div>
              <div className="category-image">
                {cat.imageUrl ? (
                  <img src={cat.imageUrl} alt={cat.name} />
                ) : (
                  <div className="placeholder">{cat.name.slice(0, 2).toUpperCase()}</div>
                )}
              </div>
              <div className="category-name">{cat.name}</div>
              <div className="category-count">{cat.count} Dishes</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="category-table-wrap">
          <table className="category-table">
            <thead>
              <tr>
                <th>SN</th>
                <th>Name</th>
                <th>Dish Count</th>
                <th className="text-right">Manage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((cat, index) => (
                <tr key={cat._id}>
                  <td>{String(index + 1).padStart(2, '0')}</td>
                  <td className="category-name-cell">
                    <div className="category-avatar">
                      {cat.imageUrl ? <img src={cat.imageUrl} alt={cat.name} /> : <span>{cat.name.slice(0, 2).toUpperCase()}</span>}
                    </div>
                    <div className="category-name-text">{cat.name}</div>
                  </td>
                  <td>{cat.count} Dishes</td>
                  <td className="category-actions-cell">
                    <div className="cell-action-wrapper">
                      <IconButton onClick={() => toggleMenu(cat._id)}>
                        <MoreHorizontal size={18} />
                      </IconButton>
                      {openMenuId === cat._id && (
                        <DropdownMenu 
                            cat={cat} 
                            onEdit={onEdit} 
                            onDelete={onDelete} 
                            close={() => setOpenMenuId(null)} 
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">Showing {rows.length} categories</div>
        </div>
      )}
    </div>
  );
};

/* Sub-Components for cleaner code */
const StatCard = ({ label, mainVal, limit, subText, progress, highlight }) => (
  <div className="menu-stat-card">
    <div className="stat-header">
      <div className="stat-info">
        <span className="stat-label">{label}</span>
      </div>
      <div className={`stat-value-display ${highlight ? 'orange-text' : ''}`}>
        {mainVal}{limit}
      </div>
    </div>
    <div className="stat-progress-container">
      <div className={`stat-progress-bar ${highlight ? 'highlight' : ''}`} style={{ width: `${progress}%` }}></div>
    </div>
    <div className="stat-sub-text">{subText}</div>
  </div>
);

const DropdownMenu = ({ cat, onEdit, onDelete, close }) => (
  <>
    <div className="menu-backdrop" onClick={close} />
    <div className="action-dropdown">
      <button onClick={() => { onEdit(cat); close(); }}>
        <Pencil size={14} /> Edit Category
      </button>
      <button className="danger" onClick={() => { onDelete(cat._id); close(); }}>
        <Trash2 size={14} /> Delete Category
      </button>
    </div>
  </>
);

export default AdminCategoryList;