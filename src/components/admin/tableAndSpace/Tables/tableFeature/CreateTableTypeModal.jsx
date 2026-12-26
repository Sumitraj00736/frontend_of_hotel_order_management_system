import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Plus, Tag, X } from 'lucide-react';
import { createTableType } from './tableTypesApi.js';

export default function CreateTableTypeModal({ open, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  if (!open) return null;

  const save = async (e) => {
    e?.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setErr('');
    try {
      const row = await createTableType({ name: name.trim() });
      onCreated?.(row);
      setName('');
      onClose?.();
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Failed to create table type');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[1400] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white border border-slate-200/80 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/70 flex items-center justify-center shrink-0">
              <Tag size={17} />
            </div>
            <div>
              <h5 className="text-sm font-extrabold text-slate-900 m-0">Create Table Type</h5>
              <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                e.g. Cabin, Room, Sofa, Rooftop, VIP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 flex items-center justify-center transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Table Type Name <span className="text-rose-500">*</span>
            </label>
            <input
              autoFocus
              className="w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cabin"
            />
          </div>

          {err && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {err}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="h-9 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Plus size={14} />}
            <span>{saving ? 'Saving...' : 'Save Type'}</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
