# FAQ

### Is this an official Orbistats SDK?
This repository is an integration toolkit/reference implementation. Official SDK status requires explicit Orbistats confirmation and ongoing ownership.

### Why are there no fixed API endpoint methods?
The supplied blueprint requires every route, method, header, parameter, and response field to be verified independently. This package avoids inventing them.

### Does the package automatically send X-Customer-Key?
No. It is opt-in because the supplied architecture notes it applies to relevant endpoints, not universally.

### Does the package implement WebSocket and webhooks?
No provider-specific implementation is included. Add those adapters only after verifying protocol, authentication, message/event envelope, reconnect, and retry semantics.

### Is sample data real?
No. The included sample is synthetic educational data and is not an Orbistats response schema.
