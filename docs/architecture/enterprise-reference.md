# Enterprise sports-data reference architecture

This is a reusable educational target architecture, not a description of Orbistats' internal production systems.

## Logical layers

| Layer | Responsibility | Candidate building blocks |
|---|---|---|
| Source & access | Authorized APIs/feeds, credentials, source limits | REST/stream adapters |
| Ingestion | Receive, validate, timestamp, envelope | Workers, validators |
| Normalization | Map source payloads into canonical entities | Mapping registry, identity resolution |
| Synchronization | Cursors, offsets, snapshots, replay checkpoints where supported | Checkpoint store, gap detector |
| Event backbone | Distribute accepted events | Kafka/RabbitMQ |
| State & storage | Current projections and durable history | PostgreSQL, Redis, object storage |
| Serving | External delivery interfaces | REST, WebSocket, webhooks |
| Analytics & AI | Governed derived metrics and read-only tools | Feature pipelines, MCP |
| Operations | Reliability, security, lineage | OpenTelemetry, audit logs, CI/CD |

## Service boundaries

- Source adapter owns provider protocol and source-specific parsing.
- Normalizer owns versioned mapping and identity resolution.
- Sync coordinator owns checkpoints and recovery state.
- Event processor owns validation, deduplication, and state transitions.
- Broker/router owns routing, ordering scope, retry, and dead-letter policy.
- State projector owns rebuildable current state.
- API gateway owns external authentication, quotas, and routing.
- Observability plane owns metrics, logs, traces, and alerts.

## Data flow

Acquire → Validate → Normalize → Synchronize → Publish → Persist → Serve → Observe.

Keep raw provider-specific fields and source identifiers available for audit. Canonicalize only concepts that the actual product contract supports.
