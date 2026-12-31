# Security model

- Credentials are configured explicitly and never logged by this package.
- Request paths cannot redirect the client to a different origin.
- Use TLS in production.
- Use least privilege and separate source credentials from customer credentials.
- Scope tenants at authorization boundaries, cache keys, subscriptions, and audit records.
- Never commit API keys, tokens, private feed samples, or customer data.
- Publish synthetic or explicitly approved sanitized examples only.
- Confirm redistribution rights before storing or sharing real feed payloads.
- Define retention, deletion, and backup expiry from contractual/legal requirements.
- Audit administrative access, exports, and credential changes without recording secrets.
