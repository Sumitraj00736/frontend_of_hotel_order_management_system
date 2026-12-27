import { useCallback, useRef, useState } from 'react';
import api from '../api/client.js';
import { isOrderNewerOrEqual } from '../utils/orders/orderSync.js';

const PAGE_SIZE = 100;

export const usePaginatedOrders = (setOrders, scope) => {
  const pages = useRef({ active: 0, all: 0, activeMore: false, allMore: false });
  const generation = useRef(0);
  const busy = useRef(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [pageError, setPageError] = useState('');

  const fetchPage = useCallback(async (category, page) => {
    const { data } = await api.get('/api/orders', {
      params: { paginate: 1, compact: 1, limit: PAGE_SIZE, page, category, ...(scope ? { scope } : {}) }
    });
    return { orders: data.data || [], more: page < (data.pagination?.totalPages || 0) };
  }, [scope]);

  const mergeOrders = useCallback((incoming, replace = false) => {
    setOrders((previous) => {
      const byId = new Map((replace ? [] : previous).map((order) => [order._id, order]));
      for (const order of incoming) {
        const existing = byId.get(order._id);
        if (!existing || isOrderNewerOrEqual(order, existing)) byId.set(order._id, order);
      }
      return [...byId.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
  }, [setOrders]);

  const loadFirstOrders = useCallback(async () => {
    const request = ++generation.current;
    busy.current = false;
    setLoadingMore(false);
    setPageError('');
    let active, all;
    try {
      [active, all] = await Promise.all([fetchPage('active', 1), fetchPage('all', 1)]);
    } catch (error) {
      if (request === generation.current) setPageError(error.response?.data?.message || 'Could not load orders. Refresh to try again.');
      throw error;
    }
    if (request !== generation.current) return;
    pages.current = { active: 1, all: 1, activeMore: active.more, allMore: all.more };
    setHasMore(active.more || all.more);
    mergeOrders([...all.orders, ...active.orders], true);
  }, [fetchPage, mergeOrders]);

  const loadMoreOrders = useCallback(async () => {
    if (busy.current) return;
    const category = pages.current.activeMore ? 'active' : 'all';
    if (!pages.current[`${category}More`]) return;
    const request = generation.current;
    busy.current = true;
    setLoadingMore(true);
    setPageError('');
    try {
      const page = pages.current[category] + 1;
      const result = await fetchPage(category, page);
      if (request !== generation.current) return;
      pages.current[category] = page;
      pages.current[`${category}More`] = result.more;
      setHasMore(pages.current.activeMore || pages.current.allMore);
      mergeOrders(result.orders);
    } catch (error) {
      if (request === generation.current) setPageError(error.response?.data?.message || 'Could not load more orders.');
    } finally {
      if (request === generation.current) {
        busy.current = false;
        setLoadingMore(false);
      }
    }
  }, [fetchPage, mergeOrders]);

  return { loadFirstOrders, loadMoreOrders, hasMore, loadingMore, pageError };
};
