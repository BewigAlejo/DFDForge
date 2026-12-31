# Acceptance matrix

Windows preview reviewed by automated checks. Two named print attempts remain blocked. No independent acceptance claimed.

## IS01-03 | Model gates

Run node --test tests/business.test.mjs. Compras: 6 events, 28 flows, 12 context occurrences, 30 type definitions. Biblioteca: 30 events, 151 flows, 57 context occurrences, 110 definitions. The tests check every event, external boundary, Figure 0 group projection, hierarchical parent, CLI serialization, negative naming and broken boundary. Neither model has parser, compiler or naming diagnostics. The domain examples are new specifications with no field records. They model information flow, not a transaction-processing backend.

## IS04–09 | Standalone editor

Open workbench.html with tests/business_browser.py. Verify selection, text edits, export, replacement and exact UTF-8 reimport at 320, 768 and 1366 CSS pixels in desktop Chrome. Exercise JSON, Mermaid, SVG, Spanish and English controls and disable stale output. A deliberately renamed child boundary triggers a structural error. Individual A4 pages and complete event sets use the browser print engine. Physical printers and native mobile browsers remain unverified.

| System | Events | Preliminary flows | Named passes | Blocked | Copies on accepted sheets | Event book pages |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Maintenance | 3 | 14 | 9 | 0 | 2 | 3 |
| Purchasing | 6 | 28 | 14 | 0 | 8 | 6 |
| Library | 30 | 151 | 40 | 2 | 18 | 30 |

All 39 event diagrams and six event details passed. The maintenance preliminary uses nine appearances for eight canonical symbols. The unsplit attempt had two crossings. The one-copy result has zero. This is a bounded search. The PDF checks require one landscape page per diagram, vector paths, text, matching occurrence IDs, directed endpoints, all captions, zero measured crossings and zero overlapping word boxes. Minimum measured text was 9.21 pt and minimum ink clearance was 10.74 mm. The book checks independently verify page count, order, size, captions and vector output.

The simple bipartite controls use 9, 30, 40 and 50 edges with respective copy lower bounds of 1, 4, 8 and 12. These counts do not describe business events. Tests use both layout engines. The initial arc search stops above seven processes, thirty flows or fourteen connections on one symbol. A dash indicates no accepted sheet or no route measured. The second search checks side lanes. No crossings are assigned to an unplaced diagram.

## View matrix

| Model | Projection | IDs | Flows | Copies | Crossings | Word overlaps | pt | mm | Result |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| mantenimiento | preliminary | 8 | 14 | 1 | 0 | 0 | 9.64 | 10.76 | Pass |
| mantenimiento | context | 4 | 6 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| mantenimiento | abstract | 7 | 14 | 1 | 0 | 0 | 9.64 | 10.76 | Pass |
| mantenimiento | group/operacion | 6 | 10 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| mantenimiento | group/evaluacion | 4 | 4 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| mantenimiento | event/abrir | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| mantenimiento | detail/abrir | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| mantenimiento | event/cerrar | 4 | 6 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| mantenimiento | event/analizar | 4 | 4 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| compras | preliminary | 12 | 28 | 4 | 0 | 0 | 9.21 | 10.76 | Pass |
| compras | context | 4 | 12 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| compras | abstract | 9 | 28 | 2 | 0 | 0 | 9.21 | 10.76 | Pass |
| compras | group/maestros | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | group/compras | 9 | 19 | 2 | 0 | 0 | 9.21 | 10.76 | Pass |
| compras | group/control | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | event/catalogar | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | event/solicitar | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | detail/solicitar | 6 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | event/consultar | 3 | 3 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | event/rectificar | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| compras | event/recibir | 4 | 6 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| compras | event/reponer | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | detail/reponer | 6 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | preliminary | 43 | 151 | – | – | – | – | – | Capacity |
| biblioteca | context | 6 | 57 | 0 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | abstract | 18 | 148 | – | – | – | – | – | Capacity |
| biblioteca | group/membresias | 11 | 22 | 1 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | group/catalogo | 11 | 22 | 1 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | group/turnos | 11 | 25 | 2 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | group/circulacion | 13 | 31 | 6 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | group/cobros | 14 | 27 | 3 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | group/informes | 16 | 24 | 5 | 0 | 0 | 9.21 | 10.76 | Pass |
| biblioteca | event/inscribir | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/actualizar | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/habilitar | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/suspender | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/perfil | 4 | 4 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/altaobra | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/clasificar | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/ingresar | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/trasladar | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/buscar | 4 | 4 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/reservar | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/anular | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/asignar | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/vencer | 4 | 5 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/cola | 4 | 4 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/prestar | 8 | 8 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | detail/prestar | 9 | 9 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/prorrogar | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/devolver | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/extraviar | 4 | 6 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/vigentes | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/liquidar | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | detail/liquidar | 6 | 7 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/pagar | 5 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/revertir | 4 | 6 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/tarifar | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/eximir | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/morosos | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | detail/morosos | 6 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/popularidad | 6 | 6 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/caja | 4 | 3 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| biblioteca | event/stock | 5 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| biblioteca | event/avisar | 6 | 5 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |

