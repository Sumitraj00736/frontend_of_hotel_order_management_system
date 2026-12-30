import { useEffect, useState } from 'react';
import api from '../api/client.js';

const planCache = new Map();

export const getPlanBadgeMeta = (sub) => {
  if (!sub) return null;
  const rawName = String(sub.planName || sub.tier || (sub.isTrial ? 'Trial' : '')).trim();
  if (!rawName) return null;

  const upper = rawName.toUpperCase();
  let tone = 'bg-slate-100 text-slate-700 border-slate-200';
  if (sub.isTrial || upper.includes('TRIAL')) {
    tone = 'bg-sky-50 text-sky-700 border-sky-200';
  } else if (upper.includes('PRO') || upper.includes('ENTERPRISE') || upper.includes('PREMIUM')) {
    tone = 'bg-amber-50 text-amber-800 border-amber-200';
  } else if (upper.includes('STARTER') || upper.includes('BASIC')) {
    tone = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }

  return {
    label: upper,
    tone,
    title: `Current Plan: ${rawName}${sub.status ? ` (${sub.status})` : ''}`
  };
};

export const usePlanBadge = (branchId, externalSubscription = null) => {
  const cacheKey = branchId || 'default';
  const [sub, setSub] = useState(() => externalSubscription || planCache.get(cacheKey) || null);

  useEffect(() => {
    if (externalSubscription) {
      planCache.set(cacheKey, externalSubscription);
      setSub(externalSubscription);
      return;
    }

    const cached = planCache.get(cacheKey);
    if (cached) {
      setSub(cached);
      return;
    }

    let cancelled = false;
    api.get('/api/subscription/my')
      .then((res) => {
        if (cancelled || !res.data) return;
        planCache.set(cacheKey, res.data);
        setSub(res.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [cacheKey, externalSubscription]);

  return getPlanBadgeMeta(sub);
};
