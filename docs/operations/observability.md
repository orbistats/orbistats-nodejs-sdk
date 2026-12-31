# Observability

Measure correctness and freshness, not only process uptime.

## Signals

- **Freshness:** age of latest received and successfully processed record.
- **Processing lag:** consumer lag, queue depth, oldest unprocessed message.
- **Correctness:** duplicate rate, sequence gaps where sequences exist, validation failures, reconciliation mismatches.
- **Availability:** request success, connection availability, dependency health.
- **Recovery:** reconnect count, recovery duration, replay volume, unresolved gaps.
- **Performance:** throughput and p50/p95/p99 processing duration.

## Logging

Use structured logs with correlation IDs. Redact secrets, customer identifiers where required, and licensed payloads. Record event identity and source provenance only where permitted.

## Alerts

Alert on sustained freshness breaches, rising processing lag, repeated authentication failures, dead-letter growth, retry exhaustion, and unresolved data gaps. Set thresholds from measured service objectives; do not invent Orbistats SLAs.
