import api from '../../api/client.js';

const withBranch = (branchId) => (branchId ? { headers: { 'x-branch-id': branchId } } : {});

export const fetchGuestMenu = (branchId) => api.get('/api/guest/menu', withBranch(branchId));

export const fetchGuestStatus = (tableId, branchId) =>
  api.get(`/api/guest/tables/${tableId}/status`, withBranch(branchId));

export const createGuestOrder = (payload, branchId) =>
  api.post('/api/guest/orders', payload, withBranch(branchId));

export const requestWaiter = (tableId, branchId) =>
  api.post(`/api/guest/tables/${tableId}/request-waiter`, {}, withBranch(branchId));
