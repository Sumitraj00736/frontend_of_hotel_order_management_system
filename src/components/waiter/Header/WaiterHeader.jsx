import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import AdminProfileMenu from '../../admin/header/AdminProfileMenu.jsx';
import { getBranches, getBranchId, setBranchId } from '../../../api/session.js';

const WaiterHeader = ({ user, onLogout }) => {
  const branches = getBranches() || [];
  const activeBranchId = getBranchId();
  const [branchOpen, setBranchOpen] = useState(false);
  const activeBranch =
    branches.find((branch) => (branch.branchId || branch._id) === activeBranchId) || branches[0];
  const displayName =
    activeBranch?.branchName || activeBranch?.name || activeBranch?.code || user?.orgName || 'Restaurant';
  const displayUser = user?.name || user?.fullName || 'Waiter';

  return (
    <header className="mobile-admin-topbar">
      <div className="mobile-admin-header-row">
        <div className="mobile-branch-branding">
          <button
            type="button"
            className="mobile-branch-trigger"
            aria-expanded={branchOpen}
            aria-haspopup="listbox"
            onClick={() => setBranchOpen((prev) => !prev)}
          >
            <div className="mobile-branch-logo">{displayName.charAt(0).toUpperCase()}</div>
            <div className="mobile-branch-info">
              <span className="mobile-branch-name">
                {displayName}
                <ChevronDown size={12} className={`mobile-branch-chevron ${branchOpen ? 'open' : ''}`} />
              </span>
              <span className="mobile-branch-meta-row">
                <span className="mobile-branch-badge">Waiter</span>
                <span className="mobile-branch-live">
                  <span className="mobile-live-dot" />
                  Live
                </span>
              </span>
            </div>
          </button>
          {branchOpen && (
            <div className="mobile-branch-dropdown" role="listbox" aria-label="Choose branch">
              {branches.map((branch) => {
                const branchId = branch.branchId || branch._id;
                return (
                  <button
                    key={branchId}
                    type="button"
                    role="option"
                    aria-selected={activeBranchId === branchId}
                    className={`mobile-branch-option ${activeBranchId === branchId ? 'active' : ''}`}
                    onClick={() => {
                      setBranchId(branchId);
                      setBranchOpen(false);
                      window.location.reload();
                    }}
                  >
                    {branch.branchName || branch.name || branch.code || 'Branch'}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="mobile-admin-branding">
          <span className="mobile-admin-brand-text">merorestro</span>
          <span className="mobile-admin-brand-mark">V</span>
          <AdminProfileMenu user={{ ...user, name: displayUser }} organizationName={displayName} showSettingsMenu={false} onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
};

export default WaiterHeader;
