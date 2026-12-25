import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  Eye,
  IdCard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
  Wallet
} from 'lucide-react';
import { uploadToCloudinary } from '../../api/upload.js';

const formatCurrency = (amount) =>
  amount ? `NPR ${Number(amount).toLocaleString()}` : 'N/A';

const inputCls =
  'w-full h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed transition';

const UserSelfProfile = ({ profile, onSave, onLogout, saving = false }) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    profileImageUrl: '',
    citizenshipNumber: '',
    citizenshipImageUrl: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });
  const [uploading, setUploading] = useState({ avatar: false, citizenship: false });
  const editableFields = profile?.editPolicy?.editableFields || {};
  const fieldNotes = profile?.editPolicy?.notes || {};

  const isEditable = (field) => editableFields[field] !== false;

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || '',
      phone: profile.phone || '',
      profileImageUrl: profile.profileImageUrl || '',
      citizenshipNumber: profile.citizenshipNumber || '',
      citizenshipImageUrl: profile.citizenshipImageUrl || '',
      address: profile.address || '',
      emergencyContactName: profile.emergencyContactName || '',
      emergencyContactPhone: profile.emergencyContactPhone || ''
    });
  }, [profile]);

  const avatarText = useMemo(() => {
    const source = `${form.name || profile?.name || 'U'}`.trim();
    return source
      ? source
          .split(/\s+/)
          .map((part) => part[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';
  }, [form.name, profile?.name]);

  const handleUpload = async (file, target) => {
    if (!file) return;
    const field = target === 'avatar' ? 'profileImageUrl' : 'citizenshipImageUrl';
    if (!isEditable(field)) return;
    setUploading((prev) => ({ ...prev, [target]: true }));
    try {
      const url = await uploadToCloudinary(file);
      setForm((prev) => ({
        ...prev,
        [target === 'avatar' ? 'profileImageUrl' : 'citizenshipImageUrl']: url
      }));
    } finally {
      setUploading((prev) => ({ ...prev, [target]: false }));
    }
  };

  const roleLabel = profile?.branchRole || profile?.role || 'Staff';

  const employmentRows = [
    { icon: Briefcase, label: 'Role', value: roleLabel, capitalize: true },
    { icon: Building2, label: 'Branch', value: profile?.branch?.name || 'Not assigned' },
    {
      icon: CalendarDays,
      label: 'Date of Joining',
      value: profile?.dateOfJoining
        ? new Date(profile.dateOfJoining).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })
        : 'N/A'
    },
    { icon: Wallet, label: 'Salary', value: formatCurrency(profile?.salary) },
    {
      icon: Clock,
      label: 'Shift Timing',
      value: `${profile?.shiftStart || '--'} to ${profile?.shiftEnd || '--'}`
    }
  ];

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      {/* Clean Neutral Profile Header */}
      <header className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-orange-50 text-orange-600 border border-orange-200/80 font-extrabold text-xl flex items-center justify-center overflow-hidden shrink-0 ring-4 ring-orange-50/60">
            {form.profileImageUrl ? (
              <img
                src={form.profileImageUrl}
                alt={form.name || 'Profile'}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{avatarText}</span>
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight m-0 truncate">
                {profile?.name || 'Profile'}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold uppercase tracking-wide">
                {roleLabel}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500 m-0 truncate">
              {profile?.branch?.name || 'Branch not selected'}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Mail size={13} className="text-slate-400" />
                {profile?.email || 'No email'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} className="text-slate-400" />
                {profile?.branch?.address || 'Address not set'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={saving || uploading.avatar || uploading.citizenship}
          onClick={() => onSave?.(form)}
          className="h-10 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition shrink-0 cursor-pointer"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
        </button>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Editable Personal Details */}
        <section className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <UserRound size={17} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 m-0">Personal Details</h3>
              <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                Update your photo, contact info, and verification documents.
              </p>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Avatar Upload Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-200/70">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
                  {form.profileImageUrl ? (
                    <img
                      src={form.profileImageUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{avatarText}</span>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Profile Photo</div>
                  <div className="text-[11px] text-slate-500">
                    JPG, PNG, or WebP. Shown on your account.
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition">
                  {uploading.avatar ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>{uploading.avatar ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={!isEditable('profileImageUrl') || uploading.avatar}
                    onChange={(e) => handleUpload(e.target.files?.[0], 'avatar')}
                  />
                </label>
                {form.profileImageUrl && (
                  <button
                    type="button"
                    disabled={!isEditable('profileImageUrl')}
                    onClick={() => setForm((prev) => ({ ...prev, profileImageUrl: '' }))}
                    className="h-9 px-3 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Full Name</label>
                <input
                  className={inputCls}
                  disabled={!isEditable('name')}
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Phone Number</label>
                <input
                  className={inputCls}
                  disabled={!isEditable('phone')}
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="98XXXXXXXX"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Citizenship / Nagrikta Number
                </label>
                <input
                  className={inputCls}
                  disabled={!isEditable('citizenshipNumber')}
                  value={form.citizenshipNumber}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, citizenshipNumber: e.target.value }))
                  }
                  placeholder="Citizenship ID"
                />
                {fieldNotes.citizenshipNumber && (
                  <div
                    className={`flex items-center gap-1.5 text-[11px] font-medium ${
                      isEditable('citizenshipNumber') ? 'text-slate-500' : 'text-amber-700'
                    }`}
                  >
                    {!isEditable('citizenshipNumber') && <AlertCircle size={13} />}
                    <span>{fieldNotes.citizenshipNumber}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Emergency Contact Name
                </label>
                <input
                  className={inputCls}
                  disabled={!isEditable('emergencyContactName')}
                  value={form.emergencyContactName}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, emergencyContactName: e.target.value }))
                  }
                  placeholder="Contact person"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Emergency Contact Phone
                </label>
                <input
                  className={inputCls}
                  disabled={!isEditable('emergencyContactPhone')}
                  value={form.emergencyContactPhone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, emergencyContactPhone: e.target.value }))
                  }
                  placeholder="98XXXXXXXX"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">Address</label>
                <textarea
                  rows="3"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 disabled:bg-slate-100 disabled:text-slate-500 resize-none transition"
                  disabled={!isEditable('address')}
                  value={form.address}
                  onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="Street, city, ward"
                />
              </div>
            </div>

            {/* Citizenship Document Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-200/70">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                  <IdCard size={18} />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Citizenship Document</div>
                  <div className="text-[11px] text-slate-500">
                    Upload front photo of citizenship / Nagrikta for verification.
                  </div>
                  {fieldNotes.citizenshipImageUrl && (
                    <div
                      className={`mt-1 flex items-center gap-1 text-[11px] font-medium ${
                        isEditable('citizenshipImageUrl') ? 'text-slate-500' : 'text-amber-700'
                      }`}
                    >
                      {!isEditable('citizenshipImageUrl') && <AlertCircle size={12} />}
                      <span>{fieldNotes.citizenshipImageUrl}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer transition">
                  {uploading.citizenship ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>{uploading.citizenship ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={!isEditable('citizenshipImageUrl') || uploading.citizenship}
                    onChange={(e) => handleUpload(e.target.files?.[0], 'citizenship')}
                  />
                </label>
                {form.citizenshipImageUrl && (
                  <a
                    href={form.citizenshipImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition"
                  >
                    <Eye size={13} />
                    View
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Employment Summary Sidebar */}
        <aside className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <ShieldCheck size={17} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 m-0">Employment Details</h3>
              <p className="text-[11px] text-slate-500 m-0 mt-0.5">Managed by administration</p>
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5">
              {employmentRows.map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-slate-500">
                      <Icon size={14} className="text-slate-400" />
                      {row.label}
                    </span>
                    <strong
                      className={`font-bold text-slate-900 text-right ${
                        row.capitalize ? 'capitalize' : ''
                      }`}
                    >
                      {row.value}
                    </strong>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed m-0">
              Employment and access fields are controlled by admin / superadmin and cannot be
              changed from self-profile.
            </p>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full h-10 mt-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <LogOut size={14} />
                Logout
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default UserSelfProfile;
