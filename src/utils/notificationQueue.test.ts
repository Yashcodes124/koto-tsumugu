import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearNotifications,
  createNotification,
  DEFAULT_NOTIFICATION_DURATION_MS,
  dismissNotification,
  enqueueNotification,
  MAX_VISIBLE_TOASTS,
  resolveNotificationDuration,
} from './notificationQueue';

test('resolveNotificationDuration returns tone defaults and honors explicit 0 (sticky)', () => {
  assert.equal(resolveNotificationDuration('success'), DEFAULT_NOTIFICATION_DURATION_MS.success);
  assert.equal(resolveNotificationDuration('error'), DEFAULT_NOTIFICATION_DURATION_MS.error);
  assert.equal(resolveNotificationDuration('warning', 0), 0);
  assert.equal(resolveNotificationDuration('info', 2500.4), 2500);
  assert.equal(resolveNotificationDuration('info', -100), DEFAULT_NOTIFICATION_DURATION_MS.info);
  assert.equal(resolveNotificationDuration('info', Number.NaN), DEFAULT_NOTIFICATION_DURATION_MS.info);
});

test('createNotification trims title/message and keeps explicit id', () => {
  const item = createNotification(
    { id: ' sync-ok ', tone: 'success', title: '  Saved  ', message: '   ' },
    1000,
    'gen-1'
  );
  assert.equal(item.id, 'sync-ok');
  assert.equal(item.title, 'Saved');
  assert.equal(item.message, undefined);
  assert.equal(item.createdAt, 1000);
  assert.equal(item.durationMs, DEFAULT_NOTIFICATION_DURATION_MS.success);
});

test('enqueueNotification deduplicates by explicit id and identical content', () => {
  const first = createNotification(
    { id: 'sync', tone: 'error', title: 'Sync failed', message: 'Offline' },
    100,
    'g1'
  );
  const replacedById = createNotification(
    { id: 'sync', tone: 'success', title: 'Synced', message: 'All saved' },
    200,
    'g2'
  );
  let q = enqueueNotification([], first);
  q = enqueueNotification(q, replacedById);
  assert.equal(q.length, 1);
  assert.equal(q[0].title, 'Synced');
  assert.equal(q[0].createdAt, 200);

  const dupContent = createNotification(
    { tone: 'success', title: 'Synced', message: 'All saved' },
    300,
    'g3'
  );
  q = enqueueNotification(q, dupContent);
  assert.equal(q.length, 1);
  assert.equal(q[0].id, 'g3');
  assert.equal(q[0].createdAt, 300);
});

test('enqueueNotification caps visible stack and prefers evicting non-sticky toasts', () => {
  let q = [
    createNotification({ id: 'sticky', tone: 'error', title: 'Sticky', durationMs: 0 }, 1, 's'),
    createNotification({ id: 't1', tone: 'info', title: 'One' }, 2, '1'),
    createNotification({ id: 't2', tone: 'info', title: 'Two' }, 3, '2'),
    createNotification({ id: 't3', tone: 'info', title: 'Three' }, 4, '3'),
  ];
  assert.equal(q.length, MAX_VISIBLE_TOASTS);

  const t4 = createNotification({ id: 't4', tone: 'success', title: 'Four' }, 5, '4');
  q = enqueueNotification(q, t4, MAX_VISIBLE_TOASTS);

  assert.equal(q.length, MAX_VISIBLE_TOASTS);
  assert.deepEqual(
    q.map((item) => item.id),
    ['sticky', 't2', 't3', 't4']
  );
});

test('dismissNotification and clearNotifications remove items cleanly', () => {
  const a = createNotification({ id: 'a', tone: 'info', title: 'A' }, 1, 'a');
  const b = createNotification({ id: 'b', tone: 'warning', title: 'B' }, 2, 'b');
  const afterDismiss = dismissNotification([a, b], 'a');
  assert.deepEqual(afterDismiss.map((i) => i.id), ['b']);
  assert.deepEqual(clearNotifications(), []);
});
