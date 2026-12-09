import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Plus,
  MapPin,
  Layers,
  CheckCircle2,
  Users,
  Tag,
  LayoutGrid,
  List,
  Pencil,
  Trash2
} from 'lucide-react';
import { deleteSpace, fetchSpaces } from './spacesApi.js';
import CreateSpaceModal from './CreateSpaceModal.jsx';
import EditSpaceModal from './EditSpaceModal.jsx';

export default function SpacesPage({ spaces: initialSpaces = [], reload }) {
  const [rows, setRows] = useState(initialSpaces);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => setRows(initialSpaces), [initialSpaces]);

  const load = async () => {
    setLoading(true);
    try {
      const s = await fetchSpaces();
      setRows(Array.isArray(s) ? s : []);
      reload?.();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    return {
      all: rows.length,
      active: rows.filter((s) => s.active !== false).length,
      inactive: rows.filter((s) => s.active === false).length
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((s) => {
      if (statusFilter === 'active' && s.active === false) return false;
      if (statusFilter === 'inactive' && s.active !== false) return false;
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.type || '').toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const stats = useMemo(() => {
    const total = rows.length;
    const active = rows.filter((s) => s.active !== false).length;
    const capacity = rows.reduce((sum, s) => sum + (Number(s.capacity) || 0), 0);
    const types = new Set(rows.map((s) => String(s.type || '').trim()).filter(Boolean)).size;
    return { total, active, capacity, types };
  }, [rows]);

  const onDelete = async (id) => {
    if (!window.confirm('Delete this space?')) return;
    await deleteSpace(id);
    await load();
  };

  const hasActiveFilter = Boolean(search.trim() || statusFilter !== 'all');

  return (
    <div className="ts-panel">
      <div className="ts-header">
        <div className="ts-header-left">
          <div className="ts-header-icon">
            <MapPin size={22} />
          </div>
          <div>
            <h4 className="ts-header-title">Spaces</h4>
            <p className="ts-header-sub">Organize dining zones like Cabin, VIP, Rooftop, and Garden</p>
          </div>
        </div>
        <div className="ts-header-actions">
          <div className="ts-search-wrap">
            <Search size={16} className="ts-search-icon" />
            <input
              className="ts-search-input"
              placeholder="Search space or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="ts-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>
          <button type="button" className="ts-add-btn" onClick={() => setShowAdd(true)}>
            <Plus size={17} />
            Add Space
          </button>
        </div>
      </div>

      <div className="ts-stats-grid">
        <div className="ts-stat-card">
          <div className="ts-stat-icon orange">
            <Layers size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Total Spaces</span>
            <span className="ts-stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon emerald">
            <CheckCircle2 size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Active Spaces</span>
            <span className="ts-stat-value">{stats.active}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon indigo">
            <Users size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Total Capacity</span>
            <span className="ts-stat-value">{stats.capacity}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon amber">
            <Tag size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Space Types</span>
            <span className="ts-stat-value">{stats.types}</span>
          </div>
        </div>
      </div>

      <div className="ts-toolbar">
        <div className="ts-toolbar-left">
          <div className="ts-filter-pills">
            {[
              { key: 'all', label: 'All', count: counts.all },
              { key: 'active', label: 'Active', count: counts.active },
              { key: 'inactive', label: 'Inactive', count: counts.inactive }
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={`ts-filter-pill ${statusFilter === item.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(item.key)}
              >
                {item.label}
                <span className="ts-filter-count">{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="ts-view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`ts-view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={15} />
            List
          </button>
          <button
            type="button"
            className={`ts-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={15} />
            Grid
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="ts-table-wrap">
          <div className="ts-table-head spaces-cols">
            <span>SN</span>
            <span>Space Name</span>
            <span>Type</span>
            <span>Capacity</span>
            <span>Charge</span>
            <span>Status</span>
            <span style={{ textAlign: 'right' }}>Actions</span>
          </div>
          {filtered.map((s, idx) => {
            const isInactive = s.active === false;
            const initial = String(s.name || 'S').trim().charAt(0).toUpperCase();
            return (
              <div key={s._id} className="ts-table-row spaces-cols">
                <span className="ts-sn">{idx + 1}</span>
                <div className="ts-name-cell">
                  <div className="ts-avatar">{initial}</div>
                  <div className="ts-name-text">{s.name}</div>
                </div>
                <span>
                  {s.type ? <span className="ts-tag">{s.type}</span> : <span className="text-muted small">-</span>}
                </span>
                <span className="ts-metric-cell">
                  <Users size={14} className="text-muted" />
                  {s.capacity != null ? `${s.capacity}` : '-'}
                </span>
                <span className="ts-metric-cell">
                  {s.charge != null && s.charge !== '' ? `Rs. ${s.charge}` : 'Free'}
                </span>
                <span>
                  <span className={`ts-status-pill ${isInactive ? 'inactive' : 'active'}`}>
                    <span className="ts-status-dot" />
                    {isInactive ? 'Inactive' : 'Active'}
                  </span>
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                  <button type="button" className="ts-icon-btn" onClick={() => setEditing(s)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="ts-icon-btn danger"
                    onClick={() => onDelete(s._id)}
                    aria-label={`Delete ${s.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="ts-empty-state">
              <div>{loading ? 'Loading spaces…' : 'No spaces match your filters.'}</div>
              {hasActiveFilter && !loading && (
                <button
                  type="button"
                  className="ts-icon-btn"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {filtered.length > 0 ? (
            <div className="ts-cards-grid">
              {filtered.map((s) => {
                const isInactive = s.active === false;
                return (
                  <div key={s._id} className="ts-card">
                    <div className={`ts-card-accent ${isInactive ? 'inactive' : ''}`} />
                    <div className="ts-card-top">
                      <div>
                        <h5 className="ts-card-title">{s.name}</h5>
                        <div className="ts-card-sub">{s.type || 'General Area'}</div>
                      </div>
                      <span className={`ts-status-pill ${isInactive ? 'inactive' : 'active'}`}>
                        <span className="ts-status-dot" />
                        {isInactive ? 'Inactive' : 'Active'}
                      </span>
                    </div>

                    <div className="ts-card-meta">
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Capacity</span>
                        <span className="ts-card-meta-val">{s.capacity != null ? `${s.capacity} seats` : '-'}</span>
                      </div>
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Charge</span>
                        <span className="ts-card-meta-val">
                          {s.charge != null && s.charge !== '' ? `Rs. ${s.charge}` : 'Free'}
                        </span>
                      </div>
                    </div>

                    <div className="ts-card-footer">
                      <button type="button" className="ts-icon-btn" onClick={() => setEditing(s)}>
                        <Pencil size={14} /> Edit Space
                      </button>
                      <button
                        type="button"
                        className="ts-icon-btn danger"
                        onClick={() => onDelete(s._id)}
                        aria-label={`Delete ${s.name}`}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ts-table-wrap">
              <div className="ts-empty-state">
                <div>{loading ? 'Loading spaces…' : 'No spaces match your filters.'}</div>
                {hasActiveFilter && !loading && (
                  <button
                    type="button"
                    className="ts-icon-btn"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('all');
                    }}
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <CreateSpaceModal open={showAdd} onClose={() => setShowAdd(false)} onSaved={load} />
      <EditSpaceModal open={Boolean(editing)} onClose={() => setEditing(null)} space={editing} onSaved={load} />
    </div>
  );
}

