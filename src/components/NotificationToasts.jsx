import React, { useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

// Display existing notification events using the shared Toastify container.
const NotificationToasts = ({ notifications = [] }) => {
  const shown = useRef(new Set());

  useEffect(() => {
    const items = notifications.filter((note) => note.toast);
    const current = new Set(items.map((note) => note._id || note.id));
    for (const id of shown.current) {
      if (!current.has(id)) shown.current.delete(id);
    }
    for (const note of items) {
      const id = note._id || note.id;
      if (!id || shown.current.has(id)) continue;
      shown.current.add(id);
      const type = ['success', 'error', 'warning', 'info'].includes(note.type) ? note.type : 'info';
      const message = note.message || note.body;
      toast(
        <div>
          <strong className="block">{note.title || 'Notice'}</strong>
          {message && <span className="text-sm opacity-90">{message}</span>}
        </div>,
        {
          toastId: `app-${id}`,
          type,
          ...(note.duration ? { autoClose: note.duration } : {}),
          onClick: note.onClick
        }
      );
    }
  }, [notifications]);

  return null;
};

export default NotificationToasts;