## IS06 | Boundaries

The editor embeds original examples and runs without a runtime dependency or external service. Text is drawn through DOM text nodes. File imports are size limited. Browser print and file destinations remain under local user control. Python packages are verification tools only. Generated evidence, backups and private source documents stay outside Git. The feature remains under review. No license selection or main-branch merge is implied.

## IS10 | Change from 3de7b8f

The original 53 accepted projections remain printable. The following ten sheets all have zero measured crossings and overlapping words, 9.21 pt minimum text and at least 10.7 mm ink clearance in Chrome. A capacity stop is a search limit. It is not a measured crossing count.

| View | Previous stop | Copies now |
| --- | --- | ---: |
| Purchasing preliminary | 19 crossings | 4 |
| Purchasing Figure 0 | peak 19 | 2 |
| Purchasing orders group | 8 crossings | 2 |
| Library context | 57 flows | 0 |
| Membership | 7 crossings | 1 |
| Catalogue | 2 crossings | 1 |
| Reservations | 8 crossings | 2 |
| Circulation | 31 flows | 6 |
| Charges | 23 crossings | 3 |
| Reports | 26 crossings | 5 |

Two failures remain. The 30-event preliminary has 43 vertices and 102 distinct undirected incidences. Figure 0 has 18 vertices and 45 incidences. For a planar simple bipartite drawing with v vertices and c additional appearances, e ≤ 2(v+c)−4. Dropping parallel edges gives necessary lower bounds of 10 and 7 copies. These bounds neither guarantee a layout nor disprove one with more copies.

The store side alone needs 94 and 91 flow labels respectively. Even under a relaxed single-column policy of one 9 pt em per line and no spacing, these require 298.45 and 288.925 mm, exceeding the 277 mm available in portrait before headers. With actual row slots the tested landscape and portrait pitches are 1.60/2.43 mm and 1.82/2.78 mm, below 6.2 mm. This rules out these single-band profiles. It does not rule out different routing and packing. Neither overview has been replaced by the event or group books.

## IS11–13 | Larger examples and alternative outputs

Run node benchmarks/library.mjs then python tests/library_scale.py. Acquisitions adds ten operations from a suggestion through budget execution. Preservation adds ten more from damage inspection through restoration, disposal and reporting. Each model is imported through the actual standalone file picker with networking disabled.

| Events | Context flows | Preliminary flows | Figure 0 flows | Event pages | Context |
| ---: | ---: | ---: | ---: | ---: | --- |
| 30 | 57 | 151 | 148 | 30 | Landscape |
| 40 | 77 | 199 | 182 | 40 | Portrait |
| 50 | 97 | 251 | 234 | 50 | Portrait |

Both larger contexts retain every role once and all directed flows. The PDF tests check vector output, 9 pt or more, page size, margins and word boxes. Both larger preliminaries and both Figure 0 attempts remain blocked. The larger models are additional scale checks outside the 65-view sample. The 30-event library group book has six separate landscape sheets. The blocked preliminary remains selected after preview.

The business browser test runs offline, records attempted HTTP requests and compares the complete serialized analysis before and after editing, downloading, replacing and reimporting the saved source. This is a functional test of the standalone editor. It is not a general security certification.
