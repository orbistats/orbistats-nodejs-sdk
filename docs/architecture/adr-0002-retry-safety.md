# ADR-0002: Conservative retry behavior

- **Status:** Accepted
- **Context:** A timeout can occur after a remote server has processed a request. Retrying unsafe methods may duplicate side effects.
- **Decision:** Default to one attempt; permit bounded retries for GET/HEAD. Require explicit opt-in for unsafe methods.
- **Consequences:** Integrators must design idempotency and durable processing at the application layer.
