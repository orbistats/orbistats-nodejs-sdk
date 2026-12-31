# API contract verification matrix

No live Orbistats route is embedded in this package. Complete this matrix from authoritative production documentation before adding an endpoint-specific example.

| Contract item | Required evidence | Status |
|---|---|---|
| Base URL/environment | Official account documentation | NOT VERIFIED HERE |
| HTTP method and path | Exact API reference | NOT VERIFIED HERE |
| Query/body parameters | Required/optional definitions | NOT VERIFIED HERE |
| Authentication | Exact header or mechanism for this endpoint | NOT VERIFIED HERE |
| Response fields | Documented response schema/example | NOT VERIFIED HERE |
| Nullability/enums | Contract definitions | NOT VERIFIED HERE |
| Pagination | Documented mechanism and continuation rules | NOT VERIFIED HERE |
| Rate limits | Published account/product terms | NOT VERIFIED HERE |
| WebSocket protocol | URL, auth, subscriptions, message envelope | NOT VERIFIED HERE |
| Webhook events | Event names, signature and retry semantics | NOT VERIFIED HERE |
| Data rights | Storage and redistribution permission | NOT VERIFIED HERE |

## Contract change process

Store an approved sanitized fixture, record its provenance, version the schema, and add tests for required fields, optional fields, nullability, unknown fields, and breaking changes. Do not derive a public JSON Schema from synthetic data.
