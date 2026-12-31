# Errors and troubleshooting

| Error | Meaning | Recommended action |
|---|---|---|
| `OrbistatsConfigurationError` | Invalid client configuration or unsafe URL | Correct local configuration |
| `OrbistatsTimeoutError` | Attempt exceeded configured timeout | Check network and choose a justified timeout |
| `OrbistatsNetworkError` | Fetch failed or caller aborted | Inspect connectivity and cancellation |
| `OrbistatsResponseError` | JSON content type but invalid JSON body | Preserve sanitized body excerpt; report contract mismatch |
| `OrbistatsHttpError` | HTTP response was not successful | Inspect status and sanitized response body |

Do not assume a particular provider error envelope. The raw parsed body is available on `OrbistatsHttpError.body`.

## Common issues

- **401/403:** verify account entitlement and exact endpoint authentication contract.
- **404:** verify base URL, environment, path, and product access.
- **429:** use documented quota guidance; this client does not infer provider-specific rate-limit headers.
- **5xx:** bounded retries may help transient failures; alert on persistent failure.
- **Invalid JSON:** check content type and whether an intermediary returned an HTML error page.
- **Timeout:** measure end-to-end latency before increasing timeout budgets.
