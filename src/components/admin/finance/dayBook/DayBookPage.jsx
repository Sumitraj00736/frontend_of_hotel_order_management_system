import React, { useCallback, useEffect, useState } from 'react';
import { fetchDaybookSummary } from './dayBookApi.js';
import { Calendar, RefreshCw, BookOpen, FileDown } from 'lucide-react';

// Components
import DayBookHeader from './components/DayBookHeader.jsx';
import DayBookToolbar from './components/DayBookToolbar.jsx';
import DayBookGrid from './components/DayBookGrid.jsx';
import DayBookSalesModal from './components/DayBookSalesModal.jsx';
import DayBookReportModal from './DayBookReportModal.jsx';

function todayInput() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export default function DayBookPage({ onNavigateHistory }) {
  const [dayValue, setDayValue] = useState(todayInput);
  const [summary, setSummary] = useState(null);
  const [totals, setTotals] = useState(null);
  const [range, setRange] = useState({ from: null, to: null });
  const [loading, setLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [showSalesSummary, setShowSalesSummary] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDaybookSummary(dayValue);
      setSummary(data.summary);
      setTotals(data.totals);
      setRange({ from: data.from, to: data.to });
    } catch (e) {
      console.error(e);
      setSummary(null);
      setTotals(null);
    } finally {
      setLoading(false);
    }
  }, [dayValue]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = () => {
    const params = new URLSearchParams({ date: dayValue, format: 'csv' }).toString();
    window.open(`/api/daybook?${params}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <DayBookHeader>
        <DayBookToolbar
          dayValue={dayValue}
          onDayChange={setDayValue}
          onSalesSummary={() => setShowSalesSummary(true)}
          onCloseDay={() => setShowReport(true)}
          onHistory={() => onNavigateHistory?.()}
          loading={loading}
        />
        <div className="flex items-center gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </DayBookHeader>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 mb-4" />
            <p className="text-slate-600">Loading daybook summary...</p>
          </div>
        ) : (
          <DayBookGrid summary={summary} totals={totals} />
        )}
      </main>

      {/* Modals */}
      <DayBookSalesModal
        open={showSalesSummary}
        onClose={() => setShowSalesSummary(false)}
        netSales={summary?.netSales}
      />
      <DayBookReportModal
        open={showReport}
        onClose={() => setShowReport(false)}
        rowSummary={summary}
        rangeFrom={range.from}
        rangeTo={range.to}
        totals={totals}
        dayValue={dayValue}
        onSaved={load}
      />
    </div>
  );
}