# Retries, idempotency, and delivery semantics

## Retry policy

The client defaults to one attempt. Configure a small bounded retry budget for read-only operations. Backoff is exponential and jittered. Default retry statuses are 429, 500, 502, 503, and 504; these are library policy defaults, not Orbistats guarantees.

Non-idempotent methods are not retried unless the caller explicitly opts in. A timeout does not prove the server did not process a request.

## Idempotency

Prefer a stable event identifier documented by the source. The helper can hash a supplied object as a local fallback, but a JSON hash is only deterministic for the same serialization order and representation. For production, use a canonical serializer or a source-defined event key.

`InMemoryIdempotencyStore` is a demo only. Use a durable unique constraint or processed-event store in production. Apply the handler's state mutation and event-key insert transactionally where possible.

## Checkpoint order

Read checkpoint → fetch → validate → identify → deduplicate → apply state → commit → advance checkpoint. Never advance a checkpoint before durable processing. Use snapshot/replay only if the source contract supports it; otherwise use a safe overlap window and deduplication where permitted.

## Poison messages

Quarantine malformed or unknown payloads with source metadata and a bounded, access-controlled diagnostic record. Avoid logging secrets or full licensed payloads.
