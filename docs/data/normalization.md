# Data normalization

Normalization is an application-layer responsibility, not a claim about Orbistats' response schema.

## Rules

1. Preserve the original source identifier.
2. Preserve provenance: provider, endpoint/product, received time, and schema version.
3. Distinguish missing, null, and empty values.
4. Normalize timestamps with an explicit timezone and source semantics.
5. Keep source enums intact alongside any internal mapping.
6. Version mappings and make them reversible where practical.
7. Do not merge entities based only on display-name similarity.
8. Do not invent sport, competition, fixture, participant, market, price, or event fields.

## Canonical concepts

Sport, Competition, Season, Fixture, Participant, Team, Player, Event, Statistic, Market, and Price are possible domain concepts only where supported by the source contract.
