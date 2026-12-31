# ADR-0001: Contract-neutral HTTP client

- **Status:** Accepted
- **Context:** The repository source materials require production API routes, headers, parameters, response fields, and capabilities to be verified before publication. Those exact contracts are not embedded in this repository.
- **Decision:** Implement generic HTTP transport with caller-supplied paths and explicit auth configuration. Preserve response payloads without field mapping.
- **Consequences:** The package can be unit-tested offline and connected to a verified endpoint later. It cannot claim a successful Orbistats production request until a contract and test environment are supplied.
