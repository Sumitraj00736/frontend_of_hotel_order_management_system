import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Inbox,
  LayoutGrid,
  ListFilter,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../../../api/client.js';
import { hasPermission } from '../../../../api/session.js';
import PaymentForm from './PaymentForm.jsx';
import PaymentDetails from './PaymentDetails.jsx';
import { datePresets, localDate, paymentDateRange } from './paymentDates.js';

const selectClass =
  'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100';

const columns = [
  ['txnDate', 'Transaction date'],
  ['txnNo', 'Transaction no'],
  ['party', 'Party'],
  ['mode', 'Mode / account'],
  ['amount', 'Amount'],
  ['direction', 'Type'],
  ['status', 'Status'],
  ['entryDate', 'Entry date'],
  ['entryBy', 'Entry by'],
  ['remarks', 'Remarks'],
  ['reference', 'Reference'],
  ['source', 'Source']
];

const cards = [
  ['perDay', 'Payments / active day'],
  ['total', 'Total settled'],
  ['todayIn', 'Received today'],
  ['todayOut', 'Paid out today']
];

const money = (n) =>
  'Rs ' + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
const dateText = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
const statusText = (s) => ({ paid: 'Paid', unpaid_credit: 'Unpaid', partial: 'Partial' }[s] || 'Paid');
const labelMode = (m) =>
  ({ cash: 'Cash', bank: 'Bank transfer', card: 'Card', fonepay: 'Fonepay', owner: 'Owner' }[m] ||
    m ||
    '—');

const defaultPreferences = (key, defaults) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : defaults;
  } catch {
    return defaults;
  }
};

