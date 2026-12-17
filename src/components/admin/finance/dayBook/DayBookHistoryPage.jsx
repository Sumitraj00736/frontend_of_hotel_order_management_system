import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, ChevronDown } from 'lucide-react';
import DayBookHistoryTable from './DayBookHistoryTable.jsx';
import { fetchDaybookHistory } from './dayBookApi.js';

export default function DayBookHistoryPage({ onBack }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchDaybookHistory({ limit: 100 });
        if (!cancelled) setRows(res.data || []);
      } catch (e) {
        console.error(e);
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Day Book</span>
            </button>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">Daybook History</h1>
              <p className="text-sm text-slate-500">View past daybook entries</p>
            </div>

            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                <Calendar className="w-4 h-4" />
                Filter Date
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 mb-4" />
            <p className="text-slate-600">Loading daybook history...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-2">📅</div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">No History</h3>
            <p className="text-slate-500">No daybook history found.</p>
          </div>
        ) : (
          <DayBookHistoryTable rows={rows} />
        )}
      </main>
    </div>
  );
}