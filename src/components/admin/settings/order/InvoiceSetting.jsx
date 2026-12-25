import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  FileText,
  ImageUp,
  LayoutTemplate,
  ListOrdered,
  Loader2,
  Minus,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  Save,
  SlidersHorizontal,
  Store,
  Trash2,
  Type,
  Calculator
} from 'lucide-react';
import { uploadToCloudinary } from '../../../../api/upload.js';
import { printInvoiceElement } from '../../../../utils/orders/printInvoice.js';
import InvoicePreviewCard from './InvoicePreviewCard.jsx';
import {
  buildInvoicePreviewData,
  DEFAULT_INVOICE_SETTINGS,
  mergeInvoiceSettings
} from './invoicePreviewUtils.js';

const headerVisibilityFields = [
  { key: 'showLogo', label: 'Logo' },
  { key: 'showTitle', label: 'Invoice Title' },
  { key: 'showLegalName', label: 'Legal Name' },
  { key: 'showAddress', label: 'Address' },
  { key: 'showContactNumber', label: 'Contact Number' },
  { key: 'showTaxNumber', label: 'PAN / VAT Number' }
];

const headingFields = [
  { key: 'showEstimateDetails', label: 'Detail For Estimate' },
  { key: 'showEstimateNumber', label: 'Estimate Number' },
  { key: 'showInvoiceNo', label: 'Invoice No' },
  { key: 'showDate', label: 'Date' },
  { key: 'showTime', label: 'Time' },
  { key: 'showDineIn', label: 'Dine In / Table' },
  { key: 'showCustomer', label: 'Customer' },
  { key: 'showOrderType', label: 'Order Type' },
  { key: 'showWaiter', label: 'Waiter' },
  { key: 'showKitchen', label: 'Kitchen' }
];

const lineFields = [
  { key: 'showItemSN', label: 'S.N' },
  { key: 'showHSCode', label: 'HS Code' },
  { key: 'showParticular', label: 'Particular' },
  { key: 'showRate', label: 'Rate' },
  { key: 'showQty', label: 'QTY' },
  { key: 'showAmount', label: 'Amount' }
];

const subtotalFields = [
  { key: 'showItemTotal', label: 'Item Total' },
  { key: 'showSubTotal', label: 'Sub Total' },
  { key: 'showDiscount', label: 'Discount' },
  { key: 'showTaxableAmount', label: 'Taxable Amount' },
  { key: 'showTax', label: 'Tax' },
  { key: 'showRoundOff', label: 'Round Off' },
  { key: 'showTip', label: 'Tip' },
  { key: 'showGrandTotal', label: 'Grand Total' }
];

const footerFields = [
  { key: 'showInWords', label: 'Amount In Words' },
  { key: 'showPaymentMode', label: 'Payment Mode' },
  { key: 'showKotNumber', label: 'KOT Number' },
  { key: 'showAssign', label: 'Assign' },
  { key: 'showBilledBy', label: 'Billed By' },
  { key: 'showServiceDuration', label: 'Service Duration' },
  { key: 'showTenderAmount', label: 'Tender Amount' },
  { key: 'showChangeDue', label: 'Change Due' },
  { key: 'showNote', label: 'Disclaimer Note' },
  { key: 'showRemarks', label: 'Remarks' },
  { key: 'showThanks', label: 'Thank You Footer' }
];

const sampleOrder = {
  invoiceNo: '##',
  kotNo: '48',
  createdAt: '2025-11-24T11:10:00.000Z',
  orderType: 'dine_in',
  table: { tableNumber: 1 },
  customerName: 'Nischal',
  customerPhone: '9779844736540',
  createdBy: { name: 'Aakash Acharya' },
  kitchenAssigned: { name: 'Kitchen A' },
  assignedStaff: { name: 'Laxmi' },
  paymentMethod: 'Bank Transfer',
  tenderAmount: 2100,
  items: [
    { _id: '1', menuItem: { name: 'Chicken Cheese Pizza' }, quantity: 1, priceAtOrderTime: 680, hsCode: '1001' },
    { _id: '2', menuItem: { name: 'Dry Mix' }, quantity: 1, priceAtOrderTime: 350, hsCode: '1002' },
    { _id: '3', menuItem: { name: 'Veg Organic Thali' }, quantity: 1, priceAtOrderTime: 490, hsCode: '1003' },
    { _id: '4', menuItem: { name: 'Burger - Veg' }, quantity: 1, priceAtOrderTime: 180, hsCode: '1004' }
  ]
};

