import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ArrowRightLeft, CalendarDays, ChevronLeft, ChevronRight, Download, LayoutGrid, ListFilter, MoreHorizontal, Plus, RefreshCw, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../../../api/client.js';
import { hasPermission } from '../../../../api/session.js';
import PaymentForm from './PaymentForm.jsx';
import PaymentDetails from './PaymentDetails.jsx';
import { datePresets, localDate, paymentDateRange } from './paymentDates.js';

const selectClass = 'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100';
const columns = [
  ['txnDate', 'Transaction date'], ['txnNo', 'Transaction no'], ['party', 'Party'], ['mode', 'Mode / account'],
  ['amount', 'Amount'], ['direction', 'Type'], ['status', 'Status'], ['entryDate', 'Entry date'],
  ['entryBy', 'Entry by'], ['remarks', 'Remarks'], ['reference', 'Reference'], ['source', 'Source']
];
const cards = [['perDay', 'Payments per active day'], ['total', 'Total settled'], ['todayIn', 'Received today'], ['todayOut', 'Paid out today']];
const money = (n) => 'Rs ' + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
const dateText = (d) => d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const statusText = (s) => ({ paid: 'Paid', unpaid_credit: 'Unpaid', partial: 'Partial' }[s] || 'Paid');
const labelMode = (m) => ({ cash: 'Cash', bank: 'Bank transfer', card: 'Card', fonepay: 'Fonepay', owner: 'Owner' }[m] || m || '—');
const defaultPreferences = (key, defaults) => {
  try { const saved = JSON.parse(localStorage.getItem(key)); return Array.isArray(saved) ? saved : defaults; }
  catch { return defaults; }
};

