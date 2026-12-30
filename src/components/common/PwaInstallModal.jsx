import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

const DISMISS_KEY = 'pwa_install_prompt_dismissed';

const isRunningStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
};

const isIosDevice = () => {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
};

export default function PwaInstallModal() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (isRunningStandalone()) return undefined;
    if (sessionStorage.getItem(DISMISS_KEY) === '1') return undefined;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Show on app load even if browser doesn't fire beforeinstallprompt immediately (e.g. iOS Safari)
    const timer = window.setTimeout(() => {
      if (!isRunningStandalone() && sessionStorage.getItem(DISMISS_KEY) !== '1') {
        setVisible(true);
      }
    }, 1200);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      setInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setVisible(false);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error('PWA install prompt failed:', err);
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowManualHint(true);
  };

  if (!visible) return null;

  const ios = isIosDevice();

  return (
    <div
      className="fixed inset-0 z-[2050] flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-orange-600 text-white flex items-center justify-center shrink-0">
              <Smartphone size={16} />
            </div>
            <div>
              <h3 id="pwa-install-title" className="m-0 text-sm font-bold text-slate-900">
                Download RestroBos App
              </h3>
              <p className="m-0 text-[11px] text-slate-500">Install on your device for faster access</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close"
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <p className="m-0 text-xs text-slate-600 leading-relaxed">
            Install <strong>RestroBos</strong> as an app on your phone or computer for full-screen POS, faster startup, and instant order notifications.
          </p>

          {(ios || showManualHint) && (
            <div className="px-3 py-2.5 rounded border border-orange-200 bg-orange-50 text-xs text-slate-700 space-y-1">
              {ios ? (
                <div className="flex items-start gap-2">
                  <Share size={14} className="text-orange-600 shrink-0 mt-0.5" />
                  <span>
                    In Safari, tap the <strong>Share</strong> icon and select <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              ) : (
                <span>
                  Open your browser menu (or click the <strong>Install</strong> icon in the address bar) and choose <strong>Install RestroBos</strong>.
                </span>
              )}
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            disabled={installing}
            className="px-3.5 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors"
          >
            Later
          </button>
          {!ios && (
            <button
              type="button"
              onClick={handleInstall}
              disabled={installing}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold disabled:opacity-50 transition-colors"
            >
              <Download size={14} />
              {installing ? 'Installing...' : 'Download App'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
