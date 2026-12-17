import React, { useEffect, useState, useRef } from 'react';
import { uploadToCloudinary } from '../../../../api/upload.js';
import {
  Camera,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  Share2,
  Building2,
  Check,
  RotateCcw,
  Save,
  Loader2
} from 'lucide-react';

const typeOptions = ['FastFood', 'Resort', 'Hotel', 'Bakery', 'Cloud Kitchen', 'Bar', 'Cafe', 'Restaurant'];

const inputCls =
  'w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition-all';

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
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({ ...prev, profileImageUrl: reader.result }));
      };
      reader.readAsDataURL(file);
      handleUpload(file);
    }
  };

  const handleReset = () => {
    if (!value) return;
    setForm((prev) => ({
      ...prev,
      ...value,
      social: { ...prev.social, ...(value.social || {}) },
      openingDate: value.openingDate ? value.openingDate.slice(0, 10) : ''
    }));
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
    <div className="w-full max-w-5xl mx-auto px-1 sm:px-2 py-2 flex flex-col gap-5 pb-10">
      {/* Page Header */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0">
            <Building2 size={21} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0 tracking-tight">
                Restaurant Details
              </h1>
              {hasChanges && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold uppercase tracking-wide">
                  Unsaved
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Manage your restaurant identity, contact info, currency, and social links.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold hover:bg-slate-50 disabled:opacity-45 transition-colors"
            onClick={handleReset}
            disabled={!hasChanges || saving}
          >
            <RotateCcw size={13} /> Reset
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-sm disabled:opacity-45 transition-all"
            onClick={handleSave}
            disabled={!hasChanges || saving}
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Card 1: Profile & Core Details */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Camera size={16} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 m-0">Restaurant Profile & Branding</h2>
            <p className="text-xs text-slate-500 m-0">Appears on digital menus, printed invoices, and QR pages.</p>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-6">
          {/* Avatar Banner */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-orange-50/80 to-amber-50/50 border border-orange-100">
            <div className="relative w-20 h-20 rounded-2xl bg-white border-2 border-white shadow-md overflow-hidden flex items-center justify-center shrink-0">
              {form.profileImageUrl ? (
                <img src={form.profileImageUrl} alt="restaurant profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl font-extrabold text-orange-500">
                  {form.name ? form.name.slice(0, 2).toUpperCase() : 'RS'}
                </span>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading.avatar}
                title="Upload logo"
                className="absolute bottom-1 right-1 w-7 h-7 rounded-lg bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center shadow transition-colors"
              >
                {uploading.avatar ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
              </button>
            </div>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              hidden
              onChange={handleFileInput}
            />

            <div className="text-center sm:text-left">
              <div className="text-sm font-extrabold text-slate-900">
                {form.name || 'Restaurant Logo'}
              </div>
              <p className="text-xs text-slate-500 m-0 mt-0.5">
                Recommended square PNG or JPG logo. Max 2MB.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading.avatar}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-orange-200 text-orange-600 text-xs font-bold hover:bg-orange-50 transition-colors"
              >
                <Camera size={13} />
                {uploading.avatar ? 'Uploading...' : 'Change Logo'}
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Restaurant Name <span className="text-rose-500">*</span>
              </label>
              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your restaurant's legal name"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className={`${inputCls} pl-9`}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+977 98XXXXXXXX"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className={`${inputCls} pl-9`}
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="info@yourrestaurant.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Subdomain <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <Globe size={15} className="absolute left-3 text-slate-400 pointer-events-none" />
                <input
                  className={`${inputCls} pl-9 pr-24`}
                  value={form.subdomain}
                  onChange={(e) => setForm({ ...form, subdomain: e.target.value })}
                  placeholder="your-restaurant"
                />
                <span className="absolute right-2.5 text-[11px] font-bold text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">
                  .restro.link
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Country <span className="text-rose-500">*</span>
              </label>
              <select
                className={inputCls}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              >
                <option value="Nepal">Nepal</option>
                <option value="India">India</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Currency <span className="text-rose-500">*</span>
                </label>
                <input
                  className={inputCls}
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  placeholder="NPR"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Price Symbol <span className="text-rose-500">*</span>
                </label>
                <input
                  className={inputCls}
                  value={form.priceField}
                  onChange={(e) => setForm({ ...form, priceField: e.target.value })}
                  placeholder="NPR / Rs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Opening Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  className={`${inputCls} pl-9`}
                  value={form.openingDate}
                  onChange={(e) => setForm({ ...form, openingDate: e.target.value })}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Physical Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  className={`${inputCls} pl-9`}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, City, District"
                />
              </div>
            </div>
          </div>

          {/* Restaurant Type Chips */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Restaurant Type <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {typeOptions.map((item) => {
                const active = form.types.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleType(item)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      active
                        ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300 hover:text-slate-900'
                    }`}
                  >
                    {active && <Check size={12} strokeWidth={3} />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
            {form.types.length === 0 && (
              <p className="text-xs text-amber-600 font-semibold mt-2 m-0">
                Select at least one restaurant type.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Card 2: Social Media Links */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Share2 size={16} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 m-0">Social Media & Reviews</h2>
            <p className="text-xs text-slate-500 m-0">Displayed on your public QR menu & website footer.</p>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Facebook</label>
            <input
              className={inputCls}
              value={form.social.facebook}
              onChange={(e) =>
                setForm({ ...form, social: { ...form.social, facebook: e.target.value } })
              }
              placeholder="https://facebook.com/yourrestaurant"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Instagram</label>
            <input
              className={inputCls}
              value={form.social.instagram}
              onChange={(e) =>
                setForm({ ...form, social: { ...form.social, instagram: e.target.value } })
              }
              placeholder="https://instagram.com/yourrestaurant"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">TikTok</label>
            <input
              className={inputCls}
              value={form.social.tiktok}
              onChange={(e) =>
                setForm({ ...form, social: { ...form.social, tiktok: e.target.value } })
              }
              placeholder="https://tiktok.com/@yourrestaurant"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Google Reviews</label>
            <input
              className={inputCls}
              value={form.social.googleReview}
              onChange={(e) =>
                setForm({ ...form, social: { ...form.social, googleReview: e.target.value } })
              }
              placeholder="https://g.page/yourrestaurant"
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-2.5 pt-1">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-45 transition-colors"
          onClick={handleReset}
          disabled={!hasChanges || saving}
        >
          <RotateCcw size={14} /> Reset
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-5 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 disabled:opacity-45 transition-all"
          onClick={handleSave}
          disabled={!hasChanges || saving}
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  );
};

export default RestaurantDetails;
