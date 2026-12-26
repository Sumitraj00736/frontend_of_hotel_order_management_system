import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Banknote,
  Building2,
  Hash,
  LayoutGrid,
  Loader2,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { createTable } from './tablesApi.js';
import { fetchTableTypes } from './tableTypesApi.js';
import TableTypeSelect from './TableTypeSelect.jsx';
import CreateTableTypeModal from './CreateTableTypeModal.jsx';

const inputCls =
  'w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition';

export default function CreateTableModal({ open, onClose, spaces = [], onSaved }) {
  const [tableNumber, setTableNumber] = useState('');
  const [name, setName] = useState('');
  const [spaceId, setSpaceId] = useState('');
  const [capacity, setCapacity] = useState('');
  const [charge, setCharge] = useState('');
  const [status, setStatus] = useState('available');
  const [active, setActive] = useState(true);

  const [tableTypeId, setTableTypeId] = useState('');
  const [tableTypes, setTableTypes] = useState([]);
  const [showCreateType, setShowCreateType] = useState(false);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    (async () => {
      try {
        const rows = await fetchTableTypes({ active: true });
        setTableTypes(Array.isArray(rows) ? rows : []);
      } catch {
        setTableTypes([]);
      }
    })();
  }, [open]);

  if (!open) return null;

  const resetForm = () => {
    setTableNumber('');
    setName('');
    setSpaceId('');
    setCapacity('');
    setCharge('');
    setStatus('available');
    setActive(true);
    setTableTypeId('');
    setErr('');
  };

  const handleClose = () => {
    if (saving) return;
    onClose?.();
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!tableNumber) {
      setErr('Table number is required.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      await createTable({
        tableNumber: Number(tableNumber),
        name: name.trim() || undefined,
        spaceId: spaceId || undefined,
        capacity: capacity !== '' ? Number(capacity) : undefined,
        charge: charge !== '' ? Number(charge) : undefined,
        status,
        active,
        tableTypeId: tableTypeId || undefined,
      });
      resetForm();
      onSaved?.();
      onClose?.();
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Failed to create table');
    } finally {
      setSaving(false);
    }
  };

  const previewLabel = name.trim() || (tableNumber ? `Table ${tableNumber}` : 'New Table');
  const selectedSpace = spaces.find((s) => s._id === spaceId);

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
          onClick={handleClose}
        >
          <form
            onSubmit={save}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center shrink-0">
                  <LayoutGrid size={19} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h5 className="text-base font-extrabold text-slate-900 m-0 leading-tight">
                      Add Table
                    </h5>
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200/60 text-[10px] font-bold">
                      {previewLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 m-0 mt-0.5 truncate">
                    Configure table details, seating capacity, space, and table type.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 flex items-center justify-center shrink-0 transition cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {err && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{err}</span>
                </div>
              )}

              {/* Live Summary Strip */}
              <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-slate-900 font-bold">
                  <Hash size={12} className="text-orange-500" />
                  {tableNumber ? `No. ${tableNumber}` : 'No. —'}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Building2 size={12} className="text-slate-400" />
                  {selectedSpace?.name || 'No space'}
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1">
                  <Users size={12} className="text-slate-400" />
                  {capacity ? `${capacity} seats` : 'Any capacity'}
                </span>
                {charge !== '' && (
                  <>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <Banknote size={12} />
                      Rs {Number(charge || 0).toLocaleString()}
                    </span>
                  </>
                )}
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Table Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <input
                      autoFocus
                      className={`${inputCls} pl-8`}
                      inputMode="numeric"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="e.g. 1"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Display Name <span className="text-slate-400 font-medium">(Optional)</span>
                  </label>
                  <input
                    className={inputCls}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Cabin 1, Window Booth"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Space / Area</label>
                  <div className="relative">
                    <Building2
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                    <select
                      className={`${inputCls} pl-8`}
                      value={spaceId}
                      onChange={(e) => setSpaceId(e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {spaces.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Capacity</label>
                    <div className="relative">
                      <Users
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                      <input
                        className={`${inputCls} pl-8`}
                        inputMode="numeric"
                        value={capacity}
                        onChange={(e) => setCapacity(e.target.value)}
                        placeholder="4"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">Charge (Rs)</label>
                    <div className="relative">
                      <Banknote
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      />
                      <input
                        className={`${inputCls} pl-8`}
                        inputMode="decimal"
                        value={charge}
                        onChange={(e) => setCharge(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Status & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Initial Status</label>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                    {[
                      { id: 'available', label: 'Open' },
                      { id: 'occupied', label: 'Occupied' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStatus(opt.id)}
                        className={`h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                          status === opt.id
                            ? opt.id === 'available'
                              ? 'bg-white text-emerald-700 shadow-xs'
                              : 'bg-white text-amber-700 shadow-xs'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Availability</label>
                  <div className="h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-800">
                        {active ? 'Active & bookable' : 'Hidden / inactive'}
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={active}
                        onChange={(e) => setActive(e.target.checked)}
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Table Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Table Type</label>
                <TableTypeSelect
                  value={tableTypeId}
                  options={tableTypes}
                  onChange={setTableTypeId}
                  onCreate={() => setShowCreateType(true)}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleClose}
                disabled={saving}
                className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !tableNumber}
                className="h-10 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={15} />}
                <span>{saving ? 'Saving...' : 'Save Table'}</span>
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}

      <CreateTableTypeModal
        open={showCreateType}
        onClose={() => setShowCreateType(false)}
        onCreated={(row) => {
          setTableTypes((prev) =>
            [row, ...prev].sort((a, b) => String(a.name).localeCompare(String(b.name)))
          );
          setTableTypeId(row?._id);
        }}
      />
    </>
  );
}
