import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { io as client } from 'socket.io-client';
import { mergeLiveOrders, subscribeToOrderEvents } from '../src/utils/orders/liveOrders.js';

const requireBackend = createRequire(new URL('../../backend/package.json', import.meta.url));
const { Server } = requireBackend('socket.io');

test('replays a new order and its update over a stale list', () => {
  const order = { _id: 'one', status: 'pending', updatedAt: '2026-01-01T00:00:00Z' };
  const updated = { ...order, status: 'ready', updatedAt: '2026-01-01T00:01:00Z' };
  const view = { page: 1, limit: 12, category: 'active' };
  assert.deepEqual(mergeLiveOrders([], [
    { kind: 'new', order },
    { kind: 'update', order: updated }
  ], view), [updated]);
  assert.deepEqual(mergeLiveOrders([updated], [
    { kind: 'update', order: { ...updated, status: 'paid', updatedAt: '2026-01-01T00:02:00Z' } }
  ], view), []);
});

test('admin subscription receives simulated Socket.IO order events', { timeout: 5000 }, async () => {
  const http = createServer();
  const server = new Server(http);
  await new Promise((resolve) => http.listen(0, '127.0.0.1', resolve));
  const socket = client(`http://127.0.0.1:${http.address().port}`, { forceNew: true, autoConnect: false });
  try {
    const received = [];
    const unsubscribe = subscribeToOrderEvents(socket, {
      onNew: (order) => received.push(['new', order._id]),
      onUpdate: (order) => received.push(['update', order._id])
    });
    server.on('connection', (peer) => {
      peer.emit('orders:new', { _id: 'test-order' });
      peer.emit('orders:update', { _id: 'test-order' });
    });
    await new Promise((resolve, reject) => {
      socket.on('orders:update', resolve);
      socket.on('connect_error', reject);
      socket.connect();
    });
    assert.deepEqual(received, [['new', 'test-order'], ['update', 'test-order']]);
    unsubscribe();
  } finally {
    socket.disconnect();
    await new Promise((resolve) => server.close(resolve));
  }
});
