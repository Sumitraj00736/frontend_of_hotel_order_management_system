import React from 'react';

const DayBookHeader = ({ title = 'Day Book', subtitle = 'Daily financial summary', children }) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-xs">
      <div className="px-4 py-2.5 sm:px-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="min-w-0 flex items-baseline gap-2.5">
            <h1 className="text-base font-bold text-slate-900 m-0">{title}</h1>
            <span className="text-[11px] text-slate-500 hidden sm:inline">{subtitle}</span>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
            {children}
          </div>
        </div>
      </div>
    </header>
  );
};

export default DayBookHeader;