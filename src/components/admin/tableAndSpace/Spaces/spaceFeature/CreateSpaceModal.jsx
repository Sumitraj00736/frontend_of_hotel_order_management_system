import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Banknote,
  Building2,
  Loader2,
  Plus,
  Save,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { createSpace, updateSpace } from './spacesApi.js';

const inputCls =
  'w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition';

const SPACE_TYPE_SUGGESTIONS = ['Dining Hall', 'Cabin', 'VIP', 'Rooftop', 'Outdoor', 'Terrace'];

export default function CreateSpaceModal({ open, onClose, onSaved, space = null }) {
  const isEdit = Boolean(space?._id);

  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [capacity, setCapacity] = useState('');
  const [charge, setCharge] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    if (space) {
      setName(space.name || '');
      setType(space.type || '');
      setCapacity(space.capacity ?? '');
      setCharge(space.charge ?? '');
      setActive(space.active !== false);
    } else {
      setName('');
      setType('');
      setCapacity('');
      setCharge('');
      setActive(true);
    }
  }, [open, space]);

  if (!open) return null;

  const handleClose = () => {
    if (saving) return;
    onClose?.();
  };

  const save = async (e) => {
    e?.preventDefault();
    if (!name.trim()) {
      setErr('Space name is required.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      const payload = {
        name: name.trim(),
        type: type.trim(),
        capacity: capacity !== '' ? Number(capacity) : undefined,
        charge: charge !== '' ? Number(charge) : undefined,
        ...(isEdit ? { active } : {}),
      };
      if (isEdit) {
        await updateSpace(space._id, payload);
      } else {
        await createSpace(payload);
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      setErr(
        e?.response?.data?.message ||
          e.message ||
          (isEdit ? 'Failed to update space' : 'Failed to create space')
      );
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1300] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      onClick={handleClose}
    >
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-2xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center shrink-0">
              <Building2 size={19} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h5 className="text-base font-extrabold text-slate-900 m-0 leading-tight">
                  {isEdit ? 'Edit Space' : 'Add Space'}
                </h5>
                {name.trim() && (
                  <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200/60 text-[10px] font-bold">
                    {name.trim()}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 m-0 mt-0.5 truncate">
                {isEdit
                  ? 'Update space details, capacity, charge, and availability.'
                  : 'Create a dining area such as Cabin, VIP, Rooftop, or Terrace.'}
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {err && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{err}</span>
            </div>
          )}

          {/* Live Summary Strip */}
          <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5 text-slate-900 font-bold">
              <Building2 size={12} className="text-orange-500" />
              {name.trim() || 'New Space'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Tag size={12} className="text-slate-400" />
              {type.trim() || 'No type'}
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Users size={12} className="text-slate-400" />
              {capacity !== '' ? `${capacity} guests` : 'Any capacity'}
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

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Space Name <span className="text-rose-500">*</span>
            </label>
            <input
              autoFocus
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ground Floor Hall, Rooftop A"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">Type</label>
            <div className="relative">
              <Tag
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                className={`${inputCls} pl-8`}
                value={type}
                onChange={(e) => setType(e.target.value)}
                placeholder="e.g. Cabin, VIP, Rooftop"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SPACE_TYPE_SUGGESTIONS.map((preset) => {
                const selected = type.trim().toLowerCase() === preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setType(selected ? '' : preset)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                      selected
                        ? 'bg-orange-50 border-orange-300 text-orange-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  placeholder="e.g. 20"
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

          {isEdit && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Availability</label>
              <div className="h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  {active ? 'Active (available for table assignments)' : 'Inactive (hidden)'}
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  <div className="w-10 h-5 bg-rose-500 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-emerald-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                </label>
              </div>
            </div>
          )}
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
            disabled={saving || !name.trim()}
            className="h-10 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : isEdit ? (
              <Save size={15} />
            ) : (
              <Plus size={15} />
            )}
            <span>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Space'}</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
