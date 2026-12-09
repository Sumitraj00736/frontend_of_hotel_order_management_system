import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit2, Trash2, RefreshCw, Users, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import api from '../../../api/client.js';
import SupplierFormModal from './SupplierFormModal.jsx';

const SuppliersTab = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [summary, setSummary] = useState({ toReceive: 0, toPay: 0, netToReceive: 0 });
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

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
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <i><Search size={16} /></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search suppliers by name, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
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

      {/* Table */}
      <div className="table-glass overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>SN</th>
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
            {!loading && filtered.map((s, idx) => (
              <tr key={s._id}>
                <td className="text-slate-400 font-semibold">{idx + 1}</td>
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

      <SupplierFormModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
        initialData={editingSupplier}
        themeColor={MAIN_COLOR}
      />
    </div>
  );
};

export default SuppliersTab;