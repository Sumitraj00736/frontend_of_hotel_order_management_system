import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Plus,
  UtensilsCrossed,
  LayoutGrid,
  List,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  MapPin,
  Eye,
  Pencil,
  Trash2
} from 'lucide-react';
import { freeTable, moveToTrash } from './tablesApi.js';
import CreateTableModal from './CreateTableModal.jsx';
import EditTableModal from './EditTableModal.jsx';
import ViewTableModal from './ViewTableModal.jsx';
import TableRowMenu from './TableRowMenu.jsx';
import api from '../../../../../api/client.js';

const buildStats = (rows) => {
  const total = rows.length;
  const active = rows.filter((t) => t.active !== false).length;
  const occupied = rows.filter((t) => t.status === 'occupied').length;
  const byType = new Map();
  rows.forEach((t) => {
    const k = t.tableTypeId?.name || t.type || 'Table';
    byType.set(k, (byType.get(k) || 0) + 1);
  });
  const mostUsed = [...byType.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
  return { total, active, occupied, mostUsed };
};

export default function TablesPage({ tables: rows = [], spaces = [], reload }) {
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [spaceFilter, setSpaceFilter] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [showAdd, setShowAdd] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [qrMeta, setQrMeta] = useState(null);

  const spacesById = useMemo(
    () => new Map(spaces.map((space) => [String(space._id), space])),
    [spaces]
  );
  const getSpaceName = (table) => {
    const id = table.spaceId?._id || table.spaceId;
    return spacesById.get(String(id))?.name || table.spaceId?.name || '';
  };

  const load = async () => {
    setLoading(true);
    try {
      await reload?.();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    api.get('/api/qr-codes').then(({ data }) => {
      if (mounted) setQrMeta(data || null);
    }).catch((error) => console.error('Could not load QR metadata:', error));
    return () => { mounted = false; };
  }, []);

  const counts = useMemo(() => {
    return {
      all: rows.length,
      open: rows.filter((t) => t.status !== 'occupied' && t.active !== false).length,
      occupied: rows.filter((t) => t.status === 'occupied').length,
      inactive: rows.filter((t) => t.active === false).length
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((t) => {
      if (statusFilter === 'open' && (t.status === 'occupied' || t.active === false)) return false;
      if (statusFilter === 'occupied' && t.status !== 'occupied') return false;
      if (statusFilter === 'inactive' && t.active !== false) return false;
      if (spaceFilter !== 'all') {
        const sid = t.spaceId?._id || t.spaceId || '';
        if (String(sid) !== String(spaceFilter)) return false;
      }
      if (!q) return true;
      const name = (t.name || `Table ${t.tableNumber}`).toLowerCase();
      const type = (t.tableTypeId?.name || t.type || '').toLowerCase();
      const space = getSpaceName(t).toLowerCase();
      const num = String(t.tableNumber || '').toLowerCase();
      return name.includes(q) || type.includes(q) || space.includes(q) || num.includes(q);
    });
  }, [rows, search, statusFilter, spaceFilter, spacesById]);

  const stats = useMemo(() => buildStats(rows), [rows]);

  const handleTrash = async (t) => {
    if (!window.confirm('Move this table to trash?')) return;
    await moveToTrash(t._id);
    await load();
  };

  const handleFree = async (t) => {
    await freeTable(t._id);
    await load();
  };

  const hasActiveFilter = Boolean(search.trim() || statusFilter !== 'all' || spaceFilter !== 'all');

  return (
    <div className="ts-panel">
      <div className="ts-header">
        <div className="ts-header-left">
          <div className="ts-header-icon">
            <UtensilsCrossed size={22} />
          </div>
          <div>
            <h4 className="ts-header-title">Tables</h4>
            <p className="ts-header-sub">Manage dining tables, cabins, seating capacity, and space assignments</p>
          </div>
        </div>
        <div className="ts-header-actions">
          <div className="ts-search-wrap">
            <Search size={16} className="ts-search-icon" />
            <input
              className="ts-search-input"
              placeholder="Search table, type, or space..."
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
            Add Table
          </button>
        </div>
      </div>

      <div className="ts-stats-grid">
        <div className="ts-stat-card">
          <div className="ts-stat-icon orange">
            <LayoutGrid size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Total Tables</span>
            <span className="ts-stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon emerald">
            <CheckCircle2 size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Active Tables</span>
            <span className="ts-stat-value">{stats.active}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon amber">
            <Clock size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Occupied Now</span>
            <span className="ts-stat-value">{stats.occupied}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon indigo">
            <Sparkles size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Most Used Type</span>
            <span className="ts-stat-value">{stats.mostUsed}</span>
          </div>
        </div>
      </div>

      <div className="ts-toolbar">
        <div className="ts-toolbar-left">
          <div className="ts-filter-pills">
            {[
              { key: 'all', label: 'All', count: counts.all },
              { key: 'open', label: 'Open', count: counts.open },
              { key: 'occupied', label: 'Occupied', count: counts.occupied },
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

          <select
            className="ts-select"
            value={spaceFilter}
            onChange={(e) => setSpaceFilter(e.target.value)}
            aria-label="Filter by space"
          >
            <option value="all">All Spaces</option>
            {spaces.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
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
          <div className="ts-table-head">
            <span>SN</span>
            <span>Table Name</span>
            <span>Type</span>
            <span>Space</span>
            <span>Capacity</span>
            <span>Charge</span>
            <span>Status</span>
            <span>Availability</span>
            <span style={{ textAlign: 'right' }}>Actions</span>
          </div>
          {filtered.map((t, idx) => {
            const isOccupied = t.status === 'occupied';
            const isInactive = t.active === false;
            const tableName = t.name || `Table ${t.tableNumber}`;
            const typeName = t.tableTypeId?.name || t.type || 'Table';
            return (
              <div key={t._id} className="ts-table-row">
                <span className="ts-sn">{idx + 1}</span>
                <div className="ts-name-cell">
                  <div className={`ts-avatar ${isOccupied ? 'occupied' : ''}`}>
                    {t.tableNumber ?? idx + 1}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="ts-name-text">{tableName}</div>
                    {t.tableNumber != null && t.name && (
                      <div className="ts-name-sub">#{t.tableNumber}</div>
                    )}
                  </div>
                </div>
                <span>
                  <span className="ts-tag">{typeName}</span>
                </span>
                <span>
                  {getSpaceName(t) ? (
                    <span className="ts-tag">
                      <MapPin size={12} />
                      {getSpaceName(t)}
                    </span>
                  ) : (
                    <span className="text-muted small">-</span>
                  )}
                </span>
                <span className="ts-metric-cell">
                  <Users size={14} className="text-muted" />
                  {t.capacity != null ? `${t.capacity}` : '-'}
                </span>
                <span className="ts-metric-cell">
                  {t.charge != null && t.charge !== '' ? `Rs. ${t.charge}` : '-'}
                </span>
                <span>
                  <span className={`ts-status-pill ${isOccupied ? 'occupied' : 'open'}`}>
                    <span className="ts-status-dot" />
                    {isOccupied ? 'Occupied' : 'Open'}
                  </span>
                </span>
                <span>
                  <span className={`ts-status-pill ${isInactive ? 'inactive' : 'active'}`}>
                    <span className="ts-status-dot" />
                    {isInactive ? 'Inactive' : 'Active'}
                  </span>
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <TableRowMenu
                    isOccupied={isOccupied}
                    onView={() => setViewing(t)}
                    onEdit={() => setEditing(t)}
                    onFree={() => handleFree(t)}
                    onTrash={() => handleTrash(t)}
                  />
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="ts-empty-state">
              <div>{loading ? 'Loading tables…' : 'No tables match your filters.'}</div>
              {hasActiveFilter && !loading && (
                <button
                  type="button"
                  className="ts-icon-btn"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setSpaceFilter('all');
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
              {filtered.map((t) => {
                const isOccupied = t.status === 'occupied';
                const isInactive = t.active === false;
                const tableName = t.name || `Table ${t.tableNumber}`;
                const typeName = t.tableTypeId?.name || t.type || 'Table';
                return (
                  <div key={t._id} className="ts-card">
                    <div className={`ts-card-accent ${isInactive ? 'inactive' : isOccupied ? 'occupied' : ''}`} />
                    <div className="ts-card-top">
                      <div>
                        <h5 className="ts-card-title">{tableName}</h5>
                        <div className="ts-card-sub">
                          {typeName} {t.tableNumber != null ? `• #${t.tableNumber}` : ''}
                        </div>
                      </div>
                      <span className={`ts-status-pill ${isOccupied ? 'occupied' : 'open'}`}>
                        <span className="ts-status-dot" />
                        {isOccupied ? 'Occupied' : 'Open'}
                      </span>
                    </div>

                    <div className="ts-card-meta">
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Space</span>
                        <span className="ts-card-meta-val">{getSpaceName(t) || 'Unassigned'}</span>
                      </div>
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Capacity</span>
                        <span className="ts-card-meta-val">{t.capacity != null ? `${t.capacity} seats` : '-'}</span>
                      </div>
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Charge</span>
                        <span className="ts-card-meta-val">
                          {t.charge != null && t.charge !== '' ? `Rs. ${t.charge}` : 'Free'}
                        </span>
                      </div>
                      <div className="ts-card-meta-item">
                        <span className="ts-card-meta-label">Availability</span>
                        <span className="ts-card-meta-val">{isInactive ? 'Inactive' : 'Active'}</span>
                      </div>
                    </div>

                    <div className="ts-card-footer">
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="ts-icon-btn" onClick={() => setViewing(t)}>
                          <Eye size={14} /> View
                        </button>
                        <button type="button" className="ts-icon-btn" onClick={() => setEditing(t)}>
                          <Pencil size={14} /> Edit
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {isOccupied && (
                          <button
                            type="button"
                            className="ts-icon-btn success"
                            onClick={() => handleFree(t)}
                            title="Mark table as open"
                          >
                            <CheckCircle2 size={14} /> Free
                          </button>
                        )}
                        <button
                          type="button"
                          className="ts-icon-btn danger"
                          onClick={() => handleTrash(t)}
                          aria-label="Move to trash"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ts-table-wrap">
              <div className="ts-empty-state">
                <div>{loading ? 'Loading tables…' : 'No tables match your filters.'}</div>
                {hasActiveFilter && !loading && (
                  <button
                    type="button"
                    className="ts-icon-btn"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('all');
                      setSpaceFilter('all');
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

      <CreateTableModal open={showAdd} onClose={() => setShowAdd(false)} spaces={spaces} onSaved={load} />
      <EditTableModal open={Boolean(editing)} onClose={() => setEditing(null)} table={editing} spaces={spaces} onSaved={load} />
      <ViewTableModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        table={viewing}
        qrMeta={qrMeta}
        onEdit={() => {
          setEditing(viewing);
          setViewing(null);
        }}
      />
    </div>
  );
}

