import React, { useEffect, useState } from 'react';
import SalesInvoiceKpiGrid from './components/SalesInvoiceKpiGrid.jsx';
import SalesInvoiceTable from './SalesInvoiceTable.jsx';
import { fetchSalesInvoices } from './salesApi.js';

export default function SalesInvoiceTab({ dateFrom, dateTo, refreshKey, setLoading }) {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [dateFrom, dateTo]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const params = { page, limit };
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;
        
        const res = await fetchSalesInvoices(params);
        if (!cancelled) {
          setRows(res.data || []);
          setSummary(res.summary || null);
          setTotal(Number(res.total || (res.data || []).length));
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setRows([]);
          setSummary(null);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dateFrom, dateTo, page, limit, refreshKey, setLoading]);

  return (
    <div>
      <SalesInvoiceKpiGrid summary={summary} />
      <SalesInvoiceTable
        rows={rows}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
      />
    </div>
  );
}
