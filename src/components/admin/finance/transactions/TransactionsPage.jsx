import React, { useCallback, useEffect, useState } from 'react';
import { fetchFinanceDashboard, fetchTransactions } from './transactionsApi.js';

// Modular Components
import SectionHeader from '../shared/SectionHeader.jsx';
import TransactionKpiGrid from './components/TransactionKpiGrid.jsx';
import TransactionTable from './components/TransactionTable.jsx';
import TransactionPagination from './components/TransactionPagination.jsx';

export default function TransactionsPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [kpis, setKpis] = useState(null);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <SectionHeader
        title="Transactions"
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onRefresh={load}
        loading={loading}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {/* KPI Grid */}
        <section className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Financial Overview</h2>
          <TransactionKpiGrid kpis={kpis} loading={loading} />
        </section>

        {/* Transaction Table */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200">
          <TransactionTable rows={rows} loading={loading} />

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