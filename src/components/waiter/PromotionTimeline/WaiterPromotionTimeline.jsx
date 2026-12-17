import React from 'react';
import { Award, TrendingUp } from 'lucide-react';

const WaiterPromotionTimeline = ({ promotions = [] }) => (
  <div className="w-full">
    <div className="flex items-center justify-between gap-2 mb-4">
      <h5 className="text-sm sm:text-base font-extrabold text-slate-900 m-0">Career Timeline</h5>
      <span className="text-xs font-semibold text-slate-400">
        {promotions.length} {promotions.length === 1 ? 'milestone' : 'milestones'}
      </span>
    </div>

    {promotions.length === 0 ? (
      <div className="flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-slate-400">
        <Award size={40} className="opacity-40 mb-3 text-orange-500" />
        <div className="text-sm font-bold text-slate-700">No Promotions Yet</div>
        <p className="text-xs text-slate-500 m-0 mt-1 max-w-xs">
          Keep up the great work and your career progress will appear here.
        </p>
      </div>
    ) : (
      <div className="relative pl-6 flex flex-col gap-4">
        <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-200" />
        {promotions.map((promo, index) => (
          <div key={index} className="relative">
            <div className="absolute -left-[22px] top-4 w-3.5 h-3.5 rounded-full bg-orange-500 border-2 border-orange-100 z-10" />
            <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h6 className="m-0 font-bold text-slate-900 text-sm">{promo.title}</h6>
                <span className="text-[11px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                  {new Date(promo.effectiveDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                </span>
              </div>
              {promo.amount !== undefined && (
                <div className="inline-flex items-center gap-1.5 text-emerald-600 font-bold text-xs mt-1">
                  <TrendingUp size={14} />
                  Salary Hike: +NPR {Number(promo.amount).toLocaleString()}
                </div>
              )}
              {promo.note && (
                <p className="mt-2 mb-0 text-xs text-slate-500 leading-relaxed">"{promo.note}"</p>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default WaiterPromotionTimeline;
