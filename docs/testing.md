# Testing strategy

## Included automated tests

- Request URL/method/query construction.
- Response JSON and text parsing.
- Explicit auth header configuration.
- Cross-origin path rejection.
- Structured HTTP errors.
- Bounded retry behavior for a transient status.
- No retry for POST by default.
- Idempotent event handling.

## What these tests do not prove

They do not prove Orbistats endpoint availability, authentication, response schema, rate limits, sports coverage, stream behavior, or production latency. Tests use fake Fetch responses.

## Next contract tests

After obtaining an approved contract and test credentials, add opt-in tests that:
- run only against a designated test environment;
- never print credentials;
- assert documented response fields and nullability;
- avoid mutating endpoints unless specifically approved;
- are excluded from default local CI;
- redact all stored fixtures and confirm redistribution rights.