function DateFilter({ label, value, onChange, daybooks }) {
  const update = (patch) => onChange({ ...value, ...patch });
  return (
    <div className="min-w-0 space-y-1.5">
      <label className="block space-y-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={13} className="text-orange-500" />
          {label}
        </span>
        <select
          className={selectClass}
          value={value.preset}
          onChange={(e) => update({ preset: e.target.value })}
        >
          {datePresets.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {value.preset === 'byMonth' && (
        <input
          aria-label={label + ' month'}
          className={selectClass}
          type="month"
          value={value.month}
          onChange={(e) => update({ month: e.target.value })}
        />
      )}
      {value.preset === 'byYear' && (
        <input
          aria-label={label + ' year'}
          className={selectClass}
          type="number"
          min="1900"
          max="9998"
          value={value.year}
          onChange={(e) => update({ year: e.target.value })}
        />
      )}
      {['custom', 'fiscal'].includes(value.preset) && (
        <div className="grid min-w-0 grid-cols-1 gap-2">
          <label className="min-w-0 text-[11px] font-semibold text-slate-500">
            From
            <input
              type="date"
              className={'mt-0.5 block ' + selectClass}
              value={value.from}
              onChange={(e) => update({ from: e.target.value })}
            />
          </label>
          <label className="min-w-0 text-[11px] font-semibold text-slate-500">
            Through
            <input
              type="date"
              className={'mt-0.5 block ' + selectClass}
              value={value.to}
              onChange={(e) => update({ to: e.target.value })}
            />
          </label>
        </div>
      )}
      {value.preset === 'daybook' && (
        <select
          aria-label={label + ' daybook'}
          className={selectClass}
          value={value.daybook}
          onChange={(e) => update({ daybook: e.target.value })}
        >
          <option value="">Select a closed daybook</option>
          {daybooks.map((d) => (
            <option key={d._id} value={String(d.day).slice(0, 10)}>
              {String(d.day).slice(0, 10)}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function StaffFilter({ value, onChange, staff, search, onSearch }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const [selectedName, setSelectedName] = useState('');
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  const selected = staff.find((s) => s._id === value)?.name || selectedName;
  const choose = (id, name) => {
    setSelectedName(name);
    onChange(id);
    setOpen(false);
    onSearch('');
  };
  return (
    <div ref={root} className="relative min-w-0 space-y-1.5">
      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
        Entry by
      </span>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={selectClass + ' flex items-center justify-between gap-2 text-left'}
      >
        <span className="truncate">{value ? selected || 'Selected staff' : 'All staff'}</span>
        <ChevronRight
          size={14}
          className={'shrink-0 text-slate-400 transition-transform ' + (open ? 'rotate-90' : '')}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-full min-w-[180px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <input
            autoFocus
            aria-label="Search staff"
            className={selectClass}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search staff..."
          />
          <div className="mt-1.5 max-h-44 overflow-y-auto space-y-0.5">
            <button
              type="button"
              onClick={() => choose('', '')}
              className="block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              All staff
            </button>
            {staff.map((s) => (
              <button
                type="button"
                key={s._id}
                onClick={() => choose(s._id, s.name)}
                className="block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-orange-50 hover:text-orange-700"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DisplayOptionsMenu({
  exporting,
  disabled,
  onExport,
  columns,
  visibleCols,
  onToggleCol,
  cards,
  visibleCards,
  onToggleCard
}) {
  const [open, setOpen] = useState(false);
  const [colsOpen, setColsOpen] = useState(false);
  const [cardsOpen, setCardsOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!root.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Export and display options"
        title="Export & display options"
        className={
          'inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs sm:text-sm font-bold transition ' +
          (open
            ? 'border-orange-300 bg-orange-50 text-orange-700'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
        }
      >
        <MoreHorizontal size={16} />
        <span className="hidden sm:inline">Options</span>
        <ChevronDown size={14} className={'transition-transform ' + (open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xl space-y-1.5">
          {/* Export */}
          <button
            type="button"
            onClick={() => {
              onExport();
              setOpen(false);
            }}
            disabled={exporting || disabled}
            className="flex w-full items-center gap-2 rounded-xl bg-orange-50 px-3 py-2.5 text-left text-xs font-bold text-orange-700 transition hover:bg-orange-100 disabled:opacity-50"
          >
            <Download size={14} />
            {exporting ? 'Exporting CSV...' : 'Export filtered CSV'}
          </button>

          {/* Columns Dropdown */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/60">
            <button
              type="button"
              onClick={() => setColsOpen((v) => !v)}
              aria-expanded={colsOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-slate-700 hover:text-orange-700"
            >
              <span>Columns</span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                {visibleCols.length}/{columns.length}
                <ChevronDown
                  size={14}
                  className={'transition-transform ' + (colsOpen ? 'rotate-180' : '')}
                />
              </span>
            </button>
            {colsOpen && (
              <div className="max-h-48 overflow-y-auto border-t border-slate-100 bg-white p-1.5 space-y-0.5 rounded-b-xl">
                {columns.map(([id, label]) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-orange-50/60"
                  >
                    <input
                      type="checkbox"
                      className="accent-orange-500"
                      checked={visibleCols.includes(id)}
                      onChange={() => onToggleCol(id)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Overview Cards Dropdown */}
          <div className="rounded-xl border border-slate-100 bg-slate-50/60">
            <button
              type="button"
              onClick={() => setCardsOpen((v) => !v)}
              aria-expanded={cardsOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-bold text-slate-700 hover:text-orange-700"
            >
              <span>Overview cards</span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                {visibleCards.length}/{cards.length}
                <ChevronDown
                  size={14}
                  className={'transition-transform ' + (cardsOpen ? 'rotate-180' : '')}
                />
              </span>
            </button>
            {cardsOpen && (
              <div className="border-t border-slate-100 bg-white p-1.5 space-y-0.5 rounded-b-xl">
                {cards.map(([id, label]) => (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-orange-50/60"
                  >
                    <input
                      type="checkbox"
                      className="accent-orange-500"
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

function StatusBadge({ status }) {
  const s = status || 'paid';
  const cls =
    s === 'paid'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      : s === 'partial'
        ? 'bg-amber-50 text-amber-700 border-amber-200/80'
        : 'bg-rose-50 text-rose-700 border-rose-200/80';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${cls}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          s === 'paid' ? 'bg-emerald-500' : s === 'partial' ? 'bg-amber-500' : 'bg-rose-500'
        }`}
      />
      {statusText(s)}
    </span>
  );
}

function renderCell(row, key) {
  switch (key) {
    case 'txnDate':
      return <span className="whitespace-nowrap text-slate-600">{dateText(row.txnDate)}</span>;
    case 'txnNo':
      return row.txnNo ? (
        <span className="inline-block rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
          {row.txnNo}
        </span>
      ) : (
        <span className="text-slate-400">—</span>
      );
    case 'party':
      return <span className="font-bold text-slate-900">{row.partyName || '—'}</span>;
    case 'mode':
      return (
        <span className="whitespace-nowrap text-slate-600">
          {row.accountName
            ? labelMode(row.paymentMethod) + ' · ' + row.accountName
            : labelMode(row.paymentMethod)}
        </span>
      );
    case 'amount':
      return (
        <span
          className={`whitespace-nowrap font-extrabold tabular-nums ${
            row.direction === 'in' ? 'text-emerald-700' : 'text-rose-700'
          }`}
        >
          {row.direction === 'in' ? '+' : '−'} {money(row.amount)}
        </span>
      );
    case 'direction':
      return row.direction === 'in' ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 whitespace-nowrap">
          <ArrowDownLeft size={11} />
          Payment in
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200/70 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 whitespace-nowrap">
          <ArrowUpRight size={11} />
          Payment out
        </span>
      );
    case 'status':
      return <StatusBadge status={row.paymentStatus} />;
    case 'entryDate':
      return <span className="whitespace-nowrap text-slate-500">{dateText(row.createdAt)}</span>;
    case 'entryBy':
      return <span className="whitespace-nowrap text-slate-600">{row.createdBy?.name || '—'}</span>;
    case 'remarks':
      return (
        <span className="block max-w-[180px] truncate text-slate-500" title={row.remarks || ''}>
          {row.remarks || '—'}
        </span>
      );
    case 'reference':
      return <span className="whitespace-nowrap text-slate-500">{row.referenceNo || '—'}</span>;
    case 'source':
      return (
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
            row.invoiceId
              ? 'bg-slate-100 text-slate-600'
              : 'bg-orange-50 text-orange-700 border border-orange-100'
          }`}
        >
          {row.invoiceId ? 'Sales invoice' : 'Standalone'}
        </span>
      );
    default:
      return '—';
  }
}

export default function PaymentsPage() {
  const canEdit = hasPermission('billing:edit');
  const now = new Date();
  const initialDate = (preset) => ({
    preset,
    month: localDate(now).slice(0, 7),
    year: String(now.getFullYear()),
    from: '',
    to: '',
    daybook: ''
  });
  const [txnDate, setTxnDate] = useState(() => initialDate('year'));
  const [entryDate, setEntryDate] = useState(() => initialDate('lifetime'));
  const [direction, setDirection] = useState('in');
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
  const [visibleCols, setVisibleCols] = useState(() =>
    defaultPreferences(
      'payments.columns',
      columns.map(([id]) => id)
    )
  );
  const [visibleCards, setVisibleCards] = useState(() =>
    defaultPreferences(
      'payments.cards',
      cards.map(([id]) => id)
    )
  );
  const searchRef = useRef(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuerySearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    if (!filtersOpen) return;
    const timer = setTimeout(() => {
      api
        .get('/api/payments/parties', { params: { type: 'staff', search: staffSearch } })
        .then((r) => {
          if (active) setStaff(r.data || []);
        })
        .catch(() => {});
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [staffSearch, filtersOpen]);

  useEffect(() => {
    if (txnDate.preset !== 'daybook' && entryDate.preset !== 'daybook') return;
    let active = true;
    api
      .get('/api/payments/daybooks')
      .then((r) => {
        if (active) setDaybooks(r.data || []);
      })
      .catch(() => {
        if (active) toast.error('Could not load daybooks');
      });
    return () => {
      active = false;
    };
  }, [txnDate.preset, entryDate.preset]);

  useEffect(() => {
    try {
      localStorage.setItem('payments.columns', JSON.stringify(visibleCols));
      localStorage.setItem('payments.cards', JSON.stringify(visibleCards));
    } catch {
      /* Storage may be disabled. */
    }
  }, [visibleCols, visibleCards]);

  useEffect(() => {
    const handler = (e) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        formDirection ||
        selectedPayment ||
        /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) ||
        e.target.isContentEditable
      )
        return;
      if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
      }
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
      dateFrom: txn.from,
      dateTo: txn.to,
      entryFrom: entry.from,
      entryTo: entry.to,
      todayFrom: today.from,
      todayTo: today.to,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      direction,
      status,
      source,
      createdBy: entryBy || undefined,
      search: querySearch || undefined
    };
  }, [txnDate, entryDate, direction, status, source, entryBy, querySearch]);

  useEffect(() => {
    if (!params) {
      setLoading(false);
      setError('Select a valid date range to load payments.');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    api
      .get('/api/payments/overview', {
        params: { ...params, page, limit: 25 },
        signal: controller.signal
      })
      .then((r) => {
        if (!controller.signal.aborted) setData(r.data);
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setError(e.response?.data?.message || 'Could not load payments.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [params, page, refresh]);

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const resetFilters = () => {
    setTxnDate(initialDate('year'));
    setEntryDate(initialDate('lifetime'));
    setDirection('in');
    setStatus('all');
    setSource('standalone');
    setEntryBy('');
    setStaffSearch('');
    setPage(1);
  };

  const changedFilters =
    Number(txnDate.preset !== 'year') +
    Number(entryDate.preset !== 'lifetime') +
    Number(status !== 'all') +
    Number(source !== 'standalone') +
    Number(Boolean(entryBy));

  const presetLabel = (value) => {
    if (value.preset === 'byMonth') return value.month || 'By month';
    if (value.preset === 'byYear') return value.year || 'By year';
    if (value.preset === 'daybook') return value.daybook || 'By daybook';
    if (['custom', 'fiscal'].includes(value.preset) && value.from && value.to)
      return value.from + ' – ' + value.to;
    return datePresets.find(([id]) => id === value.preset)?.[1] || value.preset;
  };

  const filterChips = [
    'Date · ' + presetLabel(txnDate),
    'Source · ' + { standalone: 'Standalone', sales: 'Sales invoices', all: 'All' }[source],
    ...(entryDate.preset !== 'lifetime' ? ['Entry · ' + presetLabel(entryDate)] : []),
    ...(status !== 'all' ? ['Status · ' + statusText(status)] : []),
    ...(entryBy
      ? ['Entry by · ' + (staff.find((s) => s._id === entryBy)?.name || 'Selected staff')]
      : [])
  ];

  const toggle = (setter, id) =>
    setter((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));

  const exportCsv = async () => {
    if (!params || exporting) return;
    setExporting(true);
    try {
      const response = await api.get('/api/payments/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'payments.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      let message = 'Could not export payments.';
      try {
        message = JSON.parse(await e.response.data.text()).message || message;
      } catch {
        /* Keep fallback. */
      }
      toast.error(message);
    } finally {
      setExporting(false);
    }
  };

  const summary = data.summary || {};
  const cardValues = {
    perDay: (summary.count || 0) / (summary.days || 1),
    total: summary.total || 0,
    todayIn: summary.todayIn || 0,
    todayOut: summary.todayOut || 0
  };
  const activeColumns = columns.filter(([id]) => visibleCols.includes(id));

  const cardMeta = [
    {
      icon: CalendarDays,
      iconCls: 'bg-teal-50 text-teal-600 border-teal-100',
      valCls: 'text-slate-900',
      accent: 'from-teal-500/80 to-cyan-500/80'
    },
    {
      icon: ArrowRightLeft,
      iconCls: 'bg-orange-50 text-orange-600 border-orange-100',
      valCls: 'text-slate-900',
      accent: 'from-orange-500/80 to-amber-500/80'
    },
    {
      icon: ArrowDownLeft,
      iconCls: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      valCls: 'text-emerald-700',
      accent: 'from-emerald-500/80 to-teal-500/80'
    },
    {
      icon: ArrowUpRight,
      iconCls: 'bg-rose-50 text-rose-600 border-rose-100',
      valCls: 'text-rose-700',
      accent: 'from-rose-500/80 to-pink-500/80'
    }
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-2 py-2 sm:px-4 pb-12">
      {/* Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20">
            <ArrowRightLeft size={21} />
          </div>
          <div>
            <h1 className="m-0 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Payments
            </h1>
            <p className="mb-0 mt-0.5 text-xs text-slate-500 sm:text-sm">
              Track standalone receipts, supplier payouts, and settled balances by branch.
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFormDirection('in')}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 text-xs sm:text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98]"
            >
              <Plus size={15} />
              <ArrowDownLeft size={15} />
              Payment In
            </button>
            <button
              type="button"
              onClick={() => setFormDirection('out')}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 text-xs sm:text-sm font-bold text-white shadow-sm shadow-rose-600/20 transition hover:from-rose-700 hover:to-red-700 active:scale-[0.98]"
            >
              <Plus size={15} />
              <ArrowUpRight size={15} />
              Payment Out
            </button>
          </div>
        )}
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        {cards.map(([id, label], i) => {
          if (!visibleCards.includes(id)) return null;
          const meta = cardMeta[i];
          const Icon = meta.icon;
          return (
            <div
              key={id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${meta.accent}`} />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="m-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                  <div
                    className={`mt-2 text-lg font-extrabold tracking-tight tabular-nums sm:text-2xl ${meta.valCls}`}
                  >
                    {loading || error ? '—' : id === 'perDay' ? cardValues[id].toFixed(1) : money(cardValues[id])}
                  </div>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconCls}`}
                >
                  <Icon size={18} />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Switcher + Toolbar */}
      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented Direction Switcher */}
          <div
            className="inline-flex w-fit rounded-xl bg-slate-100/90 p-1"
            aria-label="Payment lists"
          >
            {[
              ['in', 'Payment In', ArrowDownLeft],
              ['out', 'Payment Out', ArrowUpRight]
            ].map(([id, label, Icon]) => {
              const active = direction === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => change(setDirection)(id)}
                  className={
                    'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition ' +
                    (active
                      ? id === 'in'
                        ? 'bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-200/70'
                        : 'bg-white text-rose-700 shadow-sm ring-1 ring-rose-200/70'
                      : 'text-slate-500 hover:text-slate-800')
                  }
                >
                  <Icon size={15} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Search & Actions */}
          <div className="flex flex-wrap items-center gap-2 lg:flex-1 lg:justify-end">
            <div className="relative min-w-0 flex-1 basis-full sm:basis-64 lg:max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                value={search}
                maxLength={100}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search party, ref no, or remarks... ( / )"
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-xs sm:text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              aria-expanded={filtersOpen}
              aria-controls="payment-filters"
              className={
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs sm:text-sm font-bold transition ' +
                (filtersOpen
                  ? 'border-orange-300 bg-orange-50 text-orange-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
              }
            >
              <ListFilter size={15} />
              Filters
              {changedFilters > 0 && (
                <span className="rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {changedFilters}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setRefresh((x) => x + 1)}
              disabled={loading}
              aria-label="Refresh"
              title="Refresh payments"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>

            <DisplayOptionsMenu
              exporting={exporting}
              disabled={!params}
              onExport={exportCsv}
              columns={columns}
              visibleCols={visibleCols}
              onToggleCol={(id) => toggle(setVisibleCols, id)}
              cards={cards}
              visibleCards={visibleCards}
              onToggleCard={(id) => toggle(setVisibleCards, id)}
            />
          </div>
        </div>

        {/* Active Filter Chips */}
        {!filtersOpen && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5" aria-label="Active filters">
            {filterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="max-w-full truncate rounded-full border border-orange-100 bg-orange-50/60 px-2.5 py-1 text-[11px] font-semibold text-orange-800 transition hover:border-orange-300 hover:bg-orange-50"
              >
                {chip}
              </button>
            ))}
            {changedFilters > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-1 text-[11px] font-bold text-slate-500 hover:text-orange-700 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        )}

        {/* Expandable Filter Panel */}
        {filtersOpen && (
          <div
            id="payment-filters"
            className="space-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Filter Payments
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-orange-700 hover:underline"
              >
                Reset defaults
              </button>
            </div>
            <div
              className="grid min-w-0 items-start gap-3"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 165px), 1fr))' }}
            >
              <DateFilter
                label="Transaction date"
                value={txnDate}
                onChange={change(setTxnDate)}
                daybooks={daybooks}
              />
              <DateFilter
                label="Entry date"
                value={entryDate}
                onChange={change(setEntryDate)}
                daybooks={daybooks}
              />
              <label className="min-w-0 space-y-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Status
                <select
                  className={'block ' + selectClass}
                  value={status}
                  onChange={(e) => change(setStatus)(e.target.value)}
                >
                  <option value="all">All statuses</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid_credit">Unpaid</option>
                  <option value="partial">Partial</option>
                </select>
              </label>
              <StaffFilter
                value={entryBy}
                onChange={change(setEntryBy)}
                staff={staff}
                search={staffSearch}
                onSearch={setStaffSearch}
              />
              <label className="min-w-0 space-y-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Source
                <select
                  className={'block ' + selectClass}
                  value={source}
                  onChange={(e) => change(setSource)(e.target.value)}
                >
                  <option value="standalone">Standalone</option>
                  <option value="sales">Sales invoices</option>
                  <option value="all">All sources</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2 text-xs font-bold text-white shadow-sm hover:from-orange-600 hover:to-amber-600"
              >
                Apply &amp; Close
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Table Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
          <h2 className="m-0 flex items-center gap-2 text-sm font-extrabold text-slate-800 sm:text-base">
            <LayoutGrid size={16} className="text-orange-500" />
            {direction === 'in' ? 'Payment In Entries' : 'Payment Out Entries'}
          </h2>
          <div className="flex items-center gap-2">
            {!loading && !error && (
              <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                {summary.count || 0} {summary.count === 1 ? 'entry' : 'entries'}
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-2.5 p-5" aria-label="Loading payments">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="p-10 text-center text-sm font-semibold text-rose-600">
            {error}
          </div>
        ) : !data.rows?.length ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
              <Inbox size={26} />
            </div>
            <div>
              <p className="m-0 text-sm font-extrabold text-slate-800">
                No {direction === 'in' ? 'Payment In' : 'Payment Out'} entries found
              </p>
              <p className="m-0 mt-1 text-xs text-slate-500">
                Try adjusting your date range or filters, or record a new payment.
              </p>
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setFormDirection(direction)}
                className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-600"
              >
                <Plus size={14} />
                Record Payment {direction === 'in' ? 'In' : 'Out'}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {data.rows.map((row) => (
                <article
                  key={row._id}
                  onClick={() => setSelectedPayment(row)}
                  className="cursor-pointer space-y-2.5 p-4 transition active:bg-orange-50/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-extrabold text-slate-900">
                        {row.partyName || '—'}
                      </strong>
                      <span className="text-[11px] text-slate-500">{dateText(row.txnDate)}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <strong
                        className={`block text-sm font-extrabold tabular-nums ${
                          row.direction === 'in' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {row.direction === 'in' ? '+' : '−'} {money(row.amount)}
                      </strong>
                      <div className="mt-1">
                        <StatusBadge status={row.paymentStatus} />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50/80 p-2.5 text-[11px]">
                    {activeColumns
                      .filter(([id]) => !['party', 'amount', 'txnDate', 'status'].includes(id))
                      .slice(0, 4)
                      .map(([id, label]) => (
                        <div key={id} className="min-w-0">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {label}
                          </span>
                          <div className="mt-0.5 truncate">{renderCell(row, id)}</div>
                        </div>
                      ))}
                  </div>
                </article>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    {activeColumns.map(([id, label]) => (
                      <th
                        key={id}
                        className={`whitespace-nowrap px-3 py-3 ${id === 'amount' ? 'text-right' : ''}`}
                      >
                        {label}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.rows.map((row, index) => (
                    <tr
                      key={row._id}
                      onClick={() => setSelectedPayment(row)}
                      className="cursor-pointer transition hover:bg-orange-50/40"
                    >
                      <td className="px-4 py-3 text-[11px] font-semibold text-slate-400 tabular-nums">
                        {(page - 1) * 25 + index + 1}
                      </td>
                      {activeColumns.map(([id]) => (
                        <td
                          key={id}
                          className={`px-3 py-3 ${id === 'amount' ? 'text-right' : ''}`}
                        >
                          {renderCell(row, id)}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPayment(row);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-orange-200/70 bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700 transition hover:bg-orange-100"
                        >
                          <Eye size={12} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && !error && (
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-4 py-3 text-xs text-slate-600 sm:px-5">
            <span className="font-semibold">
              Page <strong className="text-slate-900">{page}</strong> of{' '}
              <strong className="text-slate-900">{data.totalPages || 1}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= data.totalPages}
                onClick={() => setPage(page + 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {formDirection && (
        <PaymentForm
          direction={formDirection}
          onClose={() => setFormDirection('')}
          onSaved={() => {
            setDirection(formDirection);
            setFormDirection('');
            setPage(1);
            setRefresh((x) => x + 1);
          }}
        />
      )}
      {selectedPayment && (
        <PaymentDetails payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
      )}
    </div>
  );
}
