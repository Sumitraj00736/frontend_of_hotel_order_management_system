import React, { useEffect, useState } from 'react';
import { updateSpace } from './spacesApi.js';

export default function EditSpaceModal({ open, onClose, space, onSaved }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [capacity, setCapacity] = useState('');
  const [charge, setCharge] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open || !space) return;
    setName(space.name || '');
    setType(space.type || '');
    setCapacity(space.capacity ?? '');
    setCharge(space.charge ?? '');
    setActive(space.active !== false);
  }, [open, space]);

  if (!open || !space) return null;

  const save = async () => {
    setSaving(true);
    setErr('');
    try {
      await updateSpace(space._id, {
        name,
        type,
        capacity: capacity !== '' ? Number(capacity) : undefined,
        charge: charge !== '' ? Number(charge) : undefined,
        active
      });
      onSaved?.();
      onClose?.();
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="tables-modal-backdrop" onClick={onClose}>
      <div className="tables-modal" onClick={(e) => e.stopPropagation()}>
        <div className="tables-modal-header">
          <div>
            <h5>Edit Space</h5>
            <p className="text-muted small">Update space details, capacity, and availability.</p>
          </div>
          <button type="button" className="btn btn-outline-light" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="tables-modal-grid">
          <div>
            <label className="form-label">Space Name</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="form-label">Type</label>
            <input className="form-control" value={type} onChange={(e) => setType(e.target.value)} placeholder="e.g. VIP, Rooftop" />
          </div>
          <div>
            <label className="form-label">Capacity</label>
            <input className="form-control" inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          </div>
          <div>
            <label className="form-label">Charge</label>
            <input className="form-control" inputMode="decimal" value={charge} onChange={(e) => setCharge(e.target.value)} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-sm text-slate-700">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
              <span>Active (available for table assignments)</span>
            </label>
          </div>
        </div>

        {err && <div style={{ color: '#b91c1c', fontSize: 13 }}>{err}</div>}
        <div className="tables-modal-actions">
          <button type="button" className="btn btn-outline-light" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !name.trim()}>
            {saving ? 'Saving…' : 'Save Space'}
          </button>
        </div>
      </div>
    </div>
  );
}

