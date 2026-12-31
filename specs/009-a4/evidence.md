# A4-09 | Evidence and outstanding limits

Status: partial. Human review and A4-04 dense acceptance are outstanding. No publication decision.

| Requirement / task | Reproduction | Observation |
|---|---|---|
| A4-01, A4-03 / T4 | python tests/ring_preview.py after node apps/build.mjs | Single landscape A4, vector paths, 9.21 pt minimum, 12.90 mm minimum ink margin, zero detected word overlaps on the shared preview. |
| A4-02, A4-07, A4-09 / T2, T3 | node --test tests/rings.test.mjs | Nine directed mixed flows including two direct renderer handoffs. 5 IDs, 5 appearances, 0 copies, maximum 5 connections, 0 intersections and 0 conflicts. Canonical router reported 18 crossings. |
| A4-05, A4-08 / T4 | python tests/browser.py and python tests/ring_preview.py | Existing draft retained. 36 entries fit two columns. JSON code, term, ID and endpoint checks pass. An overlong entry is refused. |
| A4-09 / T2 | tests/ring_preview.py, 36-entry fixture | Before: 16 IDs and 30 appearances, 14 copies. After: 16 appearances, 0 copies, 10 connections on one store, two per terminal, 20 of 20 flows, no detected crossings or conflicts. |
| A4-09 / T3 | examples/shared-station.dfd | 12 IDs and 12 appearances, 0 copies, 20 directed flows. One station and one store each have 10 connections including a reverse direction. No compiler diagnostics. |
| A4-09 / T3 | split regression in tests/rings.test.mjs | 9 IDs and 10 appearances. The unsplit search found two intersections and two conflicts. One terminal split 2+3 removed both. All 17 flows preserved, maximum load 6. Bounded result only. |

## A4-04 / T5 | Rejected attempts

Run `node benchmarks/stress.mjs`. Each row assigns both ends of every flow before the geometry gate. Counts below are attempted geometry, not completed PDF routes. Each attempt had zero copies. The inline legend exceeds 68 entries in every row. External references do not fix the geometry. No font size or final routed crossing count is claimed for rejected output.

| Family | Events | IDs = appearances | Flows | Max load | Symbol box pairs | Straight chord intersections | Out of bounds |
|---|---:|---:|---:|---:|---:|---:|---:|
| Paired | 30 | 32 | 75 | 30 | 55 | 0 | 0 |
| Paired | 40 | 42 | 100 | 40 | 110 | 0 | 0 |
| Paired | 50 | 52 | 125 | 50 | 184 | 0 | 0 |
| Dense | 30 | 36 | 135 | 20 | 55 | 2015 | 1 |
| Dense | 40 | 46 | 180 | 27 | 110 | 3043 | 1 |
| Dense | 50 | 56 | 225 | 34 | 184 | 4449 | 2 |

The earlier independent-sector PDFs repeat symbols per incidence and cannot count as accepted output under A4-09. A single arc runs out of process space. Future work should examine multiple contiguous arcs with shared routing before adding more copies.

See the [business matrix](../010-business/evidence.md) for actual event and aggregate measurements. Acceptance is per sheet.
