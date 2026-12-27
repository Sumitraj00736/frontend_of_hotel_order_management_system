import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import AiChatWorkspace from './AiChatWorkspace.jsx';

export default function AiFullscreen({ onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="AI Advisor"
      className="fixed inset-0 z-[1500] h-[100dvh] w-full bg-white overflow-hidden">
      <AiChatWorkspace fullScreen onCloseDrawer={onClose} />
    </div>,
    document.body
  );
}
