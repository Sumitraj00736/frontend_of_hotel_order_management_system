import React from 'react';

export default function AddOnPicker({ item, selected, onChange }) {
  const options = (item?.addOns || []).filter((row) => row && typeof row === 'object' && row._id && row.active !== false);
  if (!options.length) return null;
  const toggle = (id) => onChange(selected.includes(id)
    ? selected.filter((value) => value !== id) : [...selected, id]);

  return (
    <section className="space-y-2">
      <div>
        <h4 className="text-sm font-bold text-slate-800">Add-ons / Extras</h4>
        <p className="text-xs text-slate-500">Choose extras for this dish.</p>
      </div>
      <div className="space-y-2">
        {options.map((row) => {
          const id = String(row._id);
          const checked = selected.includes(id);
          return (
            <button type="button" key={id} aria-pressed={checked} onClick={() => toggle(id)}
              className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left ${checked ? 'border-orange-400 bg-orange-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
              <span className="text-sm font-semibold text-slate-800">{row.name}</span>
              <span className="flex items-center gap-2 shrink-0 text-xs font-bold text-orange-700">
                Rs {Number(row.price || 0).toFixed(2)} · {checked ? 'Remove' : 'Add'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
