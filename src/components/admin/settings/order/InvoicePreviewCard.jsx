import React from 'react';
import { formatMoney, mergeInvoiceSettings } from './invoicePreviewUtils.js';

const InvoicePreviewCard = ({ preview, settings }) => {
  const config = mergeInvoiceSettings(settings);
  const columnCount =
    (config.showItemSN ? 1 : 0) +
    (config.showHSCode ? 1 : 0) +
    (config.showParticular ? 1 : 0) +
    (config.showRate ? 1 : 0) +
    (config.showQty ? 1 : 0) +
    (config.showAmount ? 1 : 0);

  const summaryRows = [
    config.showItemTotal && { label: 'Item Total', value: formatMoney(preview.itemTotal) },
    config.showSubTotal && { label: 'Sub Total', value: formatMoney(preview.subtotal) },
    config.showDiscount && preview.discountAmount > 0 && {
      label: `Discount${preview.discountType === 'percent' ? ` (${preview.discountValue}%)` : ''}`,
      value: formatMoney(preview.discountAmount)
    },
    config.showTaxableAmount && { label: 'Taxable Amount', value: formatMoney(preview.taxableAmount) },
    config.showTax && preview.taxRate > 0 && {
      label: `Tax (${preview.taxRate}%)`,
      value: formatMoney(preview.taxAmount)
    },
    config.showRoundOff && preview.roundOff !== 0 && { label: 'Round Off', value: formatMoney(preview.roundOff) },
    config.showTip && preview.tipsAmount > 0 && { label: 'Tip', value: formatMoney(preview.tipsAmount) },
    config.showGrandTotal && { label: 'Net Amount', value: formatMoney(preview.grandTotal), strong: true }
  ].filter(Boolean);

  const showTopLine =
    config.showEstimateNumber || config.showInvoiceNo || config.showDate || config.showTime;

  const showContactLine =
    (config.showContactNumber && preview.contactNumber) ||
    (config.showTaxNumber && preview.taxNumber);

  const showHeaderSection =
    (config.showLogo && preview.logoUrl) ||
    config.showTitle ||
    (config.showLegalName && preview.legalName) ||
    (config.showAddress && preview.address) ||
    showContactLine;

  const isDeliveryOrTakeaway =
    preview.orderType === 'delivery' || preview.orderType === 'takeaway';

  const hasMetaLines = isDeliveryOrTakeaway
    ? config.showOrderType ||
      config.showCustomer ||
      (config.showEstimateDetails && (preview.customerPhone || preview.deliveryAddress || preview.deliveryPlatform)) ||
      config.showWaiter ||
      config.showKitchen
    : config.showDineIn ||
      config.showCustomer ||
      config.showOrderType ||
      config.showWaiter ||
      config.showKitchen;

  const hasFooterMeta =
    config.showInWords ||
    config.showPaymentMode ||
    config.showKotNumber ||
    config.showAssign ||
    config.showBilledBy ||
    config.showServiceDuration ||
    config.showTenderAmount ||
    config.showChangeDue;

  return (
    <div
      className="invoice-preview-card"
      style={{ fontSize: `${config.fontSize || 9}px` }}
      data-paper-width={config.paperWidth || '80mm'}
    >
      {showHeaderSection ? (
        <div className="invoice-preview-head">
          {config.showLogo && preview.logoUrl ? (
            <img className="invoice-preview-logo" src={preview.logoUrl} alt={preview.legalName || 'logo'} />
          ) : null}
          {config.showTitle ? <div className="invoice-preview-title">{preview.title}</div> : null}
          {config.showLegalName && preview.legalName ? (
            <div className="invoice-preview-legal">{preview.legalName}</div>
          ) : null}
          {config.showAddress && preview.address ? (
            <div className="invoice-preview-muted">{preview.address}</div>
          ) : null}
          {showContactLine ? (
            <div className="invoice-preview-muted">
              {[
                config.showContactNumber && preview.contactNumber,
                config.showTaxNumber && preview.taxNumber && `PAN/VAT: ${preview.taxNumber}`
              ]
                .filter(Boolean)
                .join(' • ')}
            </div>
          ) : null}
        </div>
      ) : null}

      {showTopLine ? (
        <div className="invoice-preview-topline">
          <div>
            {config.showEstimateNumber ? <div><strong>Estimate No:</strong> {preview.estimateNo}</div> : null}
            {config.showInvoiceNo ? <div><strong>Invoice No:</strong> {preview.invoiceNo}</div> : null}
          </div>
          <div className="invoice-preview-right">
            {config.showDate ? <div><strong>Date:</strong> {preview.dateLabel}</div> : null}
            {config.showTime ? <div><strong>Time:</strong> {preview.timeLabel}</div> : null}
          </div>
        </div>
      ) : null}

      {hasMetaLines ? (
        <div className="invoice-preview-meta">
          {isDeliveryOrTakeaway ? (
            <>
              {config.showOrderType ? <div><strong>Type:</strong> {preview.orderType.replace('_', ' ')}</div> : null}
              {config.showCustomer ? <div><strong>Customer:</strong> {preview.customerLabel}</div> : null}
              {config.showEstimateDetails && preview.customerPhone ? <div><strong>Number:</strong> {preview.customerPhone}</div> : null}
              {config.showEstimateDetails && preview.deliveryAddress ? <div><strong>Address:</strong> {preview.deliveryAddress}</div> : null}
              {config.showEstimateDetails && preview.deliveryPlatform ? <div><strong>Platform:</strong> {preview.deliveryPlatform}</div> : null}
            </>
          ) : (
            <>
              {config.showDineIn ? <div><strong>Dine In:</strong> {preview.dineInLabel}</div> : null}
              {config.showCustomer ? <div><strong>Customer:</strong> {preview.customerLabel}</div> : null}
              {config.showOrderType ? <div><strong>Order Type:</strong> {preview.orderType.replace('_', ' ')}</div> : null}
            </>
          )}
          {config.showWaiter ? <div><strong>Waiter:</strong> {preview.waiterLabel}</div> : null}
          {config.showKitchen ? <div><strong>Kitchen:</strong> {preview.kitchenLabel}</div> : null}
        </div>
      ) : null}

      {columnCount > 0 ? (
        <div className="invoice-preview-items">
          <div className="invoice-preview-row invoice-preview-head-row" style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}>
            {config.showItemSN ? <span>S.N</span> : null}
            {config.showHSCode ? <span>HS Code</span> : null}
            {config.showParticular ? <span>Particular</span> : null}
            {config.showRate ? <span>Rate</span> : null}
            {config.showQty ? <span>QTY</span> : null}
            {config.showAmount ? <span>Amount</span> : null}
          </div>

          {preview.items.map((item) => (
            <div key={item.id} className="invoice-preview-row" style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}>
              {config.showItemSN ? <span>{item.sn}</span> : null}
              {config.showHSCode ? <span>{item.hsCode}</span> : null}
              {config.showParticular ? <span>{item.particular}</span> : null}
              {config.showRate ? <span>{item.rate}</span> : null}
              {config.showQty ? <span>{item.qty}</span> : null}
              {config.showAmount ? <span>{item.amount}</span> : null}
            </div>
          ))}
        </div>
      ) : null}

      {summaryRows.length > 0 ? (
        <div className="invoice-preview-summary">
          {summaryRows.map((row) => (
            <div key={row.label} className={`invoice-preview-summary-row ${row.strong ? 'strong' : ''}`}>
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>
      ) : null}

      {hasFooterMeta ? (
        <div className="invoice-preview-footer-meta">
          {config.showInWords ? <div className="invoice-preview-words">{preview.inWords}</div> : null}
          {config.showPaymentMode ? <div><strong>Payment Mode:</strong> {preview.paymentModeLabel}</div> : null}
          {config.showKotNumber ? <div><strong>KOT No:</strong> {preview.kotNumber}</div> : null}
          {config.showAssign ? <div><strong>Assign:</strong> {preview.assignLabel}</div> : null}
          {config.showBilledBy ? <div><strong>Billed By:</strong> {preview.billedBy}</div> : null}
          {config.showServiceDuration ? <div><strong>Service Duration:</strong> {preview.serviceDuration}</div> : null}
          {config.showTenderAmount ? <div><strong>Tender Amount:</strong> {formatMoney(preview.tenderAmount)}</div> : null}
          {config.showChangeDue && preview.tenderAmount > 0 ? (
            <div><strong>Change Due:</strong> {formatMoney(preview.changeDue)}</div>
          ) : null}
        </div>
      ) : null}

      {preview.qrEnabled && preview.qrImageUrl ? (
        <div className="invoice-preview-qr">
          <img src={preview.qrImageUrl} alt={preview.qrFileName || 'QR'} />
          {preview.qrFileName ? <div>{preview.qrFileName}</div> : null}
        </div>
      ) : null}

      {config.showNote && preview.noteText ? (
        <div className="invoice-preview-note">{preview.noteText}</div>
      ) : null}
      {config.showRemarks && preview.footerRemarks ? (
        <div className="invoice-preview-remarks">{preview.footerRemarks}</div>
      ) : null}
      {config.showThanks && preview.footerHeader ? (
        <div className="invoice-preview-thanks">{preview.footerHeader}</div>
      ) : null}
    </div>
  );
};

export default InvoicePreviewCard;
