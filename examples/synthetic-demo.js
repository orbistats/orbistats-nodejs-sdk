import { InMemoryIdempotencyStore, processOnce } from '../src/index.js';

// SYNTHETIC EDUCATIONAL EVENT. Not an Orbistats payload or schema.
const event = { demoEventId: 'synthetic-event-001', description: 'Example match update', value: 1 };
const store = new InMemoryIdempotencyStore();

const result = await processOnce({
  event,
  store,
  keyOf: item => item.demoEventId,
  handler: async item => console.log('Handled synthetic event:', item.description)
});
console.log({ processed: result.processed, duplicate: result.duplicate });
