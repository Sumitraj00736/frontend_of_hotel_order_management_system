import React, { useEffect, useState, useRef } from 'react';
import { uploadToCloudinary } from '../../../../api/upload.js';
import { Camera, MapPin, Phone, Mail, Globe, Calendar, User, Share2, AlertTriangle, Trash2, UserCheck } from 'lucide-react';

const typeOptions = ['FastFood', 'Resort', 'Hotel', 'Bakery', 'Cloud Kitchen', 'Bar', 'Cafe', 'Restaurant'];

const RestaurantDetails = ({ value, onSave }) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subdomain: '',
    country: 'Nepal',
    currency: 'NPR',
    address: '',
    priceField: 'NPR',
    openingDate: '',
    types: [],
    profileImageUrl: '',
    social: {
      facebook: '',
      instagram: '',
      tiktok: '',
      googleReview: ''
    }
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({ avatar: false });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!value) return;
    setForm((prev) => ({
      ...prev,
      ...value,
      social: { ...prev.social, ...(value.social || {}) },
      openingDate: value.openingDate ? value.openingDate.slice(0, 10) : prev.openingDate
    }));
  }, [value]);

  // Track changes
  useEffect(() => {
    const changed = JSON.stringify(form) !== JSON.stringify(value || {});
    setHasChanges(changed);
  }, [form, value]);

  const toggleType = (item) => {
    setForm((prev) => {
      const exists = prev.types.includes(item);
      const nextTypes = exists ? prev.types.filter((t) => t !== item) : [...prev.types, item];
      return { ...prev, types: nextTypes };
    });
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading({ avatar: true });
    try {
      const url = await uploadToCloudinary(file);
      setForm((prev) => ({ ...prev, profileImageUrl: url }));
    } finally {
      setUploading({ avatar: false });
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Preview immediately
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({ ...prev, profileImageUrl: reader.result }));
      };
      reader.readAsDataURL(file);
      handleUpload(file);
    }
  };

  const openFileTypeModal = () => {
    fileInputRef.current?.click();
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave?.({
        ...form,
        openingDate: form.openingDate || undefined
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1 className="settings-title">Restaurant Details</h1>
        <p className="settings-hint">Manage your restaurant's information and branding</p>
      </div>

      <div className="settings-card">
        <div className="settings-card-header">
          <Camera size={20} className="text-orange-500" />
          <div>
            <div className="settings-card-title">Restaurant Profile</div>
            <p className="settings-hint">This appears on menus, invoices, and your public page</p>
          </div>
        </div>
        <div className="settings-card-body">
          <div className="profile-header">
            <div className="profile-avatar">
              {form.profileImageUrl ? (
                <img src={form.profileImageUrl} alt="restaurant profile" />
              ) : (
                <div className="avatar-placeholder">
                  {form.name ? form.name.slice(0, 2).toUpperCase() : 'RS'}
                </div>
              )}
              <button
                className="avatar-upload-btn"
                onClick={openFileTypeModal}
                disabled={uploading.avatar}
                title="Upload profile image"
              >
                <Camera size={18} />
              </button>
            </div>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              hidden
              onChange={handleFileInput}
            />
            {uploading.avatar && (
              <div className="upload-status">Uploading...</div>
            )}
          </div>

          <div className="settings-grid">
            <div>
              <label className="field-label">Restaurant Name *</label>
              <input
                className="field-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your restaurant's legal name"
              />
            </div>
            <div>
              <label className="field-label">Phone Number *</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="field-input pl-10"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+977 12345678"
                />
              </div>
            </div>
            <div>
              <label className="field-label">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="field-input pl-10"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="info@yourrestaurant.com"
                />
              </div>
            </div>
            <div>
              <label className="field-label">Subdomain *</label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="field-input pl-10"
                  value={form.subdomain}
                  onChange={(e) => setForm({ ...form, subdomain: e.target.value })}
                  placeholder="your-restaurant"
                />
                <span className="field-suffix">.restro.link</span>
              </div>
            </div>
            <div>
              <label className="field-label">Country *</label>
              <select
                className="field-input"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              >
                <option value="Nepal">Nepal</option>
                <option value="India">India</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="field-label">Currency *</label>
              <input
                className="field-input"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                placeholder="Currency code (e.g., NPR, USD)"
              />
            </div>
            <div>
              <label className="field-label">Address *</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <textarea
                  className="field-input pl-10"
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Physical address"
                />
              </div>
            </div>
            <div>
              <label className="field-label">Opening Date *</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  className="field-input pl-10"
                  value={form.openingDate}
                  onChange={(e) => setForm({ ...form, openingDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="field-label">Price Display *</label>
              <input
                className="field-input"
                value={form.priceField}
                onChange={(e) => setForm({ ...form, priceField: e.target.value })}
                placeholder="e.g., NPR, USD, ₹"
              />
            </div>
          </div>

          <div className="type-section">
            <label className="field-label">Restaurant Type *</label>
            <div className="type-chips">
              {typeOptions.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`type-chip ${form.types.includes(item) ? 'active' : ''}`}
                  onClick={() => toggleType(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            {form.types.length === 0 && (
              <p className="settings-hint mt-2">Select at least one type</p>
            )}
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-header">
          <Share2 size={20} className="text-orange-500" />
          <div>
            <div className="settings-card-title">Social Media Links</div>
            <p className="settings-hint">These appear on your public menu page</p>
          </div>
        </div>
        <div className="settings-card-body">
          <div className="settings-grid two">
            <div>
              <label className="field-label">Facebook</label>
              <input
                className="field-input"
                value={form.social.facebook}
                onChange={(e) => setForm({
                  ...form,
                  social: { ...form.social, facebook: e.target.value }
                })}
                placeholder="https://facebook.com/yourrestaurant"
              />
            </div>
            <div>
              <label className="field-label">Instagram</label>
              <input
                className="field-input"
                value={form.social.instagram}
                onChange={(e) => setForm({
                  ...form,
                  social: { ...form.social, instagram: e.target.value }
                })}
                placeholder="https://instagram.com/yourrestaurant"
              />
            </div>
            <div>
              <label className="field-label">TikTok</label>
              <input
                className="field-input"
                value={form.social.tiktok}
                onChange={(e) => setForm({
                  ...form,
                  social: { ...form.social, tiktok: e.target.value }
                })}
                placeholder="https://tiktok.com/@yourrestaurant"
              />
            </div>
            <div>
              <label className="field-label">Google Reviews</label>
              <input
                className="field-input"
                value={form.social.googleReview}
                onChange={(e) => setForm({
                  ...form,
                  social: { ...form.social, googleReview: e.target.value }
                })}
                placeholder="https://g.page/yourrestaurant"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="settings-card danger">
        <div className="settings-card-header">
          <AlertTriangle size={20} className="text-rose-500" />
          <div>
            <div className="settings-card-title">Dangerous Actions</div>
            <p className="settings-hint">These actions cannot be undone</p>
          </div>
        </div>
        <div className="settings-card-body">
          <div className="danger-actions">
            <button className="danger-card">
              <UserCheck size={16} />
              Reset Restaurant
            </button>
            <button className="danger-card">
              <Share2 size={16} />
              Transfer Ownership
            </button>
            <button className="danger-card danger">
              <Trash2 size={16} />
              Delete Restaurant
            </button>
          </div>
        </div>
      </div>

      <div className="settings-actions">
        <button
          className="btn btn-ghost"
          onClick={() => setForm(value || form)}
          disabled={!hasChanges || saving}
        >
          Reset
        </button>
        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={!hasChanges || saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default RestaurantDetails;