import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, MoreHorizontal } from 'lucide-react';
import { fetchFinanceDashboard, fetchTransactions } from './transactionsApi.js';

// Modular Components
import SectionHeader from '../shared/SectionHeader.jsx';
import TransactionKpiGrid from './components/TransactionKpiGrid.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import TransactionPagination from './components/TransactionPagination.jsx';

const TX_COLUMNS = [
  ['status', 'Status'],
  ['entryDate', 'Date'],
  ['txnNo', 'Ref'],
  ['particular', 'Particular'],
  ['txnType', 'Type'],
  ['parties', 'Parties'],
  ['paymentMode', 'PMT Mode'],
  ['amount', 'Amount'],
  ['entryBy', 'Entry By']
];

const TX_CARDS = [
  ['sales', 'Sales'],
  ['purchase', 'Purchase'],
  ['income', 'Income'],
  ['expenses', 'Expenses'],
  ['paymentIn', 'Payment In'],
  ['paymentOut', 'Payment Out']
];

function TransactionsOptionsMenu({
  onExport,
  exporting,
  disabled,
  columns,
  visibleCols,
  onToggleCol,
  cards,
  visibleCards,
  onToggleCard
}) {
  const [open, setOpen] = useState(false);
  const [colsOpen, setColsOpen] = useState(true);
  const [cardsOpen, setCardsOpen] = useState(true);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (root.current && !root.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={
          'inline-flex h-9 items-center gap-1.5 rounded border px-3 text-xs font-bold transition ' +
          (open
            ? 'border-orange-300 bg-orange-50 text-orange-700'
            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')
        }
      >
        <MoreHorizontal size={15} />
        <span className="hidden sm:inline">Options</span>
        <ChevronDown size={13} className={'transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-md border border-slate-200 bg-white p-2.5 shadow-md space-y-1.5">
          <button
            type="button"
            onClick={() => {
              onExport();
              setOpen(false);
            }}
            disabled={exporting || disabled}
            className="flex w-full items-center gap-2 rounded bg-orange-50 px-3 py-2 text-left text-xs font-bold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50"
          >
            <Download size={14} />
            {exporting ? 'Exporting Excel/CSV...' : 'Export filtered CSV'}
          </button>

          <div className="rounded border border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setColsOpen((v) => !v)}
              aria-expanded={colsOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-slate-700 hover:text-orange-700"
            >
              <span>Columns</span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                {visibleCols.length}/{columns.length}
                <ChevronDown size={13} className={'transition-transform ' + (colsOpen ? 'rotate-180' : '')} />
              </span>
            </button>
            {colsOpen && (
              <div className="max-h-48 overflow-y-auto border-t border-slate-200 bg-white p-1.5 space-y-0.5">
                {columns.map(([id, label]) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-orange-50/60"
                  >
                    <input
                      type="checkbox"
                      className="accent-orange-600"
                      checked={visibleCols.includes(id)}
                      onChange={() => onToggleCol(id)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="rounded border border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setCardsOpen((v) => !v)}
              aria-expanded={cardsOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-slate-700 hover:text-orange-700"
            >
              <span>Overview cards</span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                {visibleCards.length}/{cards.length}
                <ChevronDown size={13} className={'transition-transform ' + (cardsOpen ? 'rotate-180' : '')} />
              </span>
            </button>
            {cardsOpen && (
              <div className="border-t border-slate-200 bg-white p-1.5 space-y-0.5">
                {cards.map(([id, label]) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-orange-50/60"
                  >
                    <input
                      type="checkbox"
                      className="accent-orange-600"
                      checked={visibleCards.includes(id)}
                      onChange={() => onToggleCard(id)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TransactionsPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [kpis, setKpis] = useState(null);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [visibleCols, setVisibleCols] = useState(() => TX_COLUMNS.map(([id]) => id));
  const [visibleCards, setVisibleCards] = useState(() => TX_CARDS.map(([id]) => id));

  const toggleCol = (id) => {
    setVisibleCols((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((c) => c !== id) : prev) : [...prev, id]
    );
  };

  const toggleCard = (id) => {
    setVisibleCards((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rangeParams =
        dateFrom || dateTo
          ? { ...(dateFrom ? { dateFrom } : {}), ...(dateTo ? { dateTo } : {}) }
          : {};
      const [dash, tx] = await Promise.all([
        fetchFinanceDashboard(rangeParams),
        fetchTransactions({ ...rangeParams, page, limit })
      ]);
      setKpis(dash.kpis || null);
      setRows(tx.data || []);
      setTotal(tx.total || 0);
    } catch (e) {
      console.error(e);
      setKpis(null);
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, page, limit]);

  useEffect(() => {
    setPage(1);
  }, [dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const rangeParams =
        dateFrom || dateTo
          ? { ...(dateFrom ? { dateFrom } : {}), ...(dateTo ? { dateTo } : {}) }
          : {};
      const tx = await fetchTransactions({ ...rangeParams, page: 1, limit: 1000 });
      const exportRows = tx?.data || rows || [];
      const activeCols = TX_COLUMNS.filter(([id]) => visibleCols.includes(id));
      const headers = activeCols.map(([, label]) => label);
      const lines = exportRows.map((row) =>
        activeCols.map(([id]) => {
          if (id === 'entryDate') return row.entryDate ? new Date(row.entryDate).toLocaleDateString() : '';
          if (id === 'amount') return Number(row.amount || 0);
          return row[id] ?? '';
        })
      );
      const csv = [headers, ...lines]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transactions-${dateFrom || 'all'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export transactions failed:', e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="bg-slate-50 flex flex-col">
      {/* Header */}
      <SectionHeader
        title="Transactions"
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onRefresh={load}
        loading={loading}
      >
        <TransactionsOptionsMenu
          onExport={handleExport}
          exporting={exporting}
          disabled={loading}
          columns={TX_COLUMNS}
          visibleCols={visibleCols}
          onToggleCol={toggleCol}
          cards={TX_CARDS}
          visibleCards={visibleCards}
          onToggleCard={toggleCard}
        />
      </SectionHeader>

      {/* Main Content */}
      <main className="p-4 md:p-6">
        {/* KPI Grid */}
        {visibleCards.length > 0 && (
          <section className="mb-5">
            <h2 className="text-base font-bold text-slate-900 mb-3">Financial Overview</h2>
            <TransactionKpiGrid kpis={kpis} loading={loading} visibleCards={visibleCards} />
          </section>
        )}

        {/* Transaction Table */}
        <section className="bg-white rounded-md border border-slate-200">
          <TransactionTable rows={rows} loading={loading} visibleCols={visibleCols} />

          {/* Pagination */}
          <TransactionPagination
            page={page}
            limit={limit}
            total={total}
            rowsCount={rows.length}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => p + 1)}
          />
        </section>
      </main>
    </div>
  );
}