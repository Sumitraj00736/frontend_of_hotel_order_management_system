import { escapeHtml } from '../security/escapeHtml.js';

export const THERMAL_INVOICE_STYLES = `
  @page { size: 80mm auto; margin: 0; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
    width: 80mm;
    padding: 4mm 5mm;
    margin: 0 auto;
    color: #111827;
    background: #fff;
    font-size: 11px;
    line-height: 1.35;
  }
  .invoice-preview-card {
    background: #fff;
    border: none;
    border-radius: 0;
    padding: 0;
    color: #111827;
    box-shadow: none;
    font-size: 11px !important;
  }
  .invoice-preview-head {
    text-align: center;
    border-bottom: 1px dashed #9ca3af;
    padding-bottom: 8px;
    margin-bottom: 8px;
  }
  .invoice-preview-logo {
    width: 48px;
    height: 48px;
    object-fit: cover;
    border-radius: 8px;
    margin: 0 auto 6px;
    display: block;
  }
  .invoice-preview-title {
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: #000;
  }
  .invoice-preview-legal {
    margin-top: 3px;
    font-size: 12px;
    font-weight: 700;
  }
  .invoice-preview-muted {
    margin-top: 2px;
    color: #4b5563;
    font-size: 10px;
  }
  .invoice-preview-topline {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
    font-size: 10px;
  }
  .invoice-preview-right { text-align: right; }
  .invoice-preview-meta {
    display: grid;
    gap: 2px;
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px dashed #9ca3af;
    font-size: 10px;
  }
  .invoice-preview-items {
    display: grid;
    gap: 2px;
  }
  .invoice-preview-row {
    display: grid;
    gap: 6px;
    align-items: start;
    padding: 4px 0;
    border-bottom: 1px dotted #e5e7eb;
    font-size: 10px;
  }
  .invoice-preview-head-row {
    font-weight: 700;
    color: #111827;
    border-bottom: 1px dashed #9ca3af;
  }
  .invoice-preview-summary {
    display: grid;
    gap: 4px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed #9ca3af;
    font-size: 10.5px;
  }
  .invoice-preview-summary-row {
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }
  .invoice-preview-summary-row.strong {
    font-weight: 800;
    font-size: 12px;
    color: #000;
    padding-top: 4px;
    border-top: 1px solid #111827;
  }
  .invoice-preview-footer-meta {
    display: grid;
    gap: 3px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed #9ca3af;
    font-size: 10px;
  }
  .invoice-preview-words {
    font-weight: 600;
    font-style: italic;
    margin-bottom: 2px;
  }
  .invoice-preview-qr {
    margin-top: 10px;
    display: grid;
    justify-items: center;
    gap: 4px;
    font-size: 9px;
  }
  .invoice-preview-qr img {
    width: 84px;
    height: 84px;
    object-fit: cover;
  }
  .invoice-preview-note {
    margin-top: 10px;
    text-align: center;
    font-weight: 700;
    font-size: 10px;
    color: #000;
    border-top: 1px dashed #9ca3af;
    padding-top: 6px;
  }
  .invoice-preview-remarks {
    margin-top: 6px;
    text-align: center;
    color: #374151;
    font-size: 10px;
  }
  .invoice-preview-thanks {
    margin-top: 8px;
    text-align: center;
    font-size: 11px;
    font-weight: 800;
  }
`;

export const printInvoiceElement = (element, title = 'Estimate Invoice') => {
  if (!element) {
    window.alert('Invoice preview is not ready yet. Please try again.');
    return false;
  }

  const paperWidth =
    element.querySelector('.invoice-preview-card')?.getAttribute('data-paper-width') === '58mm'
      ? '58mm'
      : '80mm';

  const win = window.open('', '_blank', 'width=420,height=720');
  if (!win) {
    window.alert('Please allow pop-ups to print the invoice.');
    return false;
  }

  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    ${THERMAL_INVOICE_STYLES}
    @page { size: ${paperWidth} auto; margin: 0; }
    body { width: ${paperWidth}; padding: ${paperWidth === '58mm' ? '3mm' : '4mm 5mm'}; }
  </style>
</head>
<body>
  ${element.innerHTML}
  <script>
    window.onload = function () {
      window.focus();
      window.print();
      window.onafterprint = function () { window.close(); };
    };
  </script>
</body>
</html>`);
  win.document.close();
  return true;
};