const sampleSummary = {
  subtotal: 1700,
  discountType: 'percent',
  discountValue: 10.21,
  taxableAmount: 1474.07,
  taxRate: 0,
  taxAmount: 0,
  roundOff: 30,
  tipsAmount: 500,
  total: 1793.63,
  tenderAmount: 2100,
  paymentStatus: 'paid',
  payments: [
    { method: 'Bank Transfer', amount: 1000 },
    { method: 'Bank Transfer', amount: 1000 }
  ],
  customerName: 'Nischal',
  assignedStaffId: 'staff-preview'
};

const inputCls =
  'w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition';

const SectionCard = ({ icon: Icon, title, subtitle, action, children }) => (
  <section className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
    <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Icon size={17} />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 m-0 leading-tight">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5 m-0">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
    <div className="p-5">{children}</div>
  </section>
);

const ToggleChip = ({ label, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer select-none ${
      checked
        ? 'bg-orange-50/80 border-orange-300 text-orange-700 shadow-xs'
        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
    }`}
  >
    <span
      className={`w-4 h-4 rounded-md flex items-center justify-center transition shrink-0 ${
        checked ? 'bg-orange-500 text-white' : 'bg-slate-100 border border-slate-200'
      }`}
    >
      {checked && <Check size={11} strokeWidth={3} />}
    </span>
    <span className="truncate">{label}</span>
  </button>
);

const ToggleSection = ({ icon, title, subtitle, fields, form, onUpdate }) => {
  const allOn = fields.every((f) => Boolean(form[f.key]));
  const toggleAll = () => {
    const patch = {};
    fields.forEach((f) => {
      patch[f.key] = !allOn;
    });
    onUpdate(patch);
  };

  return (
    <SectionCard
      icon={icon}
      title={title}
      subtitle={subtitle}
      action={
        <button
          type="button"
          onClick={toggleAll}
          className="text-[11px] font-bold text-orange-600 hover:text-orange-700 px-2.5 py-1 rounded-lg hover:bg-orange-50 transition cursor-pointer"
        >
          {allOn ? 'Hide all' : 'Show all'}
        </button>
      }
    >
      <div className="flex flex-wrap gap-2">
        {fields.map((field) => (
          <ToggleChip
            key={field.key}
            label={field.label}
            checked={Boolean(form[field.key])}
            onChange={(next) => onUpdate({ [field.key]: next })}
          />
        ))}
      </div>
    </SectionCard>
  );
};

const UploadField = ({ label, value, loading, onUpload, onRemove }) => (
  <div className="space-y-1.5">
    <span className="block text-xs font-bold text-slate-700">{label}</span>
    <div className="flex items-center gap-2.5">
      <label className="flex-1 h-10 px-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-orange-50/40 hover:border-orange-300 text-slate-600 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
        {loading ? (
          <>
            <Loader2 size={15} className="animate-spin text-orange-500" />
            <span>Uploading...</span>
          </>
        ) : (
          <>
            <ImageUp size={15} className="text-slate-400" />
            <span className="truncate">{value ? 'Replace image' : 'Upload image'}</span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          hidden
          disabled={loading}
          onChange={(e) => onUpload?.(e.target.files?.[0])}
        />
      </label>
      {value && (
        <div className="flex items-center gap-1.5 shrink-0">
          <img
            src={value}
            alt={label}
            className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white"
          />
          <button
            type="button"
            title="Remove image"
            onClick={onRemove}
            className="w-8 h-10 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center transition cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  </div>
);

const InvoiceSetting = ({ value, onSave, saving = false }) => {
  const [form, setForm] = useState(mergeInvoiceSettings(value || DEFAULT_INVOICE_SETTINGS));
  const [uploading, setUploading] = useState({ logo: false, qr: false });
  const previewRef = useRef(null);

  useEffect(() => {
    setForm(mergeInvoiceSettings(value || DEFAULT_INVOICE_SETTINGS));
  }, [value]);

  const update = (patch) => setForm((prev) => mergeInvoiceSettings({ ...prev, ...patch }));

  const handleUpload = async (file, key) => {
    if (!file) return;
    setUploading((prev) => ({ ...prev, [key]: true }));
    try {
      const url = await uploadToCloudinary(file);
      if (key === 'logo') {
        update({ logoUrl: url });
      } else {
        update({ qrImageUrl: url });
      }
    } finally {
      setUploading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const preview = useMemo(
    () =>
      buildInvoicePreviewData({
        order: sampleOrder,
        summary: sampleSummary,
        invoiceSettings: form,
        assignedStaffName: 'Laxmi'
      }),
    [form]
  );

  const isBusy = uploading.logo || uploading.qr || saving;

  return (
    <div className="w-full min-h-full">
      <div className="p-4 sm:p-6 pb-12 space-y-5 max-w-[1440px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <ReceiptText size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight m-0">
              Invoice Settings
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 m-0">
              Customize every section of your checkout preview and thermal printed receipts.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => printInvoiceElement(previewRef.current, 'Invoice Preview')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
          >
            <Printer size={14} />
            Test Print
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              void onSave?.(form);
            }}
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>
              {saving ? 'Saving...' : uploading.logo || uploading.qr ? 'Uploading...' : 'Save Changes'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Settings Column */}
        <div className="xl:col-span-7 2xl:col-span-8 space-y-5">
          <SectionCard
            icon={Store}
            title="Restaurant Information"
            subtitle="Details displayed at the top of printed invoices"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Invoice Title</label>
                <input
                  className={inputCls}
                  value={form.invoiceType || ''}
                  onChange={(e) => update({ invoiceType: e.target.value })}
                  placeholder="Estimate Invoice"
                />
              </div>
              <UploadField
                label="Restaurant Logo"
                value={form.logoUrl}
                loading={uploading.logo}
                onUpload={(file) => handleUpload(file, 'logo')}
                onRemove={() => update({ logoUrl: '' })}
              />
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Legal Name</label>
                <input
                  className={inputCls}
                  value={form.legalName || ''}
                  onChange={(e) => update({ legalName: e.target.value })}
                  placeholder="Your restaurant name"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Contact Number</label>
                <input
                  className={inputCls}
                  value={form.contactNumber || ''}
                  onChange={(e) => update({ contactNumber: e.target.value })}
                  placeholder="+977 98XXXXXXXX"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">PAN / VAT Number</label>
                <input
                  className={inputCls}
                  value={form.taxNumber || ''}
                  onChange={(e) => update({ taxNumber: e.target.value })}
                  placeholder="e.g. 601234567"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Address</label>
                <input
                  className={inputCls}
                  value={form.address || ''}
                  onChange={(e) => update({ address: e.target.value })}
                  placeholder="Street, City"
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={Type}
            title="Print Layout & Typography"
            subtitle="Match your thermal printer paper roll and preferred text size"
          >
            <div className="flex flex-wrap items-center gap-6">
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-700">Font Size (px)</span>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => update({ fontSize: Math.max(8, Number(form.fontSize || 9) - 1) })}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-sm font-extrabold text-slate-900 tabular-nums">
                    {form.fontSize || 9}
                  </span>
                  <button
                    type="button"
                    onClick={() => update({ fontSize: Math.min(18, Number(form.fontSize || 9) + 1) })}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-700">Thermal Paper Width</span>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 gap-1">
                  {[
                    { id: '58mm', label: '58mm Narrow' },
                    { id: '80mm', label: '80mm Standard' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => update({ paperWidth: opt.id })}
                      className={`h-8 px-3.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        (form.paperWidth || '80mm') === opt.id
                          ? 'bg-white text-orange-600 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          <ToggleSection
            icon={LayoutTemplate}
            title="Header Visibility"
            subtitle="Choose which store details appear in the invoice header"
            fields={headerVisibilityFields}
            form={form}
            onUpdate={update}
          />

          <ToggleSection
            icon={SlidersHorizontal}
            title="Order & Heading Details"
            subtitle="Toggle invoice numbers, timestamps, table, customer, and staff lines"
            fields={headingFields}
            form={form}
            onUpdate={update}
          />

          <ToggleSection
            icon={ListOrdered}
            title="Line Item Columns"
            subtitle="Control which columns are displayed in the ordered items table"
            fields={lineFields}
            form={form}
            onUpdate={update}
          />

          <ToggleSection
            icon={Calculator}
            title="Summary & Totals"
            subtitle="Show or hide subtotal, discount, tax, tips, and grand total rows"
            fields={subtotalFields}
            form={form}
            onUpdate={update}
          />

          <ToggleSection
            icon={FileText}
            title="Footer Metadata"
            subtitle="Control payment mode, KOT number, billed by, duration, and notes"
            fields={footerFields}
            form={form}
            onUpdate={update}
          />

          <SectionCard
            icon={QrCode}
            title="QR Attachment"
            subtitle="Optionally print a payment or feedback QR code on every receipt"
            action={
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={Boolean(form.qrEnabled)}
                  onChange={(e) => update({ qrEnabled: e.target.checked })}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-orange-500/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500" />
              </label>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">QR Caption</label>
                <input
                  className={inputCls}
                  value={form.qrFileName || ''}
                  onChange={(e) => update({ qrFileName: e.target.value })}
                  placeholder="e.g. Scan to pay via Fonepay"
                />
              </div>
              <UploadField
                label="QR Image"
                value={form.qrImageUrl}
                loading={uploading.qr}
                onUpload={(file) => handleUpload(file, 'qr')}
                onRemove={() => update({ qrImageUrl: '' })}
              />
            </div>
          </SectionCard>

          <SectionCard
            icon={ReceiptText}
            title="Disclaimer & Footer Text"
            subtitle="Customize the non-tax disclaimer, thank-you title, and closing remarks"
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Disclaimer Note</label>
                <input
                  className={inputCls}
                  value={form.noteText ?? ''}
                  onChange={(e) => update({ noteText: e.target.value })}
                  placeholder="This is not a Tax Invoice!"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Thank You Header</label>
                <input
                  className={inputCls}
                  value={form.footer?.header || ''}
                  onChange={(e) => update({ footer: { ...(form.footer || {}), header: e.target.value } })}
                  placeholder="Thank You"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Remarks</label>
                <textarea
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 resize-none transition"
                  value={form.footer?.remarks || ''}
                  onChange={(e) => update({ footer: { ...(form.footer || {}), remarks: e.target.value } })}
                  placeholder="Thank you for your visit! Visit again"
                />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right Sticky Live Preview */}
        <aside className="xl:col-span-5 2xl:col-span-4 xl:sticky xl:top-5 space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 m-0">
                  Live Print Preview
                </h3>
                <p className="text-[11px] text-slate-400 m-0">
                  {(form.paperWidth || '80mm')} thermal · {form.fontSize || 9}px
                </p>
              </div>
              <button
                type="button"
                onClick={() => printInvoiceElement(previewRef.current, 'Invoice Preview')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <Printer size={12} />
                Print
              </button>
            </div>
            <div className="p-4 bg-slate-100/70 flex justify-center">
              <div
                ref={previewRef}
                className={`w-full transition-all ${
                  form.paperWidth === '58mm' ? 'max-w-[260px]' : 'max-w-[360px]'
                }`}
              >
                <InvoicePreviewCard preview={preview} settings={form} />
              </div>
            </div>
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
};

export default InvoiceSetting;
