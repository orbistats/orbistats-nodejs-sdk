# Caching strategy

Caching is an application design choice. Do not assume a provider cache policy or freshness SLA.

- Define freshness by data category and user experience.
- Keep cache keys tenant-scoped and include all contract-relevant parameters.
- Use explicit TTLs and document stale-read behavior.
- Do not cache authorization failures as successful empty data.
- Avoid caching rapidly changing state beyond the product's documented freshness expectations.
- Invalidate or version cache entries when mapping/schema versions change.
- Treat Redis as coordination/cache, not the only durable source of truth.
- Measure cache hit ratio and stale-data incidents alongside latency.
