import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, RefreshCw, Users, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import api from '../../../api/client.js';
import SupplierForm from './forms/SupplierForm.jsx';
import { ViewModeToggle } from './InventorySections.jsx';

const SuppliersTab = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [summary, setSummary] = useState({ toReceive: 0, toPay: 0, netToReceive: 0 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [viewMode, setViewMode] = useState('list');

  const MAIN_COLOR = '#fc8019';

  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/suppliers');
      setSuppliers(res.data.suppliers || []);
      setSummary(res.data.summary || { toReceive: 0, toPay: 0, netToReceive: 0 });
    } catch (err) {
      console.error('Failed to load suppliers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSuppliers(); }, []);

  const filtered = useMemo(() => {
    if (!search) return suppliers;
    const q = search.toLowerCase();
    return suppliers.filter(s =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.phone || '').includes(q) ||
      (s.email || '').toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const handleSave = async (data) => {
    try {
      if (editingSupplier) {
        await api.put(`/api/suppliers/${editingSupplier._id}`, data);
      } else {
        await api.post('/api/suppliers', data);
      }
      setShowModal(false);
      loadSuppliers();
    } catch (err) {
      alert(err?.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this supplier?')) return;
    try {
      await api.delete(`/api/suppliers/${id}`);
      loadSuppliers();
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete failed');
    }
  };

  const openAdd = () => { setEditingSupplier(null); setShowModal(true); };
  const openEdit = (s) => { setEditingSupplier(s); setShowModal(true); };

  return (
    <div className="animate-in flex flex-col gap-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'To Receive', amount: summary.toReceive, icon: ArrowDownLeft, cls: 'bg-emerald-soft' },
          { label: 'To Pay', amount: summary.toPay, icon: ArrowUpRight, cls: 'bg-red-soft' },
          { label: 'Net Balance', amount: summary.netToReceive, icon: ArrowLeftRight, cls: 'bg-amber-soft' }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="inv-supplier-kpi">
              <div className={`stat-icon ${card.cls}`}>
                <Icon size={20} />
              </div>
              <div className="stat-info">
                <div className="label">{card.label}</div>
                <div className="value">Rs {(card.amount || 0).toLocaleString()}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="search-filter-bar flex-wrap gap-2.5">
        <div className="search-input-wrapper">
          <i><Search size={16} /></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search suppliers by name, ID, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
          <button
            type="button"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors"
            onClick={loadSuppliers}
            title="Refresh suppliers"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-sm transition-all"
            onClick={openAdd}
          >
            <Plus size={14} /> Add Supplier
          </button>
        </div>
      </div>

      {/* Table or Grid */}
      {viewMode === 'list' ? (
      <div className="table-glass overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Supplier ID</th>
              <th>Supplier</th>
              <th>Phone</th>
              <th>DOB</th>
              <th>Due Amount</th>
              <th>Email</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="text-center py-10"><RefreshCw size={24} className="animate-spin mx-auto" style={{ color: MAIN_COLOR }} /></td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: `${MAIN_COLOR}15` }}>
                      <Users size={24} style={{ color: MAIN_COLOR }} />
                    </div>
                    <div className="font-bold text-slate-800">No suppliers found</div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 mt-1"
                      onClick={openAdd}
                    >
                      <Plus size={14} /> Add Your First Supplier
                    </button>
                  </div>
                </td>
              </tr>
            )}
            {!loading && filtered.map((s) => (
              <tr key={s._id}>
                <td className="font-mono text-xs font-bold text-orange-600 whitespace-nowrap">
                  {s.code || `SUP-${String(s._id || '').slice(-4).toUpperCase()}`}
                </td>
                <td className="font-bold">{s.name}</td>
                <td>{s.phone || '—'}</td>
                <td>{s.dob ? new Date(s.dob).toLocaleDateString() : '—'}</td>
                <td>
                  <span className={`font-bold ${(s.dueAmount || 0) >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    Rs {Math.abs(s.dueAmount || 0).toLocaleString()}
                    <span className="text-slate-400 font-normal ml-1.5 text-[10px] uppercase">
                      {(s.dueAmount || 0) >= 0 ? 'payable' : 'receivable'}
                    </span>
                  </span>
                </td>
                <td className="text-slate-500">{s.email || '—'}</td>
                <td>
                  <div className="flex justify-end gap-2">
                    <button type="button" className="btn-icon" onClick={() => openEdit(s)}>
                      <Edit2 size={14} />
                    </button>
                    <button type="button" className="btn-icon delete" onClick={() => handleDelete(s._id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {!loading && filtered.map((s) => (
            <div
              key={s._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-md bg-orange-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-orange-600 border border-orange-100">
                    {s.code || `SUP-${String(s._id || '').slice(-4).toUpperCase()}`}
                  </span>
                  <h4 className="mt-1.5 truncate text-sm font-extrabold text-slate-900">{s.name}</h4>
                  <p className="m-0 truncate text-xs text-slate-500">{s.phone || s.email || 'No contact info'}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                    (s.dueAmount || 0) >= 0
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  Rs {Math.abs(s.dueAmount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                <span className="uppercase font-bold">
                  {(s.dueAmount || 0) >= 0 ? 'Payable' : 'Receivable'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" className="btn-icon" onClick={() => openEdit(s)}>
                    <Edit2 size={14} />
                  </button>
                  <button type="button" className="btn-icon delete" onClick={() => handleDelete(s._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <div className="col-span-full table-glass flex flex-col items-center gap-2 py-12 text-slate-400">
              <Users size={24} className="text-slate-300" />
              <div className="font-bold text-slate-700 text-sm">No suppliers found</div>
            </div>
          )}
        </div>
      )}

      <SupplierForm
        open={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
        initialData={editingSupplier}
      />
    </div>
  );
};

export default SuppliersTab;