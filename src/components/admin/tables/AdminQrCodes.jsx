import React, { useEffect, useMemo, useState } from 'react';
import { getTableQrImage } from '../../../utils/tableQr.js';
import {
  QrCode,
  Search,
  X,
  Download,
  Copy,
  Check,
  ExternalLink,
  Printer,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { escapeHtml } from '../../../utils/security/escapeHtml.js';

const getQrUrl = (table) => getTableQrImage(table.url);

const downloadQrPng = async (table, fileName) => {
  try {
    const url = await getQrUrl(table);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'qr.png';
    link.click();
  } catch (error) {
    console.error('Could not download QR code:', error);
  }
};

const printQrCard = async (t) => {
  const title = t.name || `Table ${t.tableNumber}`;
  const safeTitle = escapeHtml(title);
  const safeType = escapeHtml(t.type || '');
  const win = window.open('', '_blank', 'width=420,height=560');
  if (!win) return;
  let qrUrl;
  try {
    qrUrl = await getQrUrl(t);
  } catch (error) {
    win.close();
    console.error('Could not print QR code:', error);
    return;
  }
  const safeQrUrl = escapeHtml(qrUrl);
  win.document.write(`
    <html>
      <head>
        <title>QR Card - ${safeTitle}</title>
        <style>
          body { font-family: Inter, system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #fff; }
          .tent { border: 2px solid #fc8019; border-radius: 22px; padding: 28px 32px; text-align: center; width: 300px; }
          .brand { font-size: 16px; font-weight: 800; color: #fc8019; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 4px; }
          .sub { font-size: 12px; color: #64748b; margin-bottom: 16px; }
          img { width: 220px; height: 220px; border-radius: 12px; border: 1px solid #e2e8f0; padding: 8px; }
          .table-name { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 14px; }
          .meta { font-size: 12px; color: #64748b; margin-top: 4px; }
        </style>
      </head>
      <body>
        <div class="tent">
          <div class="brand">Scan &amp; Order</div>
          <div class="sub">Point your camera to view menu</div>
          <img src="${safeQrUrl}" alt="QR Code" />
          <div class="table-name">${safeTitle}</div>
          ${t.type ? `<div class="meta">${safeType}</div>` : ''}
        </div>
        <script>window.onload = () => { window.print(); }</script>
      </body>
    </html>
  `);
  win.document.close();
};

const QrImage = ({ table, title }) => {
  const [image, setImage] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setImage('');
    setFailed(false);
    getQrUrl(table).then((url) => active && setImage(url)).catch(() => active && setFailed(true));
    return () => { active = false; };
  }, [table.url]);
  if (failed) return <div className="w-44 h-44 flex items-center justify-center text-sm text-red-600">QR unavailable</div>;
  if (!image) return <div role="status" aria-label="Loading QR code" className="w-44 h-44 rounded-xl bg-slate-200 animate-pulse motion-reduce:animate-none" />;
  return <img src={image} alt={`QR for ${title}`} className="w-44 h-44 object-contain rounded-xl bg-white p-1.5" />;
};

const QrSkeleton = () => (
  <div role="status" aria-label="Loading table QR codes" className="animate-pulse motion-reduce:animate-none">
    <div className="ts-header"><div className="h-7 w-56 rounded bg-slate-200" /></div>
    <div className="ts-stats-grid">
      {Array.from({ length: 3 }, (_, i) => <div key={i} className="h-20 rounded-2xl bg-slate-200/70" />)}
    </div>
    <div className="ts-cards-grid mt-4">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="ts-card items-center">
          <div className="h-5 w-full rounded bg-slate-200" />
          <div className="h-44 w-44 rounded-xl bg-slate-200" />
          <div className="h-8 w-full rounded bg-slate-200" />
        </div>
      ))}
    </div>
  </div>
);

