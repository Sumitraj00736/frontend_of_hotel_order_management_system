import React, { useMemo, useState } from 'react';
import {
  Check,
  AlertCircle,
  FileText,
  Shield,
  Plus,
  Trash2,
  X,
  Percent,
  Save
} from 'lucide-react';

const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all';

const TaxRates = ({ settings, taxes, onSaveSettings, onCreateTax, onUpdateTax, onDeleteTax }) => {
  const [relation, setRelation] = useState(settings?.priceRelation || 'inclusive');
  const [taxInfo, setTaxInfo] = useState({
    legalName: settings?.legalName || '',
    taxNumber: settings?.taxNumber || '',
    invoiceType: settings?.invoiceType || 'Estimate Invoice',
    contactNumber: settings?.contactNumber || '',
    address: settings?.address || ''
  });
  const [taxForm, setTaxForm] = useState({ name: '', rate: '', notes: '', errors: {} });
  const [showModal, setShowModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingTax, setSavingTax] = useState(false);

  React.useEffect(() => {
    if (!settings) return;
    setRelation(settings.priceRelation || 'inclusive');
    setTaxInfo({
      legalName: settings.legalName || '',
      taxNumber: settings.taxNumber || '',
      invoiceType: settings.invoiceType || 'Estimate Invoice',
      contactNumber: settings.contactNumber || '',
      address: settings.address || ''
    });
  }, [settings]);

  const taxRows = useMemo(() => taxes || [], [taxes]);

  const saveSettings = async () => {
    const errors = {};
    if (!taxInfo.legalName.trim()) errors.legalName = 'Legal name is required';
    if (!taxInfo.taxNumber.trim()) errors.taxNumber = 'Tax number is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSavingSettings(true);
    try {
      await onSaveSettings?.({
        priceRelation: relation,
        ...taxInfo
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const submitTax = async (e) => {
    e?.preventDefault();
    const errors = {};
    if (!taxForm.name.trim()) errors.name = 'Tax name is required';
    if (taxForm.rate === '' || isNaN(Number(taxForm.rate)) || Number(taxForm.rate) < 0) {
      errors.rate = 'Valid rate is required';
    }

    if (Object.keys(errors).length > 0) {
      setTaxForm((prev) => ({ ...prev, errors }));
      return;
    }

    setSavingTax(true);
    try {
      await onCreateTax?.({
        name: taxForm.name.trim(),
        rate: Number(taxForm.rate),
        notes: taxForm.notes.trim()
      });
      setTaxForm({ name: '', rate: '', notes: '', errors: {} });
      setShowModal(false);
    } finally {
      setSavingTax(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Percent size={20} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
              Tax & Rates
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Configure pricing tax behavior, legal tax identity, and additional tax slabs.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm transition-all self-end sm:self-center"
        >
          <Plus size={14} /> Add Tax Rate
        </button>
      </div>

      {/* Top Grid: Price Relation + Legal Tax Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Price & Tax Relation */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Shield size={16} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 m-0">Price & Tax Relation</h2>
              <p className="text-xs text-slate-500 m-0">How menu prices are calculated</p>
            </div>
          </div>

          <div className="p-5 flex flex-col gap-3">
            {[
              {
                id: 'inclusive',
                title: 'Inclusive Pricing',
                desc: 'Tax is already included in displayed menu prices.'
              },
              {
                id: 'exclusive',
                title: 'Exclusive Pricing',
                desc: 'Tax is calculated and added on top of menu prices.'
              }
            ].map((opt) => {
              const active = relation === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRelation(opt.id);
                    onSaveSettings?.({ priceRelation: opt.id, ...taxInfo });
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                    active
                      ? 'bg-orange-50/80 border-orange-400 ring-2 ring-orange-500/15'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      active ? 'border-orange-500 bg-orange-500' : 'border-slate-300'
                    }`}
                  >
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </span>
                  <div>
                    <div className={`text-sm font-bold ${active ? 'text-orange-900' : 'text-slate-800'}`}>
                      {opt.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Restaurant Tax Details */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <FileText size={16} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 m-0">Restaurant Tax Details</h2>
              <p className="text-xs text-slate-500 m-0">Displayed on customer invoices and tax receipts</p>
            </div>
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Legal Name <span className="text-rose-500">*</span>
                </label>
                <input
                  className={`${inputCls} ${fieldErrors.legalName ? 'border-rose-500' : ''}`}
                  value={taxInfo.legalName}
                  onChange={(e) => {
                    setTaxInfo({ ...taxInfo, legalName: e.target.value });
                    if (fieldErrors.legalName) setFieldErrors({ ...fieldErrors, legalName: '' });
                  }}
                  placeholder="Business legal name"
                />
                {fieldErrors.legalName && (
                  <div className="flex items-center gap-1 text-xs font-semibold text-rose-600 mt-1">
                    <AlertCircle size={13} /> {fieldErrors.legalName}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tax / VAT / PAN Number <span className="text-rose-500">*</span>
                </label>
                <input
                  className={`${inputCls} ${fieldErrors.taxNumber ? 'border-rose-500' : ''}`}
                  value={taxInfo.taxNumber}
                  onChange={(e) => {
                    setTaxInfo({ ...taxInfo, taxNumber: e.target.value });
                    if (fieldErrors.taxNumber) setFieldErrors({ ...fieldErrors, taxNumber: '' });
                  }}
                  placeholder="VAT / GST / PAN ID"
                />
                {fieldErrors.taxNumber && (
                  <div className="flex items-center gap-1 text-xs font-semibold text-rose-600 mt-1">
                    <AlertCircle size={13} /> {fieldErrors.taxNumber}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Invoice Type</label>
                <input
                  className={inputCls}
                  value={taxInfo.invoiceType}
                  onChange={(e) => setTaxInfo({ ...taxInfo, invoiceType: e.target.value })}
                  placeholder="e.g., VAT Invoice / Estimate"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Contact Number</label>
                <input
                  className={inputCls}
                  value={taxInfo.contactNumber}
                  onChange={(e) => setTaxInfo({ ...taxInfo, contactNumber: e.target.value })}
                  placeholder="Phone for tax inquiries"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Tax Office Address</label>
                <input
                  className={inputCls}
                  value={taxInfo.address}
                  onChange={(e) => setTaxInfo({ ...taxInfo, address: e.target.value })}
                  placeholder="Registered tax address"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={saveSettings}
                disabled={savingSettings}
                className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-50"
              >
                <Save size={14} />
                {savingSettings ? 'Saving...' : 'Save Tax Details'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Tax Rates Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <FileText size={16} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 m-0">
                Additional Tax Rates ({taxRows.length})
              </h2>
              <p className="text-xs text-slate-500 m-0">Custom VAT, GST, or service tax slabs</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border border-orange-200 bg-orange-50 text-orange-600 text-xs font-bold hover:bg-orange-100 transition-colors"
          >
            <Plus size={13} /> Add Rate
          </button>
        </div>

        {taxRows.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <Shield size={22} />
            </div>
            <div className="text-sm font-bold text-slate-800">No additional taxes configured</div>
            <p className="text-xs text-slate-500 max-w-sm m-0">
              Add VAT, GST, or custom tax rates to apply them on orders and invoices.
            </p>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="mt-2 inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
            >
              <Plus size={14} /> Add Tax Rate
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left w-10">#</th>
                  <th className="px-4 py-3 text-left">Tax Name</th>
                  <th className="px-4 py-3 text-left">Rate</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Notes</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {taxRows.map((tax, idx) => {
                  const isActive = tax.status === 'active';
                  return (
                    <tr key={tax._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 text-slate-400 font-semibold">{idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">{tax.name}</td>
                      <td className="px-4 py-3 font-extrabold text-orange-600">
                        {Number(tax.rate).toFixed(2)}%
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {isActive ? <Check size={11} /> : <AlertCircle size={11} />}
                          {tax.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{tax.notes || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTax?.(tax._id, { status: isActive ? 'inactive' : 'active' })
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
                          >
                            {isActive ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTax?.(tax._id)}
                            className="w-8 h-8 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center transition-colors"
                            title="Delete tax"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Tax Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Percent size={17} />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 m-0">Add New Tax Rate</h3>
                  <p className="text-xs text-slate-400 m-0">Create a reusable tax slab</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={submitTax} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tax Name <span className="text-rose-500">*</span>
                </label>
                <input
                  className={inputCls}
                  value={taxForm.name}
                  onChange={(e) => setTaxForm({ ...taxForm, name: e.target.value, errors: {} })}
                  placeholder="e.g., VAT, GST, Service Tax"
                />
                {taxForm.errors?.name && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 m-0">{taxForm.errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tax Rate (%) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    className={`${inputCls} pr-8`}
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={taxForm.rate}
                    onChange={(e) => setTaxForm({ ...taxForm, rate: e.target.value, errors: {} })}
                    placeholder="13.00"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    %
                  </span>
                </div>
                {taxForm.errors?.rate && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 m-0">{taxForm.errors.rate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Notes (Optional)</label>
                <input
                  className={inputCls}
                  value={taxForm.notes}
                  onChange={(e) => setTaxForm({ ...taxForm, notes: e.target.value })}
                  placeholder="Description or jurisdiction"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTaxForm({ name: '', rate: '', notes: '', errors: {} })}
                  className="px-4 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={savingTax}
                  className="px-4 h-9 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {savingTax ? 'Saving...' : 'Save Tax'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaxRates;
