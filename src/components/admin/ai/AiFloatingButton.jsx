import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessagesSquare } from 'lucide-react';
import aiApi from './aiApi.js';
import AiChatWorkspace from './AiChatWorkspace.jsx';

/**
 * Floating AI Chat button shown ONLY to Admin and Super Admin when Central Control
 * has enabled AI Assistant for the organization.
 */
export default function AiFloatingButton({ isAllowedRole = false, hidden = false }) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const aiEnabled = Boolean(aiStatus?.enabled);

  useEffect(() => {
    if (!isAllowedRole) return;
    let active = true;
    aiApi
      .getStatus()
      .then((res) => {
        if (active) setAiStatus(res.data || null);
      })
      .catch(() => {
        if (active) setAiStatus(null);
      });
    return () => {
      active = false;
    };
  }, [isAllowedRole]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (fullScreen) setFullScreen(false);
      else setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, fullScreen]);

  const handleOpen = () => {
    setHasOpened(true);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setFullScreen(false);
  };

  if (!isAllowedRole || !aiEnabled || hidden) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open AI Advisor"
        className="fixed bottom-5 right-5 z-[1100] group inline-flex items-center gap-2 px-4 h-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/30 hover:shadow-xl transition-all cursor-pointer border-0"
      >
        <MessagesSquare size={18} className="group-hover:scale-110 transition-transform" />
        <span className="text-xs font-extrabold tracking-wide hidden sm:inline">AI Advisor</span>
      </button>

      {hasOpened && createPortal(
        <div
          aria-hidden={!open}
          className={
            !open
              ? 'hidden'
              : fullScreen
                ? 'fixed inset-0 z-[1500] h-[100dvh] w-full bg-white overflow-hidden'
                : 'fixed inset-0 z-[1200] bg-slate-900/35 backdrop-blur-[2px] flex items-end sm:items-center justify-end sm:p-5'
          }
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="AI Advisor"
            className={fullScreen
              ? 'h-full w-full'
              : 'w-full sm:w-[92vw] sm:max-w-[980px] h-[90vh] sm:h-[82vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden border border-orange-200/80'}
            onClick={(event) => event.stopPropagation()}
          >
            <AiChatWorkspace
              compact={!fullScreen}
              fullScreen={fullScreen}
              initialStatus={aiStatus}
              onExpandFull={fullScreen ? null : () => setFullScreen(true)}
              onExitFull={fullScreen ? () => setFullScreen(false) : null}
              onCloseDrawer={close}
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
