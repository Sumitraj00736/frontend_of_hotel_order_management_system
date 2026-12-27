import React, { useEffect, useState } from 'react';
import { Copy, Check, ExternalLink, Download, Printer, QrCode } from 'lucide-react';
import { escapeHtml } from '../../../../../../utils/security/escapeHtml.js';
import { getTableQrImage } from '../../../../../../utils/tableQr.js';

export default function QrCodeCard({ url, labelTop, labelBottom }) {
  const [copied, setCopied] = useState(false);
  const [qrImg, setQrImg] = useState('');
  const [qrError, setQrError] = useState(false);
  useEffect(() => {
    let active = true;
    setQrImg('');
    setQrError(false);
    if (url) getTableQrImage(url).then((image) => active && setQrImg(image)).catch(() => active && setQrError(true));
    return () => { active = false; };
  }, [url]);

  const handleCopy = async () => {
    if (!url || !navigator.clipboard?.writeText) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = async () => {
    if (!qrImg) return;
    const fileName = `${(labelBottom || 'table-qr').replace(/[^a-z0-9-_]/gi, '_')}.png`;
    try {
      const res = await fetch(qrImg);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = qrImg;
      link.download = fileName;
      link.target = '_blank';
      link.click();
    }
  };

  const handlePrint = () => {
    if (!qrImg) return;
    const win = window.open('', '_blank', 'width=420,height=560');
    if (!win) return;
    const safeLabelTop = escapeHtml(labelTop || 'RestroX');
    const safeLabelBottom = escapeHtml(labelBottom || 'Table');
    const safeQrImg = escapeHtml(qrImg);
    win.document.write(`
      <html>
        <head>
          <title>QR Card - ${safeLabelBottom}</title>
          <style>
            body { font-family: Inter, system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #fff; }
            .tent { border: 2px solid #fc8019; border-radius: 20px; padding: 28px 32px; text-align: center; width: 300px; }
            .brand { font-size: 18px; font-weight: 800; color: #fc8019; margin-bottom: 4px; }
            .sub { font-size: 12px; color: #64748b; margin-bottom: 16px; }
            img { width: 220px; height: 220px; border-radius: 12px; border: 1px solid #e2e8f0; padding: 8px; }
            .table-name { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 14px; }
          </style>
        </head>
        <body>
          <div class="tent">
            <div class="brand">${safeLabelTop}</div>
            <div class="sub">Scan to view menu &amp; order</div>
            <img src="${safeQrImg}" alt="QR Code" />
            <div class="table-name">${safeLabelBottom}</div>
          </div>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col items-center gap-4 shadow-sm">
      <div className="text-center">
        <div className="text-sm font-extrabold text-orange-600 tracking-tight">{labelTop || 'RestroX'}</div>
        <div className="text-xs text-slate-400 font-medium mt-0.5">Scan to view menu &amp; self-order</div>
      </div>

      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center">
        {qrImg ? (
          <img src={qrImg} alt={`QR for ${labelBottom || 'table'}`} className="w-48 h-48 object-contain rounded-xl bg-white p-1.5" />
        ) : url && !qrError ? (
          <div role="status" aria-label="Loading QR code" className="w-48 h-48 rounded-xl bg-slate-200 animate-pulse motion-reduce:animate-none" />
        ) : (
          <div className="w-48 h-48 rounded-xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 gap-2 text-xs font-semibold">
            <QrCode size={28} />
            <span>QR URL unavailable</span>
          </div>
        )}
      </div>

      {labelBottom && (
        <div className="px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-700 text-sm font-extrabold">
          {labelBottom}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 w-full pt-1">
        <button type="button" className="ts-icon-btn" onClick={handleCopy} disabled={!url}>
          {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy Link'}
        </button>
        <button type="button" className="ts-icon-btn" onClick={handleDownload} disabled={!qrImg}>
          <Download size={14} />
          Download
        </button>
        <button type="button" className="ts-icon-btn" onClick={handlePrint} disabled={!qrImg}>
          <Printer size={14} />
          Print
        </button>
        <button
          type="button"
          className="ts-add-btn"
          style={{ padding: '7px 14px', fontSize: '0.78rem' }}
          onClick={() => url && window.open(url, '_blank')}
          disabled={!url}
        >
          <ExternalLink size={14} />
          Open
        </button>
      </div>
    </div>
  );
}

