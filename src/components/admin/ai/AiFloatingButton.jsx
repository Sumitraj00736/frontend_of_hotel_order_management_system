import React, { useEffect, useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import aiApi from './aiApi.js';
import AiChatWorkspace from './AiChatWorkspace.jsx';

/**
 * Floating AI Chat button shown ONLY to Admin and Super Admin when Central Control
 * has enabled AI Assistant for the organization.
 */
export default function AiFloatingButton({ isAllowedRole = false, onOpenFullView = null, hidden = false }) {
  const [open, setOpen] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);

  useEffect(() => {
    if (!isAllowedRole) return;
    let active = true;
    aiApi
      .getStatus()
      .then((res) => {
        if (active) setAiEnabled(Boolean(res.data?.enabled));
      })
      .catch(() => {
        if (active) setAiEnabled(false);
      });
    return () => {
      active = false;
    };
  }, [isAllowedRole]);

  if (!isAllowedRole || !aiEnabled || hidden) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open AI Advisor"
        className="fixed bottom-5 right-5 z-[1100] group inline-flex items-center gap-2 px-4 h-12 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/30 hover:shadow-xl transition-all cursor-pointer border-0"
      >
        <MessagesSquare size={18} className="group-hover:scale-110 transition-transform" />
        <span className="text-xs font-extrabold tracking-wide hidden sm:inline">AI Advisor</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[1200] bg-slate-900/35 backdrop-blur-[2px] flex items-end sm:items-center justify-end sm:p-5"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full sm:w-[92vw] sm:max-w-[980px] h-[90vh] sm:h-[82vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden border border-orange-200/80"
            onClick={(e) => e.stopPropagation()}
          >
            <AiChatWorkspace
              compact
              onCloseDrawer={() => setOpen(false)}
              onExpandFull={
                onOpenFullView
                  ? () => {
                      setOpen(false);
                      onOpenFullView();
                    }
                  : null
              }
            />
          </div>
        </div>
      )}
    </>
  );
}
