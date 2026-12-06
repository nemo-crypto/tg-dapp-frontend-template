import test from 'node:test';
import assert from 'node:assert/strict';
import { readActivity, recordActivity } from '../src/lib/activity.ts';

test('local demos filter malformed records and keep functioning when storage writes are blocked', t => {
  let saved = JSON.stringify([null, { id: 'bad', title: 'Corrupt', points: '10' }]);
  let writable = false;
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => saved,
    setItem(_key, value) {
      if (!writable) throw new Error('Storage blocked');
      saved = value;
    },
  } });

  assert.deepEqual(readActivity(), []);
  recordActivity('task-1', 'Task 1', 10);
  recordActivity('task-1', 'Task 1', 10);
  assert.deepEqual(readActivity().map(record => record.id), ['task-1']);

  writable = true;
  recordActivity('task-2', 'Task 2', 20);
  assert.deepEqual(JSON.parse(saved).map(record => record.id), ['task-2', 'task-1']);
});
