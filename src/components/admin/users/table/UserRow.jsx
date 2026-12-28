import React, { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, Pencil, Trash2, CheckCircle2, Clock3, XCircle, ShieldCheck } from 'lucide-react';
import UserAvatar from '../reusable/UserAvatar.jsx';
import UserStatusBadge from '../reusable/UserStatusBadge.jsx';
import RoleBadge from '../reusable/RoleBadge.jsx';

const UserRow = ({
  index,
  user,
  roles,
  onEdit,
  onSetStatus,
  onDelete,
  onToggleVoidPermission,
  canEdit,
  canManageVoid
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [togglingVoid, setTogglingVoid] = useState(false);
  const menuRef = useRef(null);

  const isPrivilegedRole =
    Boolean(user.isOwner) ||
    ['superadmin', 'admin'].includes(String(user.role || '').toLowerCase());
  const canVoid =
    isPrivilegedRole ||
    Boolean(user.canVoidItem) ||
    (user.permissions || []).includes('*') ||
    (user.permissions || []).includes('orders:void_item');

  const handleToggleVoid = async () => {
    if (!canManageVoid || isPrivilegedRole || togglingVoid || !onToggleVoidPermission) return;
    setTogglingVoid(true);
    try {
      await onToggleVoidPermission(user._id, !canVoid);
    } finally {
      setTogglingVoid(false);
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    if (showMenu) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showMenu]);

  return (
    <div className="grid grid-cols-[40px_1fr_115px_100px_125px_115px_135px_44px] items-center gap-3 px-5 py-3.5 border-b border-slate-50 hover:bg-orange-50/30 transition-colors group">

      {/* S.N. */}
      <span className="text-xs font-bold text-slate-400 text-center">{index}</span>

      {/* User info */}
      <div className="flex items-center gap-3 min-w-0">
        <UserAvatar name={user.name} image={user.image} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
          <p className="text-xs font-semibold text-slate-400 truncate">{user.email}</p>
        </div>
      </div>

      {/* Role */}
      <div><RoleBadge role={user.role} /></div>

      {/* Position */}
      <span className="text-xs font-semibold text-slate-600">
        {user.isOwner ? 'Owner' : user.role === 'admin' ? 'Admin' : 'Staff Member'}
      </span>

      {/* Phone */}
      <span className="text-xs font-semibold text-slate-600">{user.phone || '—'}</span>

      {/* Void Permission Toggle */}
      <div>
        {isPrivilegedRole ? (
          <span
            title="Superadmin and Admin always have Void Item permission"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700"
          >
            <ShieldCheck size={11} /> Always
          </span>
        ) : canManageVoid ? (
          <button
            type="button"
            role="switch"
            aria-checked={canVoid}
            disabled={togglingVoid}
            onClick={handleToggleVoid}
            title={canVoid ? 'Void permission enabled — click to revoke' : 'Void permission disabled — click to grant'}
            className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
              canVoid ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                canVoid ? 'translate-x-5.5' : 'translate-x-1'
              }`}
            />
          </button>
        ) : (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold border ${
              canVoid
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            {canVoid ? 'Allowed' : 'No'}
          </span>
        )}
      </div>

      {/* Status */}
      <div><UserStatusBadge status={user.status || 'active'} /></div>

      {/* Actions */}
      <div className="relative flex justify-center" ref={menuRef}>
        <button
          onClick={() => setShowMenu((v) => !v)}
          className={`p-1.5 rounded-lg transition-all
            ${showMenu
              ? 'bg-orange-100 text-orange-600'
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 opacity-0 group-hover:opacity-100'
            }`}
        >
          <MoreHorizontal size={18} />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-100 rounded-2xl shadow-lg shadow-slate-200/60 z-40 py-1.5 origin-top-right animate-[scale-in_0.1s_ease]">
            <p className="px-3 pt-1 pb-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Management</p>

            <button
              onClick={() => { onEdit(user); setShowMenu(false); }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Pencil size={15} className="text-slate-400" /> Edit Profile
            </button>

            {canEdit && !user.isOwner && (
              <button
                onClick={() => { onDelete(user); setShowMenu(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <Trash2 size={15} className="text-rose-400" /> Remove Staff
              </button>
            )}

            <div className="my-1 border-t border-slate-100" />
            <p className="px-3 pt-1 pb-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">Quick Status</p>

            {!user.isOwner && (
              <>
                <button onClick={() => { onSetStatus(user._id, 'active'); setShowMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-emerald-50 transition-colors">
                  <CheckCircle2 size={15} className="text-emerald-500" /> Mark Active
                </button>
                <button onClick={() => { onSetStatus(user._id, 'pending'); setShowMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-amber-50 transition-colors">
                  <Clock3 size={15} className="text-amber-500" /> Mark Pending
                </button>
                <button onClick={() => { onSetStatus(user._id, 'inactive'); setShowMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-rose-50 transition-colors">
                  <XCircle size={15} className="text-rose-500" /> Mark Inactive
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserRow;
