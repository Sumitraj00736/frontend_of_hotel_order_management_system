import React from 'react';
import { Calendar } from 'lucide-react';

const DayBookHeader = ({ title = 'Day Book', subtitle = 'Finance / Day Book', children }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{title}</h1>
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4" />
              <span>{subtitle.includes('Day') && 'Daily financial summary'}</span>
            </div>
            <div className="flex items-center gap-2">
              {children}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DayBookHeader;