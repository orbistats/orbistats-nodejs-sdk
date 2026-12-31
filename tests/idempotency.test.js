import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryIdempotencyStore, processOnce, createIdempotencyKey } from '../src/index.js';

test('same event is processed once', async () => {
  const store = new InMemoryIdempotencyStore();
  let count = 0;
  const event = { id: 'synthetic-1', value: 10 };
  const first = await processOnce({ event, store, keyOf: item => item.id, handler: async () => count++ });
  const second = await processOnce({ event, store, keyOf: item => item.id, handler: async () => count++ });
  assert.equal(first.processed, true);
  assert.equal(second.duplicate, true);
  assert.equal(count, 1);
});

test('hash key is deterministic', () => {
  assert.equal(createIdempotencyKey({ a: 1 }), createIdempotencyKey({ a: 1 }));
});
