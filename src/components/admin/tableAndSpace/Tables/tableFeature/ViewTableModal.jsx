import React, { useMemo, useState } from 'react';
import { X, Copy, Check, ExternalLink, Pencil } from 'lucide-react';
import QrCodeCard from './qr/QrCodeCard.jsx';

export default function ViewTableModal({ open, onClose, table, qrMeta, onEdit }) {
  const [tab, setTab] = useState('qr');
  const [copied, setCopied] = useState(false);

  const url = useMemo(() => {
    if (!table?._id) return '';
    const item = qrMeta?.items?.find((i) => String(i.tableId) === String(table._id));
    return item?.url || '';
  }, [qrMeta, table?._id]);

  if (!open || !table) return null;

  const typeName =
    table.tableTypeId?.name || (typeof table.type === 'string' ? table.type : '') || 'Table';
  const title = `${typeName} - ${table.name || `Table ${table.tableNumber}`}`;
  const isOccupied = table.status === 'occupied';

  const copy = async () => {
    if (!url) return;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="tables-modal-backdrop" onClick={onClose}>
      <div className="tables-modal" style={{ width: 'min(820px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div className="tables-modal-header">
          <div>
            <h5>{title}</h5>
            <p className="text-muted small mb-0">
              Capacity: {table.capacity ?? '-'} &nbsp;•&nbsp; Space: {table.spaceId?.name || 'Unassigned'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="ts-icon-btn" onClick={onEdit}>
              <Pencil size={15} />
              Edit
            </button>
            <button type="button" className="ts-icon-btn" onClick={onClose} aria-label="Close">
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="ts-detail-box">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <div className="ts-card-meta-label">Table Capacity</div>
              <div className="ts-card-meta-val">{table.capacity != null ? `${table.capacity} seats` : '-'}</div>
            </div>
            <div>
              <div className="ts-card-meta-label">Table Type</div>
              <div className="ts-card-meta-val">{typeName}</div>
            </div>
            <div>
              <div className="ts-card-meta-label">Space</div>
              <div className="ts-card-meta-val">{table.spaceId?.name || '-'}</div>
            </div>
            <div>
              <div className="ts-card-meta-label">Table Status</div>
              <div className="mt-1">
                <span className={`ts-status-pill ${isOccupied ? 'occupied' : 'open'}`}>
                  <span className="ts-status-dot" />
                  {isOccupied ? 'Occupied' : 'Open'}
                </span>
              </div>
            </div>
            <div>
              <div className="ts-card-meta-label">Charge</div>
              <div className="ts-card-meta-val">{table.charge != null && table.charge !== '' ? `Rs. ${table.charge}` : 'Free'}</div>
            </div>
            <div>
              <div className="ts-card-meta-label">Availability</div>
              <div className="mt-1">
                <span className={`ts-status-pill ${table.active === false ? 'inactive' : 'active'}`}>
                  <span className="ts-status-dot" />
                  {table.active === false ? 'Inactive' : 'Active'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="ts-card-meta-label" style={{ marginBottom: 8 }}>
            Share table link
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <input className="ts-search-input" value={url} readOnly style={{ minWidth: 260, flex: 1, paddingLeft: 14 }} />
            <button type="button" className="ts-icon-btn" onClick={copy} disabled={!url}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              className="ts-add-btn"
              onClick={() => window.open(url, '_blank')}
              disabled={!url}
            >
              <ExternalLink size={15} />
              Open Link
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`ts-filter-pill ${tab === 'qr' ? 'active' : ''}`}
            onClick={() => setTab('qr')}
          >
            QR Code
          </button>
          <button
            type="button"
            className={`ts-filter-pill ${tab === 'activity' ? 'active' : ''}`}
            onClick={() => setTab('activity')}
          >
            Activity
          </button>
        </div>

        <div>
          {tab === 'qr' ? (
            <QrCodeCard url={url} labelTop="MeroRestro" labelBottom={table.name || `Table ${table.tableNumber}`} />
          ) : (
            <div className="ts-detail-box">
              <div className="text-muted small">No recent activity recorded for this table.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

