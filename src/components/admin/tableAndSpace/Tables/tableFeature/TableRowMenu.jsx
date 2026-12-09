import React, { useEffect, useRef, useState } from 'react';
import { Eye, Pencil, Trash2, MoreVertical, CheckCircle2 } from 'lucide-react';

export default function TableRowMenu({ isOccupied, onView, onEdit, onFree, onTrash }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex', justifyContent: 'flex-end' }}>
      <button
        type="button"
        className="ts-icon-btn"
        onClick={() => setOpen((v) => !v)}
        aria-label="Row actions"
        aria-expanded={open}
      >
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className="ts-row-menu">
          <button
            type="button"
            className="ts-row-menu-item"
            onClick={() => {
              setOpen(false);
              onView?.();
            }}
          >
            <Eye size={15} /> View & QR
          </button>
          <button
            type="button"
            className="ts-row-menu-item"
            onClick={() => {
              setOpen(false);
              onEdit?.();
            }}
          >
            <Pencil size={15} /> Edit Table
          </button>
          {isOccupied && onFree && (
            <button
              type="button"
              className="ts-row-menu-item success"
              onClick={() => {
                setOpen(false);
                onFree();
              }}
            >
              <CheckCircle2 size={15} /> Free Table
            </button>
          )}
          <button
            type="button"
            className="ts-row-menu-item danger"
            onClick={() => {
              setOpen(false);
              onTrash?.();
            }}
          >
            <Trash2 size={15} /> Move to trash
          </button>
        </div>
      )}
    </div>
  );
}