const AdminQrCodes = ({ qrData, loading, error, onRetry, search, setSearch }) => {
  const [copiedId, setCopiedId] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');

  const items = qrData?.items || [];

  const tableTypes = useMemo(() => {
    const set = new Set();
    items.forEach((t) => {
      if (t.type) set.add(t.type);
    });
    return [...set];
  }, [items]);

  const filtered = useMemo(() => {
    const q = (search || '').trim().toLowerCase();
    return items.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (!q) return true;
      return `${t.name || ''} ${t.tableNumber || ''} ${t.type || ''}`.toLowerCase().includes(q);
    });
  }, [items, search, typeFilter]);

  const handleCopy = async (t) => {
    if (!t.url || !navigator.clipboard?.writeText) return;
    await navigator.clipboard.writeText(t.url);
    setCopiedId(t.tableId);
    setTimeout(() => setCopiedId((prev) => (prev === t.tableId ? null : prev)), 1800);
  };

  if (!qrData && loading) return <QrSkeleton />;
  if (!qrData && error) return <div role="alert">{error} <button type="button" onClick={onRetry}>Retry</button></div>;

  return (
    <div className="ts-panel">
      {/* Header */}
      <div className="ts-header">
        <div className="ts-header-left">
          <div className="ts-header-icon">
            <QrCode size={22} />
          </div>
          <div>
            <h4 className="ts-header-title">QR Codes &amp; Table Cards</h4>
            <p className="ts-header-sub">Download, print, or preview self-ordering QR cards for each table</p>
          </div>
        </div>

        <div className="ts-header-actions">
          <div className="ts-search-wrap">
            <Search size={16} className="ts-search-icon" />
            <input
              className="ts-search-input"
              placeholder="Search table or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="ts-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="ts-add-btn"
            disabled={filtered.length === 0}
            onClick={() => filtered.forEach((t) => downloadQrPng(t, `${t.name || t.tableNumber}-qr.png`))}
          >
            <Download size={16} />
            Download All ({filtered.length})
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="ts-stats-grid">
        <div className="ts-stat-card">
          <div className="ts-stat-icon orange">
            <QrCode size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Total QR Cards</span>
            <span className="ts-stat-value">{items.length}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon emerald">
            <CheckCircle2 size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Showing</span>
            <span className="ts-stat-value">{filtered.length}</span>
          </div>
        </div>
        <div className="ts-stat-card">
          <div className="ts-stat-icon indigo">
            <MapPin size={20} />
          </div>
          <div className="ts-stat-meta">
            <span className="ts-stat-label">Table Types</span>
            <span className="ts-stat-value">{tableTypes.length}</span>
          </div>
        </div>
      </div>

      {/* Type Filter Pills */}
      {tableTypes.length > 0 && (
        <div className="ts-toolbar">
          <div className="ts-filter-pills">
            <button
              type="button"
              className={`ts-filter-pill ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >
              All Types
              <span className="ts-filter-count">{items.length}</span>
            </button>
            {tableTypes.map((type) => (
              <button
                key={type}
                type="button"
                className={`ts-filter-pill ${typeFilter === type ? 'active' : ''}`}
                onClick={() => setTypeFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* QR Cards Grid */}
      {filtered.length > 0 ? (
        <div className="ts-cards-grid">
          {filtered.map((t) => {
            const title = t.name || `Table ${t.tableNumber}`;
            const isCopied = copiedId === t.tableId;
            return (
              <div key={t.tableId} className="ts-card items-center text-center">
                <div className="ts-card-accent" />
                <div className="w-full flex items-center justify-between gap-2">
                  <div className="text-left min-w-0">
                    <h5 className="ts-card-title truncate">{title}</h5>
                    <div className="ts-card-sub">
                      {t.type || 'Table'} {t.tableNumber != null ? `• #${t.tableNumber}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ts-icon-btn"
                    onClick={() => window.open(t.url, '_blank')}
                    title="Preview Guest Ordering Website"
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center w-full">
                  <QrImage table={t} title={title} />
                </div>

                <div className="flex items-center gap-2 w-full pt-1">
                  <button type="button" className="ts-icon-btn flex-1" onClick={() => handleCopy(t)}>
                    {isCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    {isCopied ? 'Copied' : 'Copy'}
                  </button>
                  <button type="button" className="ts-icon-btn" onClick={() => printQrCard(t)} title="Print QR Card">
                    <Printer size={14} />
                  </button>
                  <button
                    type="button"
                    className="ts-add-btn flex-1 justify-center"
                    style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                    onClick={() => downloadQrPng(t, `${title}-qr.png`)}
                  >
                    <Download size={14} />
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ts-table-wrap">
          <div className="ts-empty-state">
            <div>No QR codes match your search or filter.</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQrCodes;
