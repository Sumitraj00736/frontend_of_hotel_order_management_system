import { io } from 'socket.io-client';
import { getBranchId, getToken } from './session.js';

export const createSocket = () => {
  const token = getToken();
  const socket = io(import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || 'https://hotel-order-management-system.onrender.com', {
    auth: token ? { token } : undefined,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000
  });
  socket.on('connect', () => {
    const branchId = getBranchId();
    socket.emit('join-role', { branchId });
  });
  return socket;
};

export const createGuestSocket = (tableId) => {
  return io(import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || 'https://hotel-order-management-system.onrender.com', {
    auth: { guestTableId: tableId },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000
  });
};
