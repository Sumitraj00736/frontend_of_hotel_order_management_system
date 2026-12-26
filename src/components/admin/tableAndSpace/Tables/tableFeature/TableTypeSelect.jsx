import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Tag, X } from 'lucide-react';

export default function TableTypeSelect({ value, options = [], onChange, onCreate }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return options;
    return options.filter((o) => String(o.name || '').toLowerCase().includes(s));
  }, [q, options]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden">
      <div className="p-2.5 border-b border-slate-200/80 bg-white flex items-center gap-2">
        <div className="relative flex-1 flex items-center">
          <Search size={14} className="absolute left-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50/80 pl-8 pr-8 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100 transition"
            placeholder="Search table types..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              className="absolute right-2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="h-9 px-3 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200/80 text-xs font-bold inline-flex items-center gap-1 shrink-0 transition cursor-pointer"
        >
          <Plus size={13} />
          New Type
        </button>
      </div>

      <div className="max-h-44 overflow-y-auto p-2.5">
        {filtered.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {filtered.map((t) => {
              const selected = value === t._id;
              return (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => onChange?.(selected ? '' : t._id)}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    selected
                      ? 'bg-orange-50 border-orange-300 text-orange-700 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-orange-500 text-white'
                        : 'border border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check size={10} strokeWidth={3} />}
                  </span>
                  <Tag size={12} className={selected ? 'text-orange-500' : 'text-slate-400'} />
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-5 text-center text-xs font-medium text-slate-400">
            No table types match your search.
          </div>
        )}
      </div>
    </div>
  );
}
