import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';

const endpoints = {
  dishes: '/api/menus', categories: '/api/categories', addons: '/api/addons',
  submenus: '/api/submenus', combos: '/api/combos'
};
const limit = 10;

export const useMenuCatalog = (kind) => {
  const [selection, setSelection] = useState({ kind: null, page: 1, query: {} });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const page = selection.kind === kind ? selection.page : 1;
  const query = selection.kind === kind ? selection.query : {};
  const queryKey = JSON.stringify(query);

  const setQuery = useCallback((next) => {
    setSelection((previous) => previous.kind === kind && JSON.stringify(previous.query) === JSON.stringify(next)
      ? previous : { kind, page: 1, query: next });
  }, [kind]);
  const setPage = useCallback((next) => {
    setSelection((previous) => ({ kind, query: previous.kind === kind ? previous.query : {}, page: next }));
  }, [kind]);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  const patchItem = useCallback((id, patch) => {
    setResult((previous) => {
      if (!previous || previous.kind !== kind || !Array.isArray(previous.items)) return previous;
      return {
        ...previous,
        items: previous.items.map((item) => (item._id === id ? { ...item, ...patch } : item))
      };
    });
  }, [kind]);

  useEffect(() => {
    if (!endpoints[kind]) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get(endpoints[kind], {
          params: { ...JSON.parse(queryKey), paginate: 1, page, limit },
          signal: controller.signal
        });
        if (!controller.signal.aborted) setResult({ kind, ...data });
      } catch (err) {
        if (!controller.signal.aborted) setError('Could not load this menu page.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [kind, page, queryKey, revision]);

  useEffect(() => {
    const safeTotalPages = Math.max(1, result?.pagination?.totalPages || 1);
    if (result?.kind === kind && result.pagination && page > safeTotalPages && !loading) {
      setPage(safeTotalPages);
    }
  }, [result, kind, page, loading, setPage]);

  return {
    items: result?.kind === kind ? result.items || [] : [],
    pagination: result?.kind === kind ? result.pagination : null,
    types: result?.kind === kind ? result.types || [] : [],
    dishTotal: result?.kind === kind ? result.dishTotal : undefined,
    loading, error, page, setPage, setQuery, refresh, patchItem
  };
};
