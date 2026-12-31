# Acceptance matrix

Windows preview reviewed by automated checks. Twelve named print attempts remain blocked. No independent acceptance claimed.

## IS01-03 | Model gates

Run node --test tests/business.test.mjs. Compras: 6 events, 28 flows, 12 context occurrences, 30 type definitions. Biblioteca: 30 events, 151 flows, 57 context occurrences, 110 definitions. The tests check every event, external boundary, Figure 0 group projection, hierarchical parent, CLI serialization, negative naming and broken boundary. Neither model has parser, compiler or naming diagnostics. The domain examples are new specifications with no field records. They model information flow, not a transaction-processing backend.

## IS04–09 | Standalone editor

Open workbench.html with tests/business_browser.py. Verify selection, text edits, export, replacement and exact UTF-8 reimport at 320, 768 and 1366 CSS pixels in desktop Chrome. Exercise JSON, Mermaid, SVG, Spanish and English controls and disable stale output. A deliberately renamed child boundary triggers a structural error. Individual A4 pages and complete event sets use the browser print engine. Physical printers and native mobile browsers remain unverified.

| System | Events | Preliminary flows | Named passes | Blocked | Copies on accepted sheets | Event book pages |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Maintenance | 3 | 14 | 9 | 0 | 2 | 3 |
| Purchasing | 6 | 28 | 11 | 3 | 0 | 6 |
| Library | 30 | 151 | 33 | 9 | 0 | 30 |

All 39 event diagrams and six event details passed. The maintenance preliminary uses nine appearances for eight canonical symbols. The unsplit attempt had two crossings. The one-copy result has zero. This is a bounded search. The PDF checks require one landscape page per diagram, vector paths, text, matching occurrence IDs, directed endpoints, all captions, zero measured crossings and zero overlapping word boxes. Minimum measured text was 9.64 pt and minimum ink clearance was 10.74 mm. The book checks independently verify page count, order, size, captions and vector output.

The simple bipartite controls use 9, 30, 40 and 50 edges with respective copy lower bounds of 1, 4, 8 and 12. These counts do not describe business events. Tests use both layout engines. The named search stops above seven processes, thirty flows or fourteen connections on one symbol. A dash indicates no accepted sheet or no route measured. Crossings on rejected attempts belong to the attempted named layout. They do not describe the fallback rendering.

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
| compras | preliminary | 12 | 28 | – | 19 | – | – | – | Route conflict |
| compras | context | 4 | 12 | 0 | 0 | 0 | 9.64 | 10.74 | Pass |
| compras | abstract | 9 | 28 | – | – | – | – | – | Capacity |
| compras | group/maestros | 3 | 4 | 0 | 0 | 0 | 9.64 | 10.76 | Pass |
| compras | group/compras | 9 | 19 | – | 8 | – | – | – | Route conflict |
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
| biblioteca | context | 6 | 57 | – | – | – | – | – | Capacity |
| biblioteca | abstract | 18 | 148 | – | – | – | – | – | Capacity |
| biblioteca | group/membresias | 11 | 22 | – | 7 | – | – | – | Route conflict |
| biblioteca | group/catalogo | 11 | 22 | – | 2 | – | – | – | Route conflict |
| biblioteca | group/turnos | 11 | 25 | – | 8 | – | – | – | Route conflict |
| biblioteca | group/circulacion | 13 | 31 | – | – | – | – | – | Capacity |
| biblioteca | group/cobros | 14 | 27 | – | 23 | – | – | – | Route conflict |
| biblioteca | group/informes | 16 | 24 | – | 26 | – | – | – | Route conflict |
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
