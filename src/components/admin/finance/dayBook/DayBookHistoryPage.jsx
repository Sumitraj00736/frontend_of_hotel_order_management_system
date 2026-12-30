import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Calendar, RefreshCw, X } from 'lucide-react';
import DayBookHistoryTable from './DayBookHistoryTable.jsx';
import DayBookGrid from './components/DayBookGrid.jsx';
import { fetchDaybookHistory } from './dayBookApi.js';

export default function DayBookHistoryPage({ onBack }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const res = await fetchDaybookHistory(params);
      setRows(res.data || []);
    } catch (e) {
      console.error(e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  const buildSnapshotTotals = (row) => {
    if (!row?.summary) return null;
    const s = row.summary;
    const sumField = (keys, field) => keys.reduce((acc, k) => acc + Number(s[k]?.[field] || 0), 0);
    const makeGroup = (keys) => {
      const bank = sumField(keys, 'bank');
      const counter = sumField(keys, 'counter');
      const owner = sumField(keys, 'owner');
      const creditDue = sumField(keys, 'creditDue');
      return { bank, counter, owner, total: bank + counter + owner, creditDue };
    };
    const totalReceiptsBuckets = makeGroup(['netSales', 'purchaseReturn', 'paymentIn', 'income', 'balanceTransferIn']);
    const totalPaymentsBuckets = makeGroup(['purchase', 'salesReturn', 'paymentOut', 'expenses', 'balanceTransferOut']);
    const netReceiptBuckets = {
      bank: totalReceiptsBuckets.bank - totalPaymentsBuckets.bank,
      counter: totalReceiptsBuckets.counter - totalPaymentsBuckets.counter,
      owner: totalReceiptsBuckets.owner - totalPaymentsBuckets.owner,
      total: totalReceiptsBuckets.total - totalPaymentsBuckets.total,
      creditDue: totalReceiptsBuckets.creditDue - totalPaymentsBuckets.creditDue
    };
    return {
      totalReceiptsBuckets,
      totalPaymentsBuckets,
      netReceiptBuckets,
      openingBalanceBuckets: row.openingBalanceBuckets || { bank: 0, counter: 0, owner: 0, total: 0, creditDue: 0 },
      closingBalanceBuckets: row.closingBalanceBuckets || { bank: 0, counter: 0, owner: 0, total: 0, creditDue: 0 }
    };
  };

  return (
    <div className="bg-slate-50 flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-xs">
        <div className="px-4 py-2.5 sm:px-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-baseline gap-2">
                <h1 className="text-base font-bold text-slate-900 m-0">Daybook History</h1>
                <span className="text-[11px] text-slate-500 hidden sm:inline">Closed day reports</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-slate-600 bg-white border border-slate-300 rounded-lg">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-slate-500">From</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bg-transparent border-none text-slate-900 font-semibold text-[11px] focus:outline-none"
                />
                <span className="text-slate-400">–</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bg-transparent border-none text-slate-900 font-semibold text-[11px] focus:outline-none"
                />
                {(dateFrom || dateTo) && (
                  <button
                    type="button"
                    onClick={() => { setDateFrom(''); setDateTo(''); }}
                    className="text-slate-400 hover:text-slate-700"
                    title="Clear date filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={load}
                disabled={loading}
                className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 sm:p-5">
        <DayBookHistoryTable rows={rows} loading={loading} onSelectRow={setSelectedRow} />
      </main>

      {/* Closed Day Snapshot Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">
                  {selectedRow.day
                    ? `${new Date(selectedRow.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} — Day Report`
                    : 'Day Report'}
                </h3>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                  Closed by {selectedRow.closedBy?.name || selectedRow.closedBy?.email || '—'}
                  {selectedRow.remarks ? ` · Remarks: ${selectedRow.remarks}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <DayBookGrid summary={selectedRow.summary} totals={buildSnapshotTotals(selectedRow)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}