import React, { useMemo, useState } from 'react';
import { Check, AlertCircle, FileText, Shield } from 'lucide-react';

const TaxRates = ({ settings, taxes, onSaveSettings, onCreateTax, onUpdateTax, onDeleteTax }) => {
  const [relation, setRelation] = useState(settings?.priceRelation || 'inclusive');
  const [taxInfo, setTaxInfo] = useState({
    legalName: settings?.legalName || '',
    taxNumber: settings?.taxNumber || '',
    invoiceType: settings?.invoiceType || 'Estimate Invoice',
    contactNumber: settings?.contactNumber || '',
    address: settings?.address || ''
  });
  const [taxForm, setTaxForm] = useState({ name: '', rate: '', notes: '' });
  const [showModal, setShowModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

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

  const saveSettings = () => {
    const errors = {};
    if (!taxInfo.legalName.trim()) errors.legalName = 'Legal name is required';
    if (!taxInfo.taxNumber.trim()) errors.taxNumber = 'Tax number is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    onSaveSettings?.({
      priceRelation: relation,
      ...taxInfo
    });
  };

  const submitTax = async () => {
    const errors = {};
    if (!taxForm.name.trim()) errors.name = 'Tax name is required';
    if (!taxForm.rate || isNaN(Number(taxForm.rate))) errors.rate = 'Valid rate is required';

    if (Object.keys(errors).length > 0) {
      setTaxForm(prev => ({ ...prev, errors }));
      return;
    }

    await onCreateTax?.({
      name: taxForm.name.trim(),
      rate: Number(taxForm.rate),
      notes: taxForm.notes.trim()
    });
    setTaxForm({ name: '', rate: '', notes: '' });
    setShowModal(false);
  };

  const getTaxStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-emerald-700 bg-emerald-100';
      case 'inactive': return 'text-slate-700 bg-slate-100';
      default: return 'text-slate-700 bg-slate-100';
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-title">Tax & Rates</div>

      <div className="settings-grid" style={{ gap: '1.5rem' }}>
        <div className="settings-card">
          <div className="settings-card-header">
            <Shield size={20} className="text-orange-500" />
            <div>
              <div className="settings-card-title">Price and Tax Relation</div>
              <p className="settings-hint">How prices are displayed to customers</p>
            </div>
          </div>
          <div className="settings-card-body">
            <p className="settings-hint mb-4">All prices of menu items and dishes will be displayed</p>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="relation"
                  value="inclusive"
                  checked={relation === 'inclusive'}
                  onChange={(e) => {
                    setRelation(e.target.value);
                    onSaveSettings?.({ priceRelation: e.target.value, ...taxInfo });
                  }}
                  className="w-4 h-4"
                />
                <span>Inclusive (Tax included in price)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="relation"
                  value="exclusive"
                  checked={relation === 'exclusive'}
                  onChange={(e) => {
                    setRelation(e.target.value);
                    onSaveSettings?.({ priceRelation: e.target.value, ...taxInfo });
                  }}
                  className="w-4 h-4"
                />
                <span>Exclusive (Tax added to price)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <FileText size={20} className="text-orange-500" />
            <div>
              <div className="settings-card-title">Restaurant Tax Details</div>
              <p className="settings-hint">Tax details displayed on invoices and receipts</p>
            </div>
          </div>
          <div className="settings-card-body">
            <div className="settings-grid two">
              <div>
                <label className="field-label">Legal Name *</label>
                <input
                  className={`field-input ${fieldErrors.legalName ? 'border-rose-500' : ''}`}
                  value={taxInfo.legalName}
                  onChange={(e) => setTaxInfo({ ...taxInfo, legalName: e.target.value })}
                  placeholder="Business legal name for tax"
                />
                {fieldErrors.legalName && (
                  <div className="field-hint text-rose-600 mt-1">
                    <AlertCircle size={14} /> {fieldErrors.legalName}
                  </div>
                )}
              </div>
              <div>
                <label className="field-label">Tax Number *</label>
                <input
                  className={`field-input ${fieldErrors.taxNumber ? 'border-rose-500' : ''}`}
                  value={taxInfo.taxNumber}
                  onChange={(e) => setTaxInfo({ ...taxInfo, taxNumber: e.target.value })}
                  placeholder="VAT/GST/Tax ID"
                />
                {fieldErrors.taxNumber && (
                  <div className="field-hint text-rose-600 mt-1">
                    <AlertCircle size={14} /> {fieldErrors.taxNumber}
                  </div>
                )}
              </div>
              <div>
                <label className="field-label">Invoice Type</label>
                <input
                  className="field-input"
                  value={taxInfo.invoiceType}
                  onChange={(e) => setTaxInfo({ ...taxInfo, invoiceType: e.target.value })}
                  placeholder="e.g., Invoice / VAT Invoice / Estimate"
                />
              </div>
              <div>
                <label className="field-label">Contact Number</label>
                <input
                  className="field-input"
                  value={taxInfo.contactNumber}
                  onChange={(e) => setTaxInfo({ ...taxInfo, contactNumber: e.target.value })}
                  placeholder="Phone for tax inquiries"
                />
              </div>
              <div className="field-span-2">
                <label className="field-label">Address</label>
                <textarea
                  className="field-input"
                  rows={2}
                  value={taxInfo.address}
                  onChange={(e) => setTaxInfo({ ...taxInfo, address: e.target.value })}
                  placeholder="Tax office address"
                />
              </div>
            </div>
            <button className="btn btn-primary mt-4" onClick={saveSettings}>Save Tax Details</button>
          </div>
        </div>
      </div>

      <div className="settings-card mt-6">
        <div className="settings-card-header">
          <FileText size={20} className="text-orange-500" />
          <div>
            <div className="settings-card-title">Taxes</div>
            <p className="settings-hint">Additional tax rates for your restaurant</p>
          </div>
        </div>

        {taxRows.length === 0 ? (
          <div className="settings-card-body">
            <div className="empty-state">
              <div className="empty-icon">
                <Shield size={32} />
              </div>
              <div className="empty-title">No taxes configured</div>
              <div className="settings-hint">Set up your main tax under "Tax Details" above, or add additional tax rates below</div>
              <button className="btn btn-primary mt-4" onClick={() => setShowModal(true)}>+ Add Tax Rate</button>
            </div>
          </div>
        ) : (
          <div className="settings-card-body">
            <table className="settings-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tax Name</th>
                  <th>Rate</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {taxRows.map((tax, idx) => (
                  <tr key={tax._id}>
                    <td>{idx + 1}</td>
                    <td>{tax.name}</td>
                    <td>
                      <span className="font-medium">{Number(tax.rate).toFixed(2)}%</span>
                    </td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTaxStatusColor(tax.status)}`}>
                        {tax.status}
                      </span>
                    </td>
                    <td className="text-muted">{tax.notes || '-'}</td>
                    <td className="text-right">
                      <button
                        className="link mr-3"
                        onClick={() => onUpdateTax?.(tax._id, { status: tax.status === 'active' ? 'inactive' : 'active' })}
                      >
                        {tax.status === 'active' ? (
                          <>
                            <Check size={14} className="inline mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <AlertCircle size={14} className="inline mr-1" />
                            Inactive
                          </>
                        )}
                      </button>
                      <button className="link danger" onClick={() => onDeleteTax?.(tax._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add New Tax Rate</div>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="settings-grid">
                <div>
                  <label className="field-label">Tax Name *</label>
                  <input
                    className="field-input"
                    value={taxForm.name}
                    onChange={(e) => setTaxForm({ ...taxForm, name: e.target.value })}
                    placeholder="e.g., GST, VAT, Service Tax"
                  />
                </div>
                <div>
                  <label className="field-label">Tax Rate *</label>
                  <div className="relative">
                    <input
                      className="field-input"
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={taxForm.rate}
                      onChange={(e) => setTaxForm({ ...taxForm, rate: e.target.value })}
                      placeholder="0.00"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">%</span>
                  </div>
                </div>
                <div className="field-span-2">
                  <label className="field-label">Notes (Optional)</label>
                  <input
                    className="field-input"
                    value={taxForm.notes}
                    onChange={(e) => setTaxForm({ ...taxForm, notes: e.target.value })}
                    placeholder="Description or jurisdiction"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setTaxForm({ name: '', rate: '', notes: '' })}>Reset</button>
              <button className="btn btn-primary" onClick={submitTax}>Save Tax</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaxRates;