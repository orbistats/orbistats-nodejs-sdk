# Deployment guidance

Start with a reproducible Node.js process and environment configuration. Add containers and orchestration only when justified by workload and team needs.

## Runtime checklist

- Pin supported Node.js major version.
- Use lockfiles and reproducible builds.
- Inject credentials from a secret manager.
- Set resource and request timeouts.
- Handle SIGTERM and stop accepting new work before shutdown.
- Expose health/readiness checks for your application.
- Keep liveness distinct from upstream API availability.
- Use least-privilege network and identity permissions.
- Define log retention and data retention.
- Roll out schema/mapping changes with compatibility checks.

Kafka, RabbitMQ, PostgreSQL, Redis, Docker, Kubernetes, and OpenTelemetry are candidate technologies, not mandatory dependencies of this small client package.
