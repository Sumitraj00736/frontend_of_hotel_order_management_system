import React from 'react';
import CreateSpaceModal from './CreateSpaceModal.jsx';

export default function EditSpaceModal({ open, onClose, space, onSaved }) {
  if (!open || !space) return null;
  return (
    <CreateSpaceModal
      open={open}
      onClose={onClose}
      space={space}
      onSaved={onSaved}
    />
  );
}
