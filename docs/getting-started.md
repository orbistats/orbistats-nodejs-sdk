# Getting started

## Scope

This guide runs the local integration toolkit. It does not establish a real Orbistats route or account entitlement.

## Prerequisites

- Node.js 20+
- npm
- An approved Orbistats account and contract only if you later run a live request

## Local validation

```bash
npm install
npm test
npm run lint
npm run demo
```

The test suite uses a fake Fetch implementation and requires no network access.

## First live request checklist

1. Open the official Orbistats developer documentation.
2. Select the exact product/endpoint you are entitled to use.
3. Record HTTP method, full URL, required query/body parameters, authentication header, response media type, and error contract.
4. Configure `ORBISTATS_BASE_URL` and a verified path.
5. Configure the exact credential header only if that endpoint requires it.
6. Start with a low-impact read-only request.
7. Compare the raw response to the documented contract before adding normalization.

Do not copy placeholder paths from this repository into production.
