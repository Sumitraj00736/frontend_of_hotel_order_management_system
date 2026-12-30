/**
 * sidebar/components/SidebarLocation.jsx
 * Restaurant name, branch switcher, and Premium badge.
 */
import React from 'react';
import { ChevronDown, Building2, Plus } from 'lucide-react';
import { usePlanBadge } from '../../../../utils/planBadge.js';

const SidebarLocation = ({
  isOpen,
  branchOpen,
  setBranchOpen,
  activeBranch,
  activeBranchId,
  restaurantName,
  branches,
  isSuperAdmin,
  onManageBranches,
  setBranchId,
  subscriptionInfo,
}) => {
  const compact = !isOpen;
  const planBadge = usePlanBadge(activeBranchId, subscriptionInfo);

  return (
    <div className="shrink-0 px-3 pb-3">
      {/* Branch / Restaurant trigger button */}
      <button
        onClick={() => isOpen && setBranchOpen((v) => !v)}
        className={`
          w-full flex items-center gap-2.5
          px-2.5 py-2 rounded-md
          bg-slate-50 border border-slate-200
          transition-colors hover:bg-slate-100/80 hover:border-slate-300
          ${compact ? 'justify-center' : ''}
        `}
      >
        {/* Icon */}
        <div className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center shrink-0">
          <Building2 size={14} className="text-slate-600" />
        </div>

        {/* Text */}
        {!compact && (
          <div className="flex-1 min-w-0 text-left">
            <div className="text-[12px] font-semibold text-slate-900 truncate leading-tight">
              {restaurantName}
            </div>
            {activeBranch?.branchName && (
              <div className="text-[10px] text-slate-500 font-medium truncate">
                {activeBranch.branchName}
              </div>
            )}
          </div>
        )}

        {/* Plan badge + chevron */}
        {!compact && (
          <div className="shrink-0 flex items-center gap-1">
            {planBadge && (
              <span
                title={planBadge.title}
                className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[9px] font-bold tracking-wide ${planBadge.tone}`}
              >
                {planBadge.label}
              </span>
            )}
            <ChevronDown
              size={12}
              className={`text-slate-400 transition-transform ${branchOpen ? 'rotate-180' : ''}`}
            />
          </div>
        )}
      </button>

      {/* Branch dropdown */}
      {branchOpen && !compact && (
        <div className="mt-1.5 bg-white border border-slate-200 rounded-md shadow-md p-1.5 flex flex-col gap-0.5 z-50 relative">
          {branches.map((b) => (
            <button
              key={b.branchId || b._id}
              onClick={() => { setBranchId(b.branchId || b._id); window.location.reload(); }}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[12px] font-medium text-left transition-colors
                ${activeBranchId === (b.branchId || b._id)
                  ? 'bg-orange-50 text-orange-700 border border-orange-200'
                  : 'text-slate-700 hover:bg-slate-50 border border-transparent'}`}
            >
              {b.branchName || b.name || b.code || 'Branch'}
            </button>
          ))}
          {isSuperAdmin && (
            <button
              className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 mt-1 rounded text-[12px] font-medium text-slate-600 border border-dashed border-slate-300 hover:border-slate-400 hover:text-slate-800 transition-colors"
              onClick={onManageBranches}
            >
              <Plus size={12} /> Manage Branches
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SidebarLocation;
