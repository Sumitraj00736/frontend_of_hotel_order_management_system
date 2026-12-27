import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Banknote, Building2, LayoutGrid, Loader2, Save, Users, X } from 'lucide-react';
import { updateTable } from './tablesApi.js';
import { fetchTableTypes } from './tableTypesApi.js';
import TableTypeSelect from './TableTypeSelect.jsx';
import CreateTableTypeModal from './CreateTableTypeModal.jsx';

const fieldClass = 'w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition';
const labelClass = 'block text-xs font-bold text-slate-700';

export default function EditTableModal({ open, onClose, table, spaces = [], onSaved }) {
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
  const tableId = table?._id;

  useEffect(() => {
    if (!open || !tableId) return;
    setName(table?.name || '');
    setSpaceId(table?.spaceId?._id || table?.spaceId || '');
    setCapacity(table?.capacity ?? '');
    setCharge(table?.charge ?? '');
    setStatus(table?.status || 'available');
    setActive(table?.active !== false);
    setTableTypeId(table?.tableTypeId?._id || table?.tableTypeId || '');
    setErr('');
    setShowCreateType(false);
    // Keep edits intact if the same table receives a background update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tableId]);

  useEffect(() => {
    if (!open) return;
    let current = true;
    fetchTableTypes({ active: true }).then((rows) => {
      if (current) setTableTypes(Array.isArray(rows) ? rows : []);
    }).catch(() => {
      if (current) setTableTypes([]);
    });
    return () => { current = false; };
  }, [open]);

  useEffect(() => {
    if (!open || showCreateType || saving) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, showCreateType, saving, onClose]);

  if (!open || !table) return null;

  const close = () => { if (!saving) onClose?.(); };
  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setErr('');
    try {
      await updateTable(table._id, {
        name: name.trim(),
        spaceId: spaceId || null,
        capacity: capacity !== '' ? Number(capacity) : null,
        charge: charge !== '' ? Number(charge) : null,
        status,
        active,
        tableTypeId: tableTypeId || null
      });
      onSaved?.();
      onClose?.();
    } catch (error) {
      setErr(error.response?.data?.message || error.message || 'Failed to update table');
    } finally {
      setSaving(false);
    }
  };

  const selectedSpace = spaces.find((space) => String(space._id) === String(spaceId));

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
          onClick={close}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-table-title"
            onSubmit={save}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center shrink-0">
                  <LayoutGrid size={19} />
                </div>
                <div className="min-w-0">
                  <h2 id="edit-table-title" className="text-base font-extrabold text-slate-900 m-0">Edit Table</h2>
                  <p className="text-xs text-slate-500 m-0 mt-0.5">Update seating, space and availability.</p>
                </div>
              </div>
              <button type="button" onClick={close} disabled={saving} aria-label="Close edit table"
                className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 flex items-center justify-center shrink-0">
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {err && (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  <AlertCircle size={15} className="shrink-0" /> {err}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs font-semibold text-slate-600">
                <span className="text-slate-900">Table #{table.tableNumber}</span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1.5"><Building2 size={13} /> {selectedSpace?.name || (spaceId && spaceId === table.spaceId?._id ? table.spaceId.name : '') || 'Unassigned'}</span>
                <span className="text-slate-300">•</span>
                <span className={active ? 'text-emerald-700' : 'text-slate-500'}>{active ? 'Active' : 'Inactive'}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="edit-table-name" className={labelClass}>Display name</label>
                  <input id="edit-table-name" autoFocus className={fieldClass} value={name}
                    onChange={(event) => setName(event.target.value)} placeholder="e.g. Window Booth" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="edit-table-space" className={labelClass}>Space / Area</label>
                  <select id="edit-table-space" className={fieldClass} value={spaceId}
                    onChange={(event) => setSpaceId(event.target.value)}>
                    <option value="">Unassigned</option>
                    {spaces.map((space) => <option key={space._id} value={space._id}>{space.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="edit-table-capacity" className={labelClass}>Seating capacity</label>
                  <div className="relative">
                    <Users size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input id="edit-table-capacity" type="number" min="0" step="1" className={fieldClass + ' pl-9'}
                      value={capacity} onChange={(event) => setCapacity(event.target.value)} placeholder="e.g. 4" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="edit-table-charge" className={labelClass}>Charge (Rs)</label>
                  <div className="relative">
                    <Banknote size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input id="edit-table-charge" type="number" min="0" step="any" className={fieldClass + ' pl-9'}
                      value={charge} onChange={(event) => setCharge(event.target.value)} placeholder="0" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className={labelClass}>Table status</span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                    {[['available', 'Open'], ['occupied', 'Occupied']].map(([value, label]) => (
                      <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}
                        className={'h-8 rounded-lg text-xs font-bold transition ' + (status === value
                          ? (value === 'available' ? 'bg-white text-emerald-700 shadow-sm' : 'bg-white text-amber-700 shadow-sm')
                          : 'text-slate-500 hover:text-slate-700')}>{label}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className={labelClass}>Availability</span>
                  <label className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-semibold text-slate-800">{active ? 'Active & bookable' : 'Hidden / inactive'}</span>
                    <input type="checkbox" className="accent-orange-500 w-4 h-4" checked={active}
                      onChange={(event) => setActive(event.target.checked)} />
                  </label>
                </div>
              </div>
              <div className="space-y-1.5">
                <span className={labelClass}>Table type</span>
                <TableTypeSelect value={tableTypeId} options={tableTypes} onChange={setTableTypeId}
                  onCreate={() => setShowCreateType(true)} />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2.5 shrink-0">
              <button type="button" onClick={close} disabled={saving}
                className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={saving}
                className="h-10 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={15} />}
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
      <CreateTableTypeModal open={showCreateType} onClose={() => setShowCreateType(false)}
        onCreated={(row) => {
          setTableTypes((previous) => [row, ...previous].sort((a, b) => String(a.name).localeCompare(String(b.name))));
          setTableTypeId(row?._id);
        }} />
    </>
  );
}
