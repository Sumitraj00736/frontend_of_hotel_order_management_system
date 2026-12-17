import React, { useState } from 'react';
import { Award, Plus, Calendar, TrendingUp, FileText, AlertCircle, UserRound } from 'lucide-react';

const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all';

const AdminPromotionTimeline = ({ user, promotions = [], onAdd }) => {
  const [form, setForm] = useState({ title: '', amount: '', effectiveDate: '', note: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Promotion title is required.');
      return;
    }
    if (!form.effectiveDate) {
      setError('Effective date is required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onAdd?.(user?._id, {
        title: form.title.trim(),
        amount: form.amount !== '' ? Number(form.amount) : undefined,
        effectiveDate: form.effectiveDate,
        note: form.note.trim()
      });
      setForm({ title: '', amount: '', effectiveDate: '', note: '' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Award size={18} />
          </div>
          <div>
            <h5 className="text-sm sm:text-base font-extrabold text-slate-900 m-0">
              Promotion Timeline
            </h5>
            <p className="text-xs text-slate-500 m-0 flex items-center gap-1.5 mt-0.5">
              <UserRound size={12} />
              <span>{user?.name || 'Staff Member'}</span>
              {user?.role && (
                <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[10px] font-bold uppercase">
                  {user.role}
                </span>
              )}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600">
          {promotions.length} {promotions.length === 1 ? 'milestone' : 'milestones'}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4 flex flex-col gap-3.5"
        >
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Record New Promotion / Hike
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Promotion Title <span className="text-rose-500">*</span>
              </label>
              <input
                className={inputCls}
                placeholder="e.g. Senior Waiter, Floor Captain"
                value={form.title}
                onChange={(e) => {
                  if (error) setError('');
                  setForm({ ...form, title: e.target.value });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Salary Hike Amount (NPR)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  NPR
                </span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={`${inputCls} pl-11`}
                  placeholder="0"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Effective Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  className={`${inputCls} pl-9`}
                  value={form.effectiveDate}
                  onChange={(e) => {
                    if (error) setError('');
                    setForm({ ...form, effectiveDate: e.target.value });
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Note</label>
              <div className="relative">
                <FileText size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  className={`${inputCls} pl-9`}
                  placeholder="Performance note or remarks"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 px-5 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition-all w-full sm:w-auto"
            >
              <Plus size={15} />
              <span>{saving ? 'Adding...' : 'Add Promotion'}</span>
            </button>
          </div>
        </form>

        {/* Timeline */}
        {promotions.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center gap-2 text-slate-400">
            <Award size={28} className="opacity-40 text-orange-500" />
            <div className="text-sm font-bold text-slate-700">No promotions yet</div>
            <p className="text-xs text-slate-500 m-0">
              Use the form above to log promotions or salary increments.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 flex flex-col gap-3.5">
            <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-200" />
            {promotions.map((promo, index) => (
              <div key={promo._id || index} className="relative">
                <div className="absolute -left-[22px] top-4 w-3.5 h-3.5 rounded-full bg-orange-500 border-2 border-orange-100 z-10" />
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h6 className="m-0 text-sm font-extrabold text-slate-900">{promo.title}</h6>
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-[11px] font-bold">
                      {promo.effectiveDate ? new Date(promo.effectiveDate).toLocaleDateString() : '—'}
                    </span>
                  </div>

                  {promo.amount !== undefined && promo.amount !== null && promo.amount !== '' && (
                    <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                      <TrendingUp size={13} />
                      <span>Hike: +NPR {Number(promo.amount).toLocaleString()}</span>
                    </div>
                  )}

                  {promo.note && (
                    <p className="mt-2 mb-0 text-xs text-slate-600 leading-relaxed">
                      “{promo.note}”
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPromotionTimeline;
