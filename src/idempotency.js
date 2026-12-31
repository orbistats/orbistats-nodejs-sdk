import { createHash } from 'node:crypto';

/**
 * Deterministic helper for local event identity. Prefer a documented stable
 * source event identifier whenever one exists. This fallback hashes the
 * complete canonical JSON string supplied by the caller.
 */
export function createIdempotencyKey(value) {
  if (value === undefined) throw new TypeError('value is required');
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  return createHash('sha256').update(serialized).digest('hex');
}

export class InMemoryIdempotencyStore {
  #keys = new Set();
  has(key) { return this.#keys.has(key); }
  add(key) { this.#keys.add(key); }
  get size() { return this.#keys.size; }
  clear() { this.#keys.clear(); }
}

/** Example only: replace the in-memory store with a durable unique constraint. */
export async function processOnce({ event, store, handler, keyOf = createIdempotencyKey }) {
  if (!store || typeof store.has !== 'function' || typeof store.add !== 'function') {
    throw new TypeError('store must implement has(key) and add(key)');
  }
  if (typeof handler !== 'function') throw new TypeError('handler must be a function');
  const key = keyOf(event);
  if (store.has(key)) return { processed: false, duplicate: true, key };
  await handler(event);
  store.add(key);
  return { processed: true, duplicate: false, key };
}
