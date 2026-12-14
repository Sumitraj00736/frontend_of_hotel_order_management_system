import React, { useState, useEffect } from 'react';
import { X, Users, ChevronDown, ChevronUp, AlertCircle, RotateCcw } from 'lucide-react';

const DEFAULT_FORM = {
  name: '',
  phone: '',
  openingBalanceType: 'dr',
  openingAmount: '0',
  legalName: '',
  taxNumber: '',
  email: '',
  address: '',
  dob: ''
};

const SupplierForm = ({ open, onClose, onSave, initialData }) => {
  const [form, setForm] = useState(initialData || DEFAULT_FORM);
  const [showAdditional, setShowAdditional] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(initialData || DEFAULT_FORM);
      setError('');
      setShowAdditional(Boolean(initialData?.legalName || initialData?.taxNumber || initialData?.email || initialData?.address));
    }
  }, [initialData, open]);

  if (!open) return null;

  const set = (key, value) => {
    if (error) setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!form.name?.trim()) {
      setError('Supplier name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        openingAmount: Number(form.openingAmount || 0)
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save supplier');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay inv-modal-overlay animate-in" onClick={onClose}>
      <div
        className="modal-panel inv-modal-panel inv-modal-lg animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="inv-modal-head">
          <div className="flex items-center gap-3">
            <div className="inv-modal-icon">
              <Users size={20} />
            </div>
            <div>
              <div className="inv-modal-eyebrow">Vendor Directory</div>
              <h4 className="inv-modal-title">
                {initialData ? 'Edit Supplier' : 'Add New Supplier'}
              </h4>
            </div>
          </div>
          <button
            type="button"
            className="inv-modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="inv-form-body">
          {error && (
            <div className="inv-form-alert">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Primary Info */}
          <div className="inv-form-section">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="inv-label">
                  Supplier Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  autoFocus
                  className="inv-input"
                  placeholder="Enter supplier name"
                  value={form.name || ''}
                  onChange={(e) => set('name', e.target.value)}
                />
              </div>

              <div>
                <label className="inv-label">Phone Number</label>
                <div className="inv-input-prefix-wrap">
                  <span className="inv-input-prefix">+977</span>
                  <input
                    type="text"
                    className="inv-input inv-input-with-prefix"
                    placeholder="98XXXXXXXX"
                    value={form.phone || ''}
                    onChange={(e) => set('phone', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Opening Balance */}
          <div className="inv-form-section inv-form-section-muted">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-7">
                <label className="inv-label">Opening Balance Type</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => set('openingBalanceType', 'dr')}
                    className={`inv-balance-toggle ${form.openingBalanceType === 'dr' ? 'active-dr' : ''}`}
                  >
                    <span className="inv-radio-dot" />
                    <span>To Collect (Dr)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => set('openingBalanceType', 'cr')}
                    className={`inv-balance-toggle ${form.openingBalanceType === 'cr' ? 'active-cr' : ''}`}
                  >
                    <span className="inv-radio-dot" />
                    <span>To Pay (Cr)</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <label className="inv-label">Opening Amount</label>
                <div className="inv-input-prefix-wrap">
                  <span className="inv-input-prefix">Rs</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="inv-input inv-input-with-prefix"
                    value={form.openingAmount ?? ''}
                    onChange={(e) => set('openingAmount', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Additional Details Toggle */}
          <button
            type="button"
            className="flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-wider bg-transparent border-0 p-0 cursor-pointer"
            onClick={() => setShowAdditional(!showAdditional)}
          >
            <span>Additional Business Details</span>
            {showAdditional ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {showAdditional && (
            <div className="inv-form-section grid grid-cols-1 md:grid-cols-2 gap-3.5 animate-in">
              <div>
                <label className="inv-label">Legal Business Name</label>
                <input
                  type="text"
                  className="inv-input"
                  placeholder="Registered entity name"
                  value={form.legalName || ''}
                  onChange={(e) => set('legalName', e.target.value)}
                />
              </div>
              <div>
                <label className="inv-label">PAN / VAT / Tax Number</label>
                <input
                  type="text"
                  className="inv-input"
                  placeholder="Tax registration no."
                  value={form.taxNumber || ''}
                  onChange={(e) => set('taxNumber', e.target.value)}
                />
              </div>
              <div>
                <label className="inv-label">Email Address</label>
                <input
                  type="email"
                  className="inv-input"
                  placeholder="supplier@example.com"
                  value={form.email || ''}
                  onChange={(e) => set('email', e.target.value)}
                />
              </div>
              <div>
                <label className="inv-label">Address</label>
                <input
                  type="text"
                  className="inv-input"
                  placeholder="City, Street"
                  value={form.address || ''}
                  onChange={(e) => set('address', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="inv-modal-foot">
            <button
              type="button"
              className="inv-btn-ghost"
              onClick={() => {
                setForm(DEFAULT_FORM);
                setError('');
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="inv-btn-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inv-btn-primary"
              >
                {saving ? 'Saving...' : initialData ? 'Update Supplier' : 'Save Supplier'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SupplierForm;
