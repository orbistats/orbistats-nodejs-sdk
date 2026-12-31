# Request lifecycle

1. Validate method and path.
2. Resolve the path against the configured base URL and reject cross-origin requests.
3. Add standard and caller-supplied headers.
4. Add authentication only when explicitly configured.
5. Serialize object bodies as JSON.
6. Create an AbortController timeout for each attempt.
7. Call the injected Fetch implementation.
8. Read response content once and parse JSON only when the media type indicates JSON.
9. Return response data without rewriting provider field names.
10. Convert non-success status into a structured HTTP error.
11. Retry only within the configured budget and only for eligible operations/statuses.
12. Emit optional metadata callbacks without exposing header values.

Callbacks should export sanitized telemetry only. Avoid capturing request bodies or headers that may contain sensitive information.