function DateFilter({ label, value, onChange, daybooks }) {
  const update = (patch) => onChange({ ...value, ...patch });
  return <div className="min-w-0 space-y-1.5">
    <label className="block space-y-1.5 text-xs font-semibold text-slate-600">
      <span className="flex items-center gap-1.5"><CalendarDays size={14} className="text-orange-600" />{label}</span>
      <select className={selectClass} value={value.preset} onChange={(e) => update({ preset: e.target.value })}>
        {datePresets.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
    {value.preset === 'byMonth' && <input aria-label={label + ' month'} className={selectClass} type="month" value={value.month} onChange={(e) => update({ month: e.target.value })} />}
    {value.preset === 'byYear' && <input aria-label={label + ' year'} className={selectClass} type="number" min="1900" max="9998" value={value.year} onChange={(e) => update({ year: e.target.value })} />}
    {['custom', 'fiscal'].includes(value.preset) && <div className="grid min-w-0 grid-cols-1 gap-2">
      <label className="min-w-0 text-xs text-slate-500">From<input type="date" className={'block ' + selectClass} value={value.from} onChange={(e) => update({ from: e.target.value })} /></label>
      <label className="min-w-0 text-xs text-slate-500">Through<input type="date" className={'block ' + selectClass} value={value.to} onChange={(e) => update({ to: e.target.value })} /></label>
    </div>}
    {value.preset === 'daybook' && <select aria-label={label + ' daybook'} className={selectClass} value={value.daybook} onChange={(e) => update({ daybook: e.target.value })}>
      <option value="">Select a closed daybook</option>
      {daybooks.map((d) => <option key={d._id} value={String(d.day).slice(0, 10)}>{String(d.day).slice(0, 10)}</option>)}
    </select>}
  </div>;
}

function StaffFilter({ value, onChange, staff, search, onSearch }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const [selectedName, setSelectedName] = useState('');
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (!root.current?.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [open]);
  const selected = staff.find((s) => s._id === value)?.name || selectedName;
  const choose = (id, name) => { setSelectedName(name); onChange(id); setOpen(false); onSearch(''); };
  return <div ref={root} className="relative min-w-0 space-y-1.5">
    <span className="block text-xs font-semibold text-slate-600">Entry by</span>
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={selectClass + ' flex items-center justify-between gap-2 text-left'}>
      <span className="truncate">{value ? selected || 'Selected staff' : 'All staff'}</span><ChevronRight size={14} className={open ? 'rotate-90' : ''} />
    </button>
    {open && <div className="absolute left-0 top-full z-30 mt-1 w-full min-w-[140px] rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
      <input autoFocus aria-label="Search staff" className={selectClass} value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search staff" />
      <div className="mt-1 max-h-40 overflow-y-auto">
        <button type="button" onClick={() => choose('', '')} className="block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50">All staff</button>
        {staff.map((s) => <button type="button" key={s._id} onClick={() => choose(s._id, s.name)}
          className="block w-full truncate rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-orange-50">{s.name}</button>)}
      </div>
    </div>}
  </div>;
}

function cellValue(row, key) {
  switch (key) {
    case 'txnDate': return dateText(row.txnDate);
    case 'txnNo': return row.txnNo || '—';
    case 'party': return row.partyName || '—';
    case 'mode': return row.accountName ? labelMode(row.paymentMethod) + ' · ' + row.accountName : labelMode(row.paymentMethod);
    case 'amount': return money(row.amount);
    case 'direction': return row.direction === 'in' ? 'Payment in' : 'Payment out';
    case 'status': return statusText(row.paymentStatus);
    case 'entryDate': return dateText(row.createdAt);
    case 'entryBy': return row.createdBy?.name || '—';
    case 'remarks': return row.remarks || '—';
    case 'reference': return row.referenceNo || '—';
    case 'source': return row.invoiceId ? 'Sales invoice' : 'Standalone';
    default: return '—';
  }
}

export default function PaymentsPage() {
  const canEdit = hasPermission('billing:edit');
  const now = new Date();
  const initialDate = (preset) => ({ preset, month: localDate(now).slice(0, 7), year: String(now.getFullYear()), from: '', to: '', daybook: '' });
  const [txnDate, setTxnDate] = useState(() => initialDate('year'));
  const [entryDate, setEntryDate] = useState(() => initialDate('lifetime'));
  const [direction, setDirection] = useState('all');
  const [status, setStatus] = useState('all');
  const [source, setSource] = useState('standalone');
  const [entryBy, setEntryBy] = useState('');
  const [staff, setStaff] = useState([]);
  const [staffSearch, setStaffSearch] = useState('');
  const [daybooks, setDaybooks] = useState([]);
  const [search, setSearch] = useState('');
  const [querySearch, setQuerySearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rows: [], summary: {}, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [formDirection, setFormDirection] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [visibleCols, setVisibleCols] = useState(() => defaultPreferences('payments.columns', columns.map(([id]) => id)));
  const [visibleCards, setVisibleCards] = useState(() => defaultPreferences('payments.cards', cards.map(([id]) => id)));
  const searchRef = useRef(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => { setQuerySearch(search.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    let active = true;
    if (!filtersOpen) return;
    const timer = setTimeout(() => {
      api.get('/api/payments/parties', { params: { type: 'staff', search: staffSearch } })
        .then((r) => { if (active) setStaff(r.data || []); }).catch(() => {});
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [staffSearch, filtersOpen]);
  useEffect(() => {
    if (txnDate.preset !== 'daybook' && entryDate.preset !== 'daybook') return;
    let active = true;
    api.get('/api/payments/daybooks').then((r) => { if (active) setDaybooks(r.data || []); })
      .catch(() => { if (active) toast.error('Could not load daybooks'); });
    return () => { active = false; };
  }, [txnDate.preset, entryDate.preset]);
  useEffect(() => {
    try {
      localStorage.setItem('payments.columns', JSON.stringify(visibleCols));
      localStorage.setItem('payments.cards', JSON.stringify(visibleCards));
    } catch { /* Storage may be disabled. */ }
  }, [visibleCols, visibleCards]);
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || formDirection || selectedPayment || /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) || e.target.isContentEditable) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      if (canEdit && e.key.toLowerCase() === 'i') setFormDirection('in');
      if (canEdit && e.key.toLowerCase() === 'o') setFormDirection('out');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [formDirection, selectedPayment, canEdit]);

  const params = useMemo(() => {
    const txn = paymentDateRange(txnDate.preset, txnDate);
    const entry = paymentDateRange(entryDate.preset, entryDate);
    if (!txn || !entry) return null;
    const today = paymentDateRange('today');
    return {
      dateFrom: txn.from, dateTo: txn.to, entryFrom: entry.from, entryTo: entry.to,
      todayFrom: today.from, todayTo: today.to, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      direction, status, source, createdBy: entryBy || undefined, search: querySearch || undefined
    };
  }, [txnDate, entryDate, direction, status, source, entryBy, querySearch]);

  useEffect(() => {
    if (!params) { setLoading(false); setError('Select a valid date range to load payments.'); return; }
    const controller = new AbortController();
    setLoading(true); setError('');
    api.get('/api/payments/overview', { params: { ...params, page, limit: 25 }, signal: controller.signal })
      .then((r) => { if (!controller.signal.aborted) setData(r.data); })
      .catch((e) => { if (!controller.signal.aborted) setError(e.response?.data?.message || 'Could not load payments.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params, page, refresh]);

  const change = (setter) => (value) => { setter(value); setPage(1); };
  const resetFilters = () => {
    setTxnDate(initialDate('year'));
    setEntryDate(initialDate('lifetime'));
    setDirection('all');
    setStatus('all');
    setSource('standalone');
    setEntryBy('');
    setStaffSearch('');
    setPage(1);
  };
  const changedFilters = Number(txnDate.preset !== 'year') + Number(entryDate.preset !== 'lifetime') +
    Number(direction !== 'all') + Number(status !== 'all') + Number(source !== 'standalone') + Number(Boolean(entryBy));
  const presetLabel = (value) => {
    if (value.preset === 'byMonth') return value.month || 'By month';
    if (value.preset === 'byYear') return value.year || 'By year';
    if (value.preset === 'daybook') return value.daybook || 'By daybook';
    if (['custom', 'fiscal'].includes(value.preset) && value.from && value.to) return value.from + ' – ' + value.to;
    return datePresets.find(([id]) => id === value.preset)?.[1] || value.preset;
  };
  const filterChips = [
    'Date · ' + presetLabel(txnDate),
    'Source · ' + ({ standalone: 'Standalone', sales: 'Sales invoices', all: 'All' }[source]),
    ...(entryDate.preset !== 'lifetime' ? ['Entry · ' + presetLabel(entryDate)] : []),
    ...(direction !== 'all' ? ['Type · ' + (direction === 'in' ? 'Payment in' : 'Payment out')] : []),
    ...(status !== 'all' ? ['Status · ' + statusText(status)] : []),
    ...(entryBy ? ['Entry by · ' + (staff.find((s) => s._id === entryBy)?.name || 'Selected staff')] : [])
  ];
  const toggle = (setter, id) => setter((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const exportCsv = async () => {
    if (!params || exporting) return;
    setExporting(true);
    try {
      const response = await api.get('/api/payments/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url; link.download = 'payments.csv'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      let message = 'Could not export payments.';
      try { message = JSON.parse(await e.response.data.text()).message || message; } catch { /* Keep fallback. */ }
      toast.error(message);
    } finally { setExporting(false); }
  };
  const summary = data.summary || {};
  const cardValues = { perDay: (summary.count || 0) / (summary.days || 1), total: summary.total || 0, todayIn: summary.todayIn || 0, todayOut: summary.todayOut || 0 };
  const activeColumns = columns.filter(([id]) => visibleCols.includes(id));
  const cardIcons = [CalendarDays, ArrowRightLeft, ArrowDownLeft, ArrowUpRight];
  const cardColors = ['bg-teal-50 text-teal-700', 'bg-orange-50 text-orange-700', 'bg-emerald-50 text-emerald-700', 'bg-rose-50 text-rose-700'];

  return <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-2 py-3 sm:px-5">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div><h1 className="m-0 text-2xl font-extrabold tracking-tight text-slate-900">Payments</h1>
        <p className="mb-0 mt-1 text-sm text-slate-500">Manage receipts and payouts by branch.</p></div>
      {canEdit && <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setFormDirection('in')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"><Plus size={16} /><ArrowDownLeft size={16} />Payment in</button>
        <button type="button" onClick={() => setFormDirection('out')} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"><Plus size={16} /><ArrowUpRight size={16} />Payment out</button>
      </div>}
    </header>

    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-full sm:basis-40">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input ref={searchRef} value={search} maxLength={100} onChange={(e) => setSearch(e.target.value)} placeholder="Search party, number or remarks" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500" />
        </div>
        <button type="button" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} aria-controls="payment-filters" className={'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ' + (filtersOpen ? 'border-orange-200 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}><ListFilter size={16} />Filters{changedFilters > 0 && <span className="rounded-full bg-orange-100 px-1.5 text-xs text-orange-700">{changedFilters}</span>}</button>
        <button type="button" onClick={() => setRefresh((x) => x + 1)} disabled={loading} aria-label="Refresh" className="rounded-xl border border-slate-200 p-2.5 text-slate-600"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
        <details className="relative">
          <summary className="list-none cursor-pointer rounded-xl border border-slate-200 p-2.5 text-slate-600" aria-label="Display options"><MoreHorizontal size={16} /></summary>
          <div className="absolute right-0 z-20 mt-2 max-h-[65vh] w-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
            <button type="button" onClick={exportCsv} disabled={exporting || !params} className="mb-2 flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"><Download size={16} />{exporting ? 'Exporting...' : 'Export filtered CSV'}</button>
            <div className="border-t border-slate-100 pt-2 text-xs font-bold uppercase text-slate-500">Columns</div>
            {columns.map(([id, label]) => <label key={id} className="flex items-center gap-2 p-1.5 text-sm text-slate-700"><input type="checkbox" checked={visibleCols.includes(id)} onChange={() => toggle(setVisibleCols, id)} />{label}</label>)}
            <div className="mt-2 border-t border-slate-100 pt-2 text-xs font-bold uppercase text-slate-500">Overview cards</div>
            {cards.map(([id, label]) => <label key={id} className="flex items-center gap-2 p-1.5 text-sm text-slate-700"><input type="checkbox" checked={visibleCards.includes(id)} onChange={() => toggle(setVisibleCards, id)} />{label}</label>)}
          </div>
        </details>
      </div>
      {!filtersOpen && <div className="flex flex-wrap items-center gap-1.5" aria-label="Active filters">
        {filterChips.map((chip) => <button key={chip} type="button" onClick={() => setFiltersOpen(true)}
          className="max-w-full truncate rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-orange-200 hover:text-orange-700">{chip}</button>)}
      </div>}
      {filtersOpen && <div id="payment-filters" className="space-y-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-700">Filter payments</span>
          <button type="button" onClick={resetFilters} className="text-xs font-semibold text-orange-700 hover:underline">Reset filters</button>
        </div>
        <div className="grid min-w-0 items-start gap-x-3 gap-y-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 155px), 1fr))' }}>
        <DateFilter label="Transaction date" value={txnDate} onChange={change(setTxnDate)} daybooks={daybooks} />
        <DateFilter label="Entry date" value={entryDate} onChange={change(setEntryDate)} daybooks={daybooks} />
        <label className="min-w-0 space-y-1.5 text-xs font-semibold text-slate-600">Type
          <select className={'block ' + selectClass} value={direction} onChange={(e) => change(setDirection)(e.target.value)}>
            <option value="all">All types</option><option value="in">Payment in</option><option value="out">Payment out</option>
          </select>
        </label>
        <label className="min-w-0 space-y-1.5 text-xs font-semibold text-slate-600">Status
          <select className={'block ' + selectClass} value={status} onChange={(e) => change(setStatus)(e.target.value)}>
            <option value="all">All statuses</option><option value="paid">Paid</option><option value="unpaid_credit">Unpaid</option><option value="partial">Partial</option>
          </select>
        </label>
        <StaffFilter value={entryBy} onChange={change(setEntryBy)} staff={staff} search={staffSearch} onSearch={setStaffSearch} />
        <label className="min-w-0 space-y-1.5 text-xs font-semibold text-slate-600">Source
          <select className={'block ' + selectClass} value={source} onChange={(e) => change(setSource)(e.target.value)}>
            <option value="standalone">Standalone</option><option value="sales">Sales invoices</option><option value="all">All sources</option>
          </select>
        </label>
        </div>
        <div className="flex justify-end">
          <button type="button" onClick={() => setFiltersOpen(false)}
            className="rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700">Done</button>
        </div>
      </div>}
    </section>

    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(([id, label], i) => visibleCards.includes(id) && <div key={id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><span className={'rounded-lg p-2 ' + cardColors[i]}>{React.createElement(cardIcons[i], { size: 16 })}</span>{label}</div>
        <div className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">{loading || error ? '—' : id === 'perDay' ? cardValues[id].toFixed(1) : money(cardValues[id])}</div>
      </div>)}
    </div>

    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <h2 className="m-0 flex items-center gap-2 text-base font-bold text-slate-800"><LayoutGrid size={17} className="text-orange-600" />Payment entries</h2>
        <span className="text-xs text-slate-500">{loading || error ? '' : (summary.count || 0) + ' entries'}</span>
      </div>
      {loading ? <div className="space-y-3 p-4" aria-label="Loading payments">{[1, 2, 3].map((n) => <div key={n} className="h-10 animate-pulse rounded-xl bg-slate-100" />)}</div>
        : error ? <div role="alert" className="p-6 text-center text-sm text-rose-700">{error}</div>
        : !data.rows?.length ? <div className="p-8 text-center text-sm text-slate-500">No payments match these filters.</div>
        : <>
          <div className="divide-y divide-slate-100 md:hidden">
            {data.rows.map((row) => <article key={row._id} className="space-y-2 p-4">
              <div className="flex justify-between gap-2"><strong className="text-sm text-slate-900">{row.partyName || '—'}</strong><strong className={row.direction === 'in' ? 'text-emerald-700' : 'text-rose-700'}>{money(row.amount)}</strong></div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                {activeColumns.filter(([id]) => !['party', 'amount'].includes(id)).map(([id, label]) => <div key={id}><span className="block font-semibold text-slate-400">{label}</span>{cellValue(row, id)}</div>)}
              </div>
              <button type="button" onClick={() => setSelectedPayment(row)} className="text-xs font-bold text-orange-700">View details</button>
            </article>)}
          </div>
          <div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-3 py-3">#</th>
              {activeColumns.map(([id, label]) => <th key={id} className="whitespace-nowrap px-3 py-3">{label}</th>)}<th className="px-3 py-3">Details</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{data.rows.map((row, index) => <tr key={row._id} className="hover:bg-slate-50">
              <td className="px-3 py-3 text-xs text-slate-400">{(page - 1) * 25 + index + 1}</td>
              {activeColumns.map(([id]) => <td key={id} className={'px-3 py-3 text-xs ' + (id === 'amount' ? (row.direction === 'in' ? 'font-bold text-emerald-700' : 'font-bold text-rose-700') : 'text-slate-700')}>{cellValue(row, id)}</td>)}
              <td className="px-3 py-3"><button type="button" onClick={() => setSelectedPayment(row)} className="text-xs font-bold text-orange-700 hover:underline">View</button></td>
            </tr>)}</tbody>
          </table></div>
        </>}
      {!loading && !error && <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
        <span>Page {page} of {data.totalPages || 1}</span>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronLeft size={15} /></button>
          <button type="button" aria-label="Next page" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"><ChevronRight size={15} /></button>
        </div>
      </footer>}
    </section>
    {formDirection && <PaymentForm direction={formDirection} onClose={() => setFormDirection('')} onSaved={() => {
      setFormDirection(''); setPage(1); setRefresh((x) => x + 1);
    }} />}
    {selectedPayment && <PaymentDetails payment={selectedPayment} onClose={() => setSelectedPayment(null)} />}
  </div>;
}
