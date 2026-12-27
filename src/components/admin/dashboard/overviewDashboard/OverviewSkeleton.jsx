import React from 'react';

const Bar = ({ className = '', style }) => <div style={style} className={`rounded-md bg-slate-200/80 ${className}`} />;

export const KpiSkeleton = () => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" role="status" aria-label="Loading dashboard totals">
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="rounded-2xl border border-slate-100 bg-white p-5 flex flex-col gap-4 animate-pulse motion-reduce:animate-none" aria-hidden="true">
        <Bar className="h-5 w-24" />
        <Bar className="h-7 w-28" />
        <Bar className="h-3 w-20" />
      </div>
    ))}
  </div>
);

export const ChartsSkeleton = () => (
  <div role="status" aria-label="Loading dashboard charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse motion-reduce:animate-none">
    <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4" aria-hidden="true">
      <Bar className="h-5 w-36" />
      <Bar className="h-3 w-44" />
      <div className="flex h-48 items-end gap-4 px-4 pt-4">
        {[65, 85, 45, 58, 32].map((height, i) => <Bar key={i} className="flex-1" style={{ height: `${height}%` }} />)}
      </div>
      <Bar className="h-3 w-full" />
    </div>
    <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4" aria-hidden="true">
      <Bar className="h-5 w-36" />
      <Bar className="h-3 w-32" />
      <div className="flex items-center gap-6 py-6">
        <div className="h-24 w-24 rounded-full border-[14px] border-slate-200" />
        <div className="space-y-3"><Bar className="h-3 w-24" /><Bar className="h-3 w-20" /><Bar className="h-3 w-28" /></div>
      </div>
      <Bar className="h-12 w-full" />
    </div>
  </div>
);
