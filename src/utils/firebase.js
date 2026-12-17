import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, isSupported, onMessage } from 'firebase/messaging';
import { getAuth } from 'firebase/auth';
import api from '../api/client.js';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

const hasValidConfig = (cfg) =>
  Boolean(cfg?.apiKey && cfg?.projectId && cfg?.messagingSenderId && cfg?.appId);

export const initFirebase = () => {
  if (getApps().length) return getApps()[0];
  return initializeApp(firebaseConfig);
};

export const auth = getAuth(initFirebase());

export const getMessagingInstance = async () => {
  const supported = await isSupported();
  if (!supported) return null;

  if (hasValidConfig(firebaseConfig)) {
    return getMessaging(initFirebase());
  }

  // Fallback for production builds where VITE_FIREBASE_* wasn't injected at build time
  try {
    const existing = getApps().find((a) => a.name === 'fcm-messaging');
    if (existing) return getMessaging(existing);

    const res = await api.get('/api/push/config');
    const remoteConfig = {
      apiKey: res.data?.apiKey || '',
      authDomain: res.data?.authDomain || '',
      projectId: res.data?.projectId || '',
      storageBucket: res.data?.storageBucket || '',
      messagingSenderId: res.data?.messagingSenderId || '',
      appId: res.data?.appId || ''
    };
    if (!hasValidConfig(remoteConfig)) return null;

    const app = initializeApp(remoteConfig, 'fcm-messaging');
    return getMessaging(app);
  } catch (err) {
    console.warn('Failed to initialize Firebase Messaging from /api/push/config:', err);
    return null;
  }
};

export const isMessagingSupported = () => isSupported();
export { onMessage };
