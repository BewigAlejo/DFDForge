# Acceptance matrix

Pending implementation and tests. No approval claimed.

## IS01-03 | Model gates

Run node --test tests/business.test.mjs. Compras: 6 events, 28 flows, 12 context occurrences, 30 type definitions. Biblioteca: 30 events, 151 flows, 57 context occurrences, 110 definitions. The tests check every event, external boundary, Figure 0 group projection, hierarchical parent, CLI serialization, negative naming and broken boundary. Neither model has parser, compiler or naming diagnostics. The domain examples are new specifications with no field records. They model information flow, not a transaction-processing backend.
