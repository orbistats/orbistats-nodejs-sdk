# Orbistats Node.js SDK — Enterprise Integration Toolkit

![Orbistats Node.js SDK banner](assets/banner.png)

> **A production-minded Node.js integration foundation for sports-data applications.**
> This repository demonstrates secure HTTP transport, configurable authentication, bounded retries, request timeouts, structured errors, response preservation, idempotent event processing, and testable architecture around documented sports-data contracts.

[Orbistats](https://orbistats.com/) · [Developer documentation](https://doc.orbistats.com/) · [API overview](https://orbistats.com/api/)

## Repository identity

- **Repository:** `orbistats-nodejs-sdk`
- **Suggested GitHub description:** Enterprise-ready Node.js integration toolkit for Orbistats sports data: secure HTTP transport, configurable authentication, retries, typed error handling, observability hooks, and tested integration patterns.
- **Website:** https://orbistats.com
- **Suggested topics:** `orbistats`, `sports-data`, `sports-api`, `nodejs`, `javascript`, `typescript`, `api-client`, `api-integration`, `real-time-data`, `websocket`, `webhooks`, `sports-analytics`

## Important status and API-contract note

This package is an **integration toolkit / reference implementation**. It is not represented as an officially published or vendor-maintained Orbistats SDK. The supplied Orbistats developer blueprint explicitly says an integration example must not be called an official SDK unless it is packaged, tested, versioned, documented, and maintained as an official product. This repository provides a tested local package structure, but official status must be confirmed by Orbistats.

**No Orbistats endpoint path, query parameter, response field, sport coverage, odds market, WebSocket message, webhook event, rate limit, latency target, or SLA is invented here.** The client accepts an endpoint path supplied by the integrator. Before using a real account, copy the exact method, URL, authentication header, parameters, and response contract from the relevant Orbistats production documentation.

The architecture blueprint notes that `X-Customer-Key` is documented for relevant customer-feed authentication, but specifically warns not to assume it applies to every endpoint. Therefore, authentication headers are configurable and no credential header is silently added by default.

## What this repository contains

| Area | Included |
|---|---|
| HTTP client | Configurable base URL, injected `fetch`, timeout, headers, JSON/text response handling |
| Authentication | Explicit custom header configuration; optional `X-Customer-Key` example |
| Resilience | Bounded retries, exponential backoff, jitter, retryable status configuration |
| Errors | Typed HTTP, timeout, network, and response parsing errors |
| Safety | No credential logging, no committed secrets, URL validation |
| Event patterns | Idempotency helper and in-memory example event processor |
| Tests | Node built-in test runner; fake fetch; no live website/API dependency |
| Documentation | Authentication, contracts, reliability, architecture, operations, security, testing |
| Sample data | Clearly labelled synthetic fixture-like record; not an Orbistats response schema |

## Quick start

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/orbistats/orbistats-nodejs-sdk.git
cd orbistats-nodejs-sdk
npm test
npm run lint
npm run demo
```

### Install as a local package

```bash
npm install
```

### Configure a client

```js
import { OrbistatsClient } from './src/index.js';

const client = new OrbistatsClient({
  baseUrl: process.env.ORBISTATS_BASE_URL,
  // Only configure the header after confirming it for the endpoint you call.
  auth: process.env.ORBISTATS_API_KEY
    ? { headerName: 'X-Customer-Key', value: process.env.ORBISTATS_API_KEY }
    : undefined,
  timeoutMs: 10_000,
  retry: { maxAttempts: 3, baseDelayMs: 250, maxDelayMs: 2_000 }
});

const result = await client.request({
  method: 'GET',
  path: process.env.ORBISTATS_VERIFIED_PATH
});

console.log(result.data);
```

Set values in your shell or secret manager; do not put real credentials in source control. `ORBISTATS_VERIFIED_PATH` must be replaced with a route copied from your approved Orbistats contract. This repository intentionally does not provide a guessed route.

## Configuration

| Option | Default | Meaning |
|---|---:|---|
| `baseUrl` | required | Exact API origin from your approved environment |
| `auth` | none | `{ headerName, value }`; explicitly configured per verified contract |
| `headers` | `{}` | Additional non-secret headers |
| `timeoutMs` | `10000` | Per-attempt timeout |
| `fetchImpl` | global `fetch` | Injection point for tests/custom runtimes |
| `retry.maxAttempts` | `1` | Total attempts, including first attempt |
| `retry.baseDelayMs` | `200` | Exponential backoff base |
| `retry.maxDelayMs` | `2000` | Delay ceiling |
| `retry.jitter` | `0.2` | Randomized delay proportion |
| `retry.retryableStatuses` | `429, 500, 502, 503, 504` | Statuses eligible for retry |

Retries are deliberately bounded. The default is one attempt. The library does not assume a provider-specific rate-limit format or parse undocumented retry headers. Non-idempotent methods are not retried unless the caller explicitly opts in with `retryUnsafeMethods: true`.

## Request examples

### GET with a documented route

```js
const response = await client.request({
  method: 'GET',
  path: '/REPLACE-WITH-VERIFIED-PATH'
});
```

The path above is a placeholder, not a real Orbistats endpoint.

### POST with explicit opt-in to retry

```js
const response = await client.request({
  method: 'POST',
  path: '/REPLACE-WITH-VERIFIED-PATH',
  body: { /* fields from the verified request contract */ },
  retryUnsafeMethods: false
});
```

POST retries remain disabled by default to avoid accidental duplicate side effects.

### Keep provider response fields intact

The client returns the parsed body as `result.data`. It does not transform provider-specific fields into an invented canonical schema. Normalize only after reading and versioning the actual contract.

## Error handling

```js
import {
  OrbistatsClient,
  OrbistatsHttpError,
  OrbistatsTimeoutError,
  OrbistatsNetworkError,
  OrbistatsResponseError
} from './src/index.js';

try {
  const result = await client.request({ method: 'GET', path: verifiedPath });
  consume(result.data);
} catch (error) {
  if (error instanceof OrbistatsHttpError) {
    console.error('HTTP status:', error.status);
  } else if (error instanceof OrbistatsTimeoutError) {
    console.error('Request timed out');
  } else if (error instanceof OrbistatsNetworkError) {
    console.error('Network failure');
  } else if (error instanceof OrbistatsResponseError) {
    console.error('Could not parse response');
  } else {
    throw error;
  }
}
```

Do not print request headers or credential values in logs.

## Enterprise architecture patterns

This repository follows the supplied Orbistats architecture blueprint as an educational target architecture, not a description of Orbistats' production internals:

1. **Source & access** — authorized feed/API adapters and credential management.
2. **Ingestion** — receive, timestamp, validate, and envelope incoming records.
3. **Normalization** — map source payloads into canonical concepts only where supported; preserve source identifiers and provenance.
4. **Synchronization** — track cursors/offsets only when the source contract supports them; detect gaps and duplicates.
5. **Event backbone** — distribute validated events with documented ordering and delivery semantics.
6. **State & storage** — transactional current state and durable history.
7. **Serving & integration** — documented REST/streaming interfaces and customer authorization boundaries.
8. **Analytics & AI** — governed derived data and read-only AI tools where implemented.
9. **Operations & governance** — freshness, lag, correctness, availability, recovery, traces, audit, and retention.

### Reliability principles

- Idempotent consumers; replaying the same event must not duplicate state.
- Bounded retries with exponential backoff and jitter.
- Checkpoint only after durable processing.
- Quarantine malformed or unknown payloads instead of silently dropping them.
- Preserve source identifiers and provenance.
- Apply sequence/version checks only when the source actually documents them.
- Reconnect/resubscribe only according to the real stream protocol.
- Use durable buffering and controlled backpressure for broker outages.
- Measure freshness and correctness, not uptime alone.

See [`docs/architecture/enterprise-reference.md`](docs/architecture/enterprise-reference.md), [`docs/reliability/retries-and-idempotency.md`](docs/reliability/retries-and-idempotency.md), and [`docs/operations/observability.md`](docs/operations/observability.md).

## Orbistats API capability links

These links are included from the supplied Orbistats GitHub ecosystem blueprint. They are contextual references, **not claims that this repository has live-tested their current content or contracts**. Confirm each route, header, schema, and availability in production documentation before implementing a request.

- [Orbistats homepage](https://orbistats.com/)
- [API overview](https://orbistats.com/api/)
- [Sports Data API](https://orbistats.com/api/sports-data-api.html)
- [Live Scores API](https://orbistats.com/api/live-scores-api.html)
- [Sports Statistics API](https://orbistats.com/api/sports-statistics-api.html)
- [Odds API](https://orbistats.com/api/odds-api.html)
- [Historical Sports Data API](https://orbistats.com/api/historical-sports-data-api.html)
- [WebSocket API](https://orbistats.com/api/websocket-api.html)
- [Webhooks API](https://orbistats.com/api/webhooks-api.html)
- [Pricing](https://orbistats.com/pricing.html)
- [Developer documentation](https://doc.orbistats.com/)

## Documentation map

- [Getting started](docs/getting-started.md)
- [Authentication and secrets](docs/authentication.md)
- [API contract verification](docs/api-contracts.md)
- [Request lifecycle](docs/request-lifecycle.md)
- [Errors and troubleshooting](docs/errors.md)
- [Retries and idempotency](docs/reliability/retries-and-idempotency.md)
- [Enterprise reference architecture](docs/architecture/enterprise-reference.md)
- [Data normalization](docs/data/normalization.md)
- [Caching strategy](docs/data/caching.md)
- [Observability](docs/operations/observability.md)
- [Deployment](docs/operations/deployment.md)
- [Security model](docs/security.md)
- [Testing strategy](docs/testing.md)
- [Backlink and discovery plan](docs/discovery/backlink-plan.md)
- [FAQ](docs/faq.md)

## Synthetic sample data

`sample-data/synthetic-fixture.json` is generated educational data. It is **not** a real Orbistats record, does not assert coverage, and is not an example of the Orbistats response schema. Do not use it to infer production field names.

## Testing

```bash
npm test
npm run lint
```

Tests use injected fake `fetch` implementations. They do not call Orbistats, do not require credentials, and do not validate production API contracts. Contract tests against Orbistats should be added only after an approved endpoint specification and test account are available.

## Backlink and developer discovery plan

The goal is useful developer discovery, not artificial link volume. A GitHub link does not guarantee search ranking gains.

1. Add the Orbistats homepage in the repository **About → Website** field.
2. Link this repository from the Orbistats developer resources page with descriptive copy explaining the Node.js integration toolkit.
3. Add relevant documentation links in the README sections where they help developers (for example, odds guide → Odds API documentation).
4. Publish a Postman collection only after its requests, methods, headers, and response tests match verified contracts.
5. Publish an npm package only after package ownership, namespace, release automation, maintenance ownership, and official status are approved.
6. Offer a useful tutorial to developer communities; link only where the resource genuinely answers the discussion.
7. Keep organization profile and repository metadata accurate; do not claim other SDK repositories exist until they are published.
8. Avoid fake stars, automated comments, link farms, repetitive exact-match anchors, and mass directory submissions.

Suggested natural anchors: “Orbistats API documentation”, “sports data API”, “live scores API”, “sports odds API”, and “Node.js integration example”.

## Roadmap

- [x] Contract-neutral HTTP transport and error model
- [x] Explicit authentication configuration
- [x] Bounded retry implementation
- [x] Idempotency helper and synthetic event-processing example
- [x] Unit tests with fake transport
- [x] Security, architecture, operations, and testing guides
- [ ] Verify production endpoint contracts and add opt-in contract tests
- [ ] Confirm official SDK ownership/status with Orbistats
- [ ] Add real API examples only after route/schema review
- [ ] Add streaming/webhook adapters only after protocol/event verification

## License and data rights

Source code is MIT licensed. Synthetic sample data is illustrative. No Orbistats production data, customer data, credentials, or licensed third-party feed payloads are included. Orbistats names and marks remain the property of their respective owner; this repository does not imply endorsement unless separately authorized.

## Contributing and support

Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md). For product-specific questions, use the official [Orbistats website](https://orbistats.com/) and [documentation](https://doc.orbistats.com/).
