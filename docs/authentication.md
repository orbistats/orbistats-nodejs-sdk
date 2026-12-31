# Authentication and secrets

Authentication is endpoint-specific. The Orbistats architecture blueprint says `X-Customer-Key` is documented for relevant customer-feed endpoints but warns against assuming it applies universally.

## Explicit configuration

```js
const client = new OrbistatsClient({
  baseUrl: process.env.ORBISTATS_BASE_URL,
  auth: {
    headerName: process.env.ORBISTATS_AUTH_HEADER,
    value: process.env.ORBISTATS_API_KEY
  }
});
```

Use this only when the endpoint's official documentation confirms both header name and credential type. If the endpoint uses a different mechanism, configure the exact documented header or request mechanism. Do not assume Bearer or OAuth.

## Secret handling

- Use environment variables locally and a managed secret store in deployed environments.
- Never commit `.env`, API keys, tokens, customer data, or private feed payloads.
- Never include credentials in exception messages, URLs, traces, screenshots, or support tickets.
- Rotate exposed credentials immediately.
- Separate provider credentials from customer-facing application credentials.
- Scope credentials and queries by tenant at the authorization boundary.
- Audit credential changes without logging secret values.
