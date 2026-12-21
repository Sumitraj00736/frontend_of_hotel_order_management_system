import React, { useState, useEffect } from 'react';
import {
  Plus,
  Building2,
  MapPin,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X
} from 'lucide-react';
import api from '../../../../api/client.js';
import { setBranches } from '../../../../api/session.js';

const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all';

const BranchManagement = () => {
  const [branches, setBranchesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [subscription, setSubscription] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    timezone: 'Asia/Kathmandu'
  });

  const loadBranches = async () => {
    try {
      setLoading(true);
      const [res, subRes] = await Promise.all([
        api.get('/api/branches'),
        api.get('/api/subscription/my').catch(() => ({ data: null }))
      ]);
      setBranchesList(res.data || []);
      setBranches(res.data || []);
      setSubscription(subRes?.data || null);
    } catch (err) {
      console.error('Failed to load branches:', err);
      setError('Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Branch name is required');
      return;
    }
    setCreating(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/api/branches', formData);
      setSuccess('Branch created successfully!');
      setShowAddModal(false);
      setFormData({ name: '', address: '', timezone: 'Asia/Kathmandu' });
      loadBranches();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create branch');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Building2 size={21} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Branch Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Manage multiple locations under your organization ({branches.length}
              {subscription?.limits?.maxBranches != null
                ? ` / ${Number(subscription.limits.maxBranches) === -1 ? 'Unlimited' : subscription.limits.maxBranches}`
                : ''}{' '}
              used)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setError('');
            setShowAddModal(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm transition-all self-end sm:self-center"
        >
          <Plus size={15} /> Add New Branch
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 flex items-center justify-center">
          <Loader2 className="animate-spin text-orange-500" size={28} />
        </div>
      ) : branches.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
            <Building2 size={22} />
          </div>
          <div className="text-sm font-bold text-slate-800">No branches found</div>
          <p className="text-xs text-slate-500 m-0 max-w-sm">
            Create your first branch location to manage menus, tables, and staff separately.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {branches.map((branch) => (
            <div
              key={branch._id}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                    <Building2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900 m-0 truncate">
                      {branch.name}
                    </h3>
                    <span className="inline-block mt-0.5 text-[11px] font-mono text-slate-400 truncate max-w-full">
                      {branch.code}
                    </span>
                  </div>
                </div>
                {branch.active !== false && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                    Active
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-slate-400 shrink-0" />
                  <span className="truncate">{branch.address || 'No address provided'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-slate-400 shrink-0" />
                  <span>{branch.timezone || 'UTC'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Branch Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Building2 size={17} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 m-0">Create New Branch</h3>
                  <p className="text-xs text-slate-400 m-0">Add a new restaurant location</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateBranch} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Branch Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  className={inputCls}
                  placeholder="e.g. Downtown Branch"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Address</label>
                <input
                  type="text"
                  className={inputCls}
                  placeholder="e.g. 123 Street Name, City"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Timezone</label>
                <select
                  className={inputCls}
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                >
                  <option value="Asia/Kathmandu">Asia/Kathmandu</option>
                  <option value="Asia/Kolkata">Asia/Kolkata</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {creating ? <Loader2 className="animate-spin" size={14} /> : <Plus size={14} />}
                  <span>{creating ? 'Creating...' : 'Create Branch'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchManagement;
