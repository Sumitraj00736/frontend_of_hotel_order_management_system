import React, { useEffect, useMemo, useState } from 'react';
import { uploadToCloudinary } from '../../../api/upload.js';
import {
  MoreHorizontal,
  SlidersHorizontal,
  ListOrdered,
  Info,
  BookOpen,
  Pencil,
  Trash2,
  Plus,
  X,
  Upload,
  Loader2,
  LayoutGrid,
  List,
  CheckCircle2
} from 'lucide-react';
import SearchInput from '../../ui/SearchInput.jsx';
import IconButton from '../../ui/IconButton.jsx';
import '../../../common/css/admin/menu/submenus.css';

const SORT_MODES = ['default', 'az', 'most'];

const AdminSubMenus = ({ submenus = [], pagination, menus = [], combos = [], onCreate, onUpdate, onDelete, onQueryChange }) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', imageUrl: '', active: true });
  const [editId, setEditId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortMode, setSortMode] = useState('default');
  const [viewMode, setViewMode] = useState('list');
  const [openMenuId, setOpenMenuId] = useState(null);
  useEffect(() => { onQueryChange?.({ search, status: statusFilter, sort: sortMode }); }, [search, statusFilter, sortMode, onQueryChange]);

  const activeDishCount = useMemo(() => {
    const map = new Map();
    submenus.forEach((s) => { if (s.activeDishCount !== undefined) map.set(s._id, s.activeDishCount); });
    (menus || []).forEach((m) => {
      const sid = m.subMenu?._id || m.subMenu;
      if (!sid || !m.isAvailable) return;
      map.set(sid, (map.get(sid) || 0) + 1);
    });
    return map;
  }, [menus, submenus]);

  const usedInCount = useMemo(() => {
    const map = new Map();
    submenus.forEach((s) => { if (s.comboCount !== undefined) map.set(s._id, s.comboCount); });
    (combos || []).forEach((c) => {
      const sid = c.subMenu?._id || c.subMenu;
      if (!sid) return;
      map.set(sid, (map.get(sid) || 0) + 1);
    });
    return map;
  }, [combos, submenus]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = submenus.filter((s) => {
      if (statusFilter === 'active' && !s.active) return false;
      if (statusFilter === 'inactive' && s.active) return false;
      if (!q) return true;
      return String(s.name || '').toLowerCase().includes(q);
    });
    if (sortMode === 'az') {
      return [...list].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    if (sortMode === 'most') {
      return [...list].sort((a, b) => (activeDishCount.get(b._id) || 0) - (activeDishCount.get(a._id) || 0));
    }
    return list;
  }, [submenus, search, statusFilter, sortMode, activeDishCount]);

  const pageOffset = ((pagination?.page || 1) - 1) * (pagination?.limit || 10);
  const stats = useMemo(() => {
    const total = pagination?.total ?? submenus.length;
    const active = submenus.filter((s) => s.active).length;
    const sortedByDishes = [...submenus].sort(
      (a, b) => (activeDishCount.get(b._id) || 0) - (activeDishCount.get(a._id) || 0)
    );
    const topSub = sortedByDishes[0];
    const top = topSub?.name || '-';
    const topCount = topSub ? activeDishCount.get(topSub._id) || 0 : 0;
    const avg = submenus.length
      ? Math.round(submenus.reduce((acc, s) => acc + (activeDishCount.get(s._id) || 0), 0) / submenus.length)
      : 0;
    const unused = submenus.filter((s) => !s.active).length;
    return { total, active, top, topCount, avg, unused };
  }, [submenus, activeDishCount, pagination]);

  const startAdd = () => {
    setForm({ name: '', imageUrl: '', active: true });
    setEditId(null);
    setFormError('');
    setOpen(true);
  };

  const startEdit = (row) => {
    setForm({ name: row.name || '', imageUrl: row.imageUrl || '', active: row.active !== false });
    setEditId(row._id);
    setFormError('');
    setOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) {
      setFormError('Sub-menu name is required.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        imageUrl: form.imageUrl || undefined,
        active: form.active
      };
      if (editId) await onUpdate(editId, payload);
      else await onCreate(payload);
      setOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Failed to save sub-menu');
    } finally {
      setSaving(false);
    }
  };

  const handleImage = async (file) => {
    try {
      setUploading(true);
      setFormError('');
      const url = await uploadToCloudinary(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (error) {
      setFormError(error.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const cycleSort = () => {
    setSortMode((prev) => SORT_MODES[(SORT_MODES.indexOf(prev) + 1) % SORT_MODES.length]);
  };
  const sortLabel = sortMode === 'az' ? 'A–Z' : sortMode === 'most' ? 'Most Items' : 'Arrange';

  return (
    <div className="submenus-page">
      {/* Header */}
      <div className="submenus-header-card">
        <div className="submenus-header-left">
          <div className="submenus-header-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <div className="submenus-title-row">
              <h2>Sub-Menus</h2>
              <span className="submenus-count-pill">{stats.total} Total</span>
            </div>
            <p className="submenus-subtitle">Create sub-menu sections like Starters, Beverages, and Combos</p>
          </div>
        </div>

        <div className="submenus-actions">
          <SearchInput value={search} onChange={setSearch} className="submenus-search" />
          <button
            type="button"
            className={`btn-filter ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal size={15} /> Filter
          </button>
          <button
            type="button"
            className={`btn-arrange ${sortMode !== 'default' ? 'active' : ''}`}
            onClick={cycleSort}
          >
            <ListOrdered size={15} /> {sortLabel}
          </button>
          <div className="submenus-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`submenus-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={`submenus-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
          <button type="button" className="btn-add" onClick={startAdd}>
            <Plus size={16} /> Add Sub-Menu
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="submenus-filter-bar">
          <div className="submenus-filter-pills">
            {[
              { key: 'all', label: 'All' },
              { key: 'active', label: 'Active' },
              { key: 'inactive', label: 'Inactive' }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={`submenus-filter-pill ${statusFilter === item.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stats Section */}
      <div className="submenus-stats-grid">
        <StatCard
          icon={<BookOpen size={20} />}
          label="Total Sub-Menus"
          value={stats.total}
          pill={`${stats.active} Active`}
          pillClass="green"
        />
        <StatCard
          icon={<Info size={20} />}
          label="Top Performing"
          value={stats.top}
          pill={`${stats.topCount} Dishes`}
          pillClass="blue"
        />
        <StatCard
          label="Avg Dishes"
          value={stats.avg}
          sub="Active items per sub-menu"
        />
        <StatCard
          label="Offline"
          value={stats.unused}
          sub="Inactive sub-menus"
          isWarning={stats.unused > 0}
        />
      </div>

      {/* List or Grid View */}
      {viewMode === 'list' ? (
        <div className="submenus-table-container overflow-x-auto">
          <table className="submenus-table min-w-[640px]">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>SN</th>
                <th>Sub-Menu Name</th>
                <th>Active Dishes</th>
                <th>Used In</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, idx) => (
                <tr key={s._id}>
                  <td className="text-muted tabular-nums">{String(pageOffset + idx + 1).padStart(2, '0')}</td>
                  <td>
                    <div className="submenu-info-cell">
                      <div className="submenu-avatar">
                        {s.imageUrl ? <img src={s.imageUrl} alt={s.name} /> : s.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="submenu-name-wrapper">
                        <span className="submenu-name">{s.name}</span>
                        <span className="submenu-tag">Sub-Menu</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="dish-count-badge">
                      {activeDishCount.get(s._id) || 0} Items
                    </div>
                  </td>
                  <td className="text-muted">{usedInCount.get(s._id) || 0} Menu Sets</td>
                  <td>
                    <label className="ios-switch">
                      <input
                        type="checkbox"
                        checked={!!s.active}
                        onChange={() => onUpdate(s._id, { active: !s.active })}
                      />
                      <span className="slider"></span>
                    </label>
                  </td>
                  <td className="text-right">
                    <div className="action-wrapper">
                      <IconButton
                        className={openMenuId === s._id ? 'active-dots' : ''}
                        onClick={() => setOpenMenuId(openMenuId === s._id ? null : s._id)}
                      >
                        <MoreHorizontal size={18} />
                      </IconButton>

                      {openMenuId === s._id && (
                        <>
                          <div className="menu-backdrop" onClick={() => setOpenMenuId(null)} />
                          <div className="action-dropdown animate-pop-in">
                            <button type="button" onClick={() => { setOpenMenuId(null); startEdit(s); }}>
                              <Pencil size={14} /> Edit Sub-Menu
                            </button>
                            <div className="dropdown-divider" />
                            <button
                              type="button"
                              className="danger"
                              onClick={() => {
                                if (window.confirm('Delete this sub-menu?')) {
                                  setOpenMenuId(null);
                                  onDelete(s._id);
                                }
                              }}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="empty-state">
              <p>No sub-menus found matching your search or filter.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="submenus-cards-grid">
          {filtered.map((s) => (
            <div key={s._id} className="submenu-grid-card">
              <div className="submenu-grid-media">
                {s.imageUrl ? (
                  <img src={s.imageUrl} alt={s.name} />
                ) : (
                  <div className="submenu-grid-placeholder">{s.name.slice(0, 2).toUpperCase()}</div>
                )}
                <span className={`submenu-status-badge ${s.active ? 'active' : 'inactive'}`}>
                  <CheckCircle2 size={11} />
                  {s.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="submenu-grid-body">
                <h4 className="submenu-grid-title">{s.name}</h4>
                <div className="submenu-grid-meta">
                  <span>{activeDishCount.get(s._id) || 0} Active Dishes</span>
                  <span>{usedInCount.get(s._id) || 0} Sets</span>
                </div>
                <div className="submenu-grid-actions">
                  <button type="button" className="submenu-card-btn" onClick={() => startEdit(s)}>
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="submenu-card-btn danger"
                    onClick={() => {
                      if (window.confirm('Delete this sub-menu?')) onDelete(s._id);
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="submenus-empty-card">No sub-menus found matching your search or filter.</div>
          )}
        </div>
      )}

      {/* Enhanced Add / Edit Sub-Menu Modal */}
      {open && (
        <div className="modal-overlay" onClick={() => setOpen(false)}>
          <div className="modal-container submenu-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="submenu-modal-title-wrap">
                <div className="submenu-modal-icon">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h3>{editId ? 'Edit Sub-Menu' : 'Add New Sub-Menu'}</h3>
                  <p>Organize your dishes into structured sub-menu sections.</p>
                </div>
              </div>
              <button type="button" className="close-btn" onClick={() => setOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Sub-Menu Name *</label>
                <input
                  placeholder="e.g. Italian Starters, Hot Beverages"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (formError) setFormError('');
                  }}
                />
              </div>

              <div className="form-group">
                <label>Display Image</label>
                <div className={`upload-zone ${form.imageUrl ? 'has-image' : ''}`}>
                  {uploading ? (
                    <div className="upload-loading">
                      <Loader2 className="spinner" size={26} />
                      <span>Uploading image...</span>
                    </div>
                  ) : form.imageUrl ? (
                    <div className="image-preview-container">
                      <img src={form.imageUrl} alt="Sub-menu preview" />
                      <label className="change-image-btn">
                        <Upload size={14} /> Change
                        <input
                          type="file"
                          hidden
                          accept="image/*"
                          onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])}
                        />
                      </label>
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                        title="Remove image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="upload-placeholder">
                      <Upload size={24} />
                      <span>Click to upload sub-menu image</span>
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="submenu-active-row">
                <div>
                  <div className="submenu-active-title">Active Status</div>
                  <div className="submenu-active-sub">Show this sub-menu on POS and digital menus</div>
                </div>
                <label className="ios-switch">
                  <input
                    type="checkbox"
                    checked={!!form.active}
                    onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                  />
                  <span className="slider"></span>
                </label>
              </div>

              {formError && <div className="submenu-form-error">{formError}</div>}
            </div>

            <div className="modal-footer-modern">
              <button type="button" className="btn-cancel" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn-submit" onClick={submit} disabled={uploading || saving}>
                {saving ? 'Saving...' : editId ? 'Save Changes' : 'Create Sub-Menu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, pill, pillClass, sub, isWarning }) => (
  <div className={`modern-stat-card ${isWarning ? 'warning' : ''}`}>
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      {pill && <span className={`stat-pill ${pillClass}`}>{pill}</span>}
    </div>
    <div className="stat-value-row">
      <span className="stat-main-val">{value}</span>
      {icon && <span className="stat-icon-bg">{icon}</span>}
    </div>
    {sub && <div className="stat-subtext">{sub}</div>}
  </div>
);

export default AdminSubMenus;
