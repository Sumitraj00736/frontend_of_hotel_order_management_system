import React, { useEffect, useState, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../../../api/client.js';
import { RefreshCw } from 'lucide-react';

// Components
import FinanceDashboardHeader from './components/FinanceDashboardHeader.jsx';
import FinanceKpiGrid from './components/FinanceKpiGrid.jsx';
import FinanceSalesOverview from './components/FinanceSalesOverview.jsx';
import FinanceSalesSummary from './components/FinanceSalesSummary.jsx';
import FinanceTransactionHistory from './components/FinanceTransactionHistory.jsx';

// Tailwind CSS color palette for finance dashboard
const TONES = {
  sales: 'bg-blue-50 border-blue-100 text-blue-600',
  income: 'bg-emerald-50 border-emerald-100 text-emerald-600',
  paymentIn: 'bg-cyan-50 border-cyan-100 text-cyan-600',
  purchase: 'bg-amber-50 border-amber-100 text-amber-600',
  expenses: 'bg-rose-50 border-rose-100 text-rose-600',
  paymentOut: 'bg-violet-50 border-violet-100 text-violet-600',
};

function fmt(n) { return `Rs ${Number(n || 0).toLocaleString()}`; }

export default function FinanceDashboard({ financeDashboardData, report, transactionHistory }) {
  const [kpis, setKpis] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recentTxns, setRecentTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('today');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Calculate dates based on range
      let dateFrom = '';
      const today = new Date();
      if (range === 'today') {
        dateFrom = today.toISOString().split('T')[0];
      } else if (range === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 7);
        dateFrom = weekAgo.toISOString().split('T')[0];
      } else if (range === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(today.getMonth() - 1);
        dateFrom = monthAgo.toISOString().split('T')[0];
      }

      const [dashRes, txnRes] = await Promise.all([
        api.get('/api/reports/finance-dashboard', { params: { dateFrom } }),
        api.get('/api/reports/transactions', { params: { limit: 10, dateFrom } })
      ]);

      const dash = dashRes.data || {};
      const txnResp = txnRes.data;
      const txnData = Array.isArray(txnResp?.data) ? txnResp.data : (Array.isArray(txnResp) ? txnResp : []);

      // Ensure all KPI values are properly set, defaulting to 0 for empty/null values
      setKpis({
        sales:      dash.kpis?.sales      !== undefined && dash.kpis?.sales !== null ? Number(dash.kpis.sales) : 0,
        purchase:   dash.kpis?.purchase   !== undefined && dash.kpis?.purchase !== null ? Number(dash.kpis.purchase) : 0,
        income:     dash.kpis?.income     !== undefined && dash.kpis?.income !== null ? Number(dash.kpis.income) : 0,
        expenses:   dash.kpis?.expenses   !== undefined && dash.kpis?.expenses !== null ? Number(dash.kpis.expenses) : 0,
        paymentIn:  dash.kpis?.paymentIn  !== undefined && dash.kpis?.paymentIn !== null ? Number(dash.kpis.paymentIn) : 0,
        paymentOut: dash.kpis?.paymentOut !== undefined && dash.kpis?.paymentOut !== null ? Number(dash.kpis.paymentOut) : 0,
      });

      const raw = Array.isArray(dash.salesSeries) ? dash.salesSeries : [];
      setChartData(
        raw.length
          ? raw.map((row) => ({
              label: row.label || row.month || row.day || '—',
              revenue: Number(row.sales || 0)
            }))
          : generatePlaceholder()
      );

      setRecentTxns(Array.isArray(txnData) ? txnData.slice(0, 10) : []);
    } catch (err) {
      console.error('Failed to load finance data:', err);
      // Set default values on error
      setKpis({
        sales: 0,
        purchase: 0,
        income: 0,
        expenses: 0,
        paymentIn: 0,
        paymentOut: 0
      });
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <FinanceDashboardHeader
        range={range}
        setRange={setRange}
        loading={loading}
        onRefresh={loadData}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10">
        {/* KPI Section */}
        <section className="mb-8" aria-label="Key performance indicators">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Financial Overview</h2>
          <FinanceKpiGrid kpis={kpis} loading={loading} tones={TONES} />
        </section>

        {/* Sales Analysis Row */}
        <section className="mb-8" aria-label="Sales analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <FinanceSalesOverview chartData={chartData} />
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <FinanceSalesSummary totalSales={kpis?.sales} loading={loading} />
            </div>
          </div>
        </section>

        {/* Transaction History Section */}
        <section aria-label="Recent transactions">
          <FinanceTransactionHistory rows={recentTxns} loading={loading} />
        </section>
      </main>
    </div>
  );
}

function generatePlaceholder() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(label => ({ label, revenue: 0 }));
}