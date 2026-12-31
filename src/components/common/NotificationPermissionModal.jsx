import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Check, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { isPushSupported, subscribePush } from '../../utils/pushClient.js';

const shouldShowOnPath = (pathname = '') => {
  if (pathname === '/' || pathname === '/login' || pathname === '/register') return true;
  if (pathname.startsWith('/admin')) return true;
  if (pathname.startsWith('/waiter')) return true;
  if (pathname.startsWith('/kitchen')) return true;
  return false;
};

export default function NotificationPermissionModal() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const [visible, setVisible] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [permissionState, setPermissionState] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'granted'
  );
  const [error, setError] = useState('');
  const subscribedOnceRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return undefined;

    const currentPerm = Notification.permission;
    setPermissionState(currentPerm);

    if (!shouldShowOnPath(pathname) || currentPerm === 'granted') {
      setVisible(false);
      return undefined;
    }

    setVisible(true);

    // Only poll while the blocking modal is actually waiting for permission
    const interval = window.setInterval(() => {
      if (Notification.permission === 'granted') {
        window.clearInterval(interval);
        setPermissionState('granted');
        setVisible(false);
        if (isAuthenticated && !subscribedOnceRef.current) {
          subscribedOnceRef.current = true;
          isPushSupported()
            .then((ok) => (ok ? subscribePush().catch(() => {}) : null))
            .catch(() => {});
        }
      } else {
        setPermissionState(Notification.permission);
      }
    }, 1500);

    return () => window.clearInterval(interval);
  }, [pathname, isAuthenticated]);

  const handleAllow = async () => {
    setRequesting(true);
    setError('');
    try {
      if (Notification.permission === 'denied') {
        setPermissionState('denied');
        setError('Notifications are blocked by your browser. Open site settings (icon next to the URL), set Notifications to Allow, then click Check Permission Again.');
        return;
      }

      if (isAuthenticated && (await isPushSupported())) {
        await subscribePush();
      } else {
        const perm = await Notification.requestPermission();
        setPermissionState(perm);
        if (perm === 'denied') {
          setError('Notifications were blocked. Please set Notifications to Allow in your browser site settings.');
          return;
        }
      }

      if (Notification.permission === 'granted') {
        setVisible(false);
      }
    } catch (err) {
      const latestPerm = Notification.permission;
      setPermissionState(latestPerm);
      if (latestPerm === 'granted') {
        setVisible(false);
      } else {
        setError(err?.message || 'Please allow notifications to continue.');
      }
    } finally {
      setRequesting(false);
    }
  };

  if (!visible) return null;

  const isDenied = permissionState === 'denied';

  return (
    <div
      className="fixed inset-0 z-[2100] flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-perm-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-orange-600 text-white flex items-center justify-center shrink-0">
            <Bell size={16} />
          </div>
          <div>
            <h3 id="notif-perm-title" className="m-0 text-sm font-bold text-slate-900">
              Notification Permission Required
            </h3>
            <p className="m-0 text-[11px] text-slate-500">Required for live orders &amp; kitchen alerts</p>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <p className="m-0 text-xs text-slate-600 leading-relaxed">
            {isDenied
              ? 'Browser notifications are currently blocked. Please enable Notifications in your browser site settings (click the icon next to the address bar) to continue.'
              : 'You must allow browser notifications to receive real-time table orders, kitchen updates, and void alerts.'}
          </p>

          {error && (
            <div className="px-3 py-2 rounded border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800">
              {error}
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            type="button"
            onClick={handleAllow}
            disabled={requesting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold disabled:opacity-50 transition-colors"
          >
            {isDenied ? <RefreshCw size={13} /> : <Check size={14} />}
            {requesting ? 'Enabling...' : isDenied ? 'Check Permission Again' : 'Allow Notifications'}
          </button>
        </div>
      </div>
    </div>
  );
}
