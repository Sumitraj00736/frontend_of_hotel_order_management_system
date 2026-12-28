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
  const [voidAudit, setVoidAudit] = useState({ count: 0, totalAmount: 0, items: [] });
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
      setVoidAudit(data.voidAudit || { count: 0, totalAmount: 0, items: [] });
      setRange({ from: data.from, to: data.to });
    } catch (e) {
      console.error(e);
      setSummary(null);
      setTotals(null);
      setVoidAudit({ count: 0, totalAmount: 0, items: [] });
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
          <div className="space-y-6">
            <DayBookGrid summary={summary} totals={totals} />
            {voidAudit?.items?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-rose-200 overflow-hidden">
                <div className="px-4 py-3 bg-rose-50/70 border-b border-rose-100 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="m-0 text-sm font-extrabold text-rose-900">
                      Voided Items Audit ({voidAudit.count})
                    </h3>
                    <p className="m-0 text-xs text-rose-700">
                      Prepared items voided during this day (billed Rs 0; inventory remains deducted)
                    </p>
                  </div>
                  <span className="rounded-full bg-white border border-rose-200 px-3 py-1 text-xs font-extrabold text-rose-700">
                    Original Value: Rs {Number(voidAudit.totalAmount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-100 text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Table / KOT</th>
                        <th className="px-4 py-2.5 text-left">Item</th>
                        <th className="px-4 py-2.5 text-center">Qty</th>
                        <th className="px-4 py-2.5 text-right">Original Value</th>
                        <th className="px-4 py-2.5 text-left">Void Reason</th>
                        <th className="px-4 py-2.5 text-left">Voided By</th>
                        <th className="px-4 py-2.5 text-left">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {voidAudit.items.map((v, i) => (
                        <tr key={`${v.orderId}-${i}`} className="hover:bg-rose-50/30">
                          <td className="px-4 py-2.5 font-bold text-slate-800">
                            {v.tableLabel} <span className="font-mono text-[10px] text-slate-400">#{v.kotNo}</span>
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">{v.itemName}</td>
                          <td className="px-4 py-2.5 text-center font-bold">{v.quantity}</td>
                          <td className="px-4 py-2.5 text-right font-bold text-rose-700">
                            Rs {Number(v.originalValue || 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 text-slate-700">{v.voidReason}</td>
                          <td className="px-4 py-2.5 font-semibold text-slate-700">{v.voidedByName}</td>
                          <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                            {v.voidedAt ? new Date(v.voidedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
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