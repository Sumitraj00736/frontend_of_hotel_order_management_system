import React from 'react';
import UserSelfProfile from '../../profile/UserSelfProfile.jsx';

const WaiterProfile = ({ profile, onLogout, onSave, saving }) => (
  <div className="w-full min-w-0">
    <UserSelfProfile profile={profile} onLogout={onLogout} onSave={onSave} saving={saving} />
  </div>
);

export default WaiterProfile;
