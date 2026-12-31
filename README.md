# DFDForge

DFDForge is an offline prototype for modeling data flows. Edit a text model, inspect diagnostics and trace event boundaries across views. Export SVG for documentation, JSON for inspection or an approximate Mermaid diagram.

Open **workbench.html** directly. Use the sample first, then save the source before closing. Spanish controls are partial. No runtime dependencies or account are required.

## Development

Use Node.js 22+ and Python 3.10+. Run from the repository root.

```sh
node apps/build.mjs
node --test tests/*.test.mjs
python -m pip install "jsonschema>=4.18,<5" playwright
python tests/check.py
python -m playwright install chromium
python tests/browser.py
```

Experimental layouts may repeat symbols and may still have crossings. A4 export is under evaluation. No academic certification is implied. See [print criteria](specs/009-a4/requirements.md).

Copyright 2026 Alejo Bewig. MIT is proposed pending approval.

## Guía en español

Abra workbench.html para editar el modelo de ejemplo sin conexión. Guarde el archivo fuente antes de cerrar.

## Editor local / Offline editor

Abrir [workbench.html](workbench.html) en un navegador moderno. El ejemplo se carga al abrir. Elegir detail/close, quitar la línea link send y pulsar Analyze. El diagnóstico lleva al flujo del padre. Restaurar la línea y volver a analizar. Descargar la fuente antes de cerrar. No hay guardado automático. Para recuperar un archivo usar Abrir y seleccionar su fuente .dfd en UTF-8.

Open workbench.html, choose New or Open, edit the source and select Analyze. Choose a projection, inspect the flow table and download DFD text, JSON or SVG. Save before leaving. UI translations are partial. IDs and diagnostic codes remain stable.

    node apps/build.mjs
    node --test tests/*.test.mjs

El primer comando regenera el HTML autónomo. Prueba de navegador opcional con Python Playwright y Chromium instalado mediante Playwright o la variable CHROMIUM.

    python tests/browser.py

En Chromium sin interfaz se verificaron 320, 768 y 1366 píxeles CSS, selección de vistas, retorno, error y corrección, texto escapado y tres descargas. No equivale a pruebas físicas, de conformidad WCAG ni con usuarios. La geometría de F5 sigue siendo experimental. La vista gráfica se limita a 300 nodos y 500 flujos. Evitar entradas grandes no confiables.

## Start here / Recorrido

1. [F0 · Alcance y decisiones](specs/000-foundation/requirements.md) y [constitución](.specify/constitution.md).
2. [F1 · Casos de aceptación](specs/001-domain-model/requirements.md), [contratos](specs/001-domain-model/design.md) y [ejemplo](examples/observatory.json).
3. [F2 · Abrir la maqueta estática en el navegador](docs/ux/editor.html) y [revisar el protocolo](specs/006-web-editor/requirements.md).
4. [F3 · Revisar antes de programar](specs/002-dsl/requirements.md). [Decisiones](docs/adr/README.md) y [contribución](CONTRIBUTING.md).

## Verify / Verificación

From the extracted project root, use Python 3.10+ with jsonschema 4.18+ installed. Desde la raíz extraída ejecutar

```sh
python -m pip install "jsonschema>=4.18,<5"
python tests/check.py
```

Este comando de Python sólo revisa documentación y datos. Las pruebas de producto se describen más abajo.

|Fase|Salida para revisión|
|---|---|
|0|Fundación candidata|
|1|Especificación parcial y datos de prueba|
|2|Bosquejo y protocolo sin ejecutar|
|3|Gramática provisional|
|4|Compilador local y CLI|
|5|[Experimento de layout](benchmarks/README.md) medido|
|6|Transformaciones trazables|
|7|Editor web local experimental|
|8|Diseño estructurado asistido|
|9|Comunidad y distribución tras revisión de derechos|

Los números de directorio identifican especificaciones, no fases. [Mapa de módulos](docs/architecture.md).

## Local preview 0.2

Node 22+ · [Grammar / gramática provisional](specs/002-dsl/grammar.md). La revisión local de ADR06 sustituye las pausas históricas de los planes iniciales.

    node apps/cli.mjs examples/observatory.dfd
    node --test tests/*.test.mjs

## F5 · Geometría experimental

Ejecutar `node benchmarks/run.mjs` y comparar [resultados](benchmarks/results.json). Diez pasadas por caso. En 50 eventos los cruces pasan de 18.993 a 8.561. El trazado en columna evita invasiones en la muestra pero es extenso. Falta compactación y evaluación humana.

## F6 · Vistas

La CLI entrega IR, matrix, dictionary, structure y views. Usar [observatorio](examples/observatory.dfd) para comparar context, preliminary, abstract, event/close y detail/close. Borrar la línea link send en una copia para observar MISSING_BOUNDARY. [Contrato](specs/005-views/requirements.md).

## Revisión de layout y navegación

En el [editor autónomo](workbench.html), pulsar **50 events** para abrir el [caso reproducible](examples/review50.dfd). Se resaltan cuatro conexiones de event17 entre 200 flujos. Usar Fit para ver el conjunto, Locate con f68 para seguir un flujo y Clear para recuperar el contraste. Arrastrar el lienzo, usar las barras o enfocar el área y usar flechas. El SVG conserva la vista entera aunque se aplique zoom o resaltado.

GEO-04/05 y WEB-04 sustituyen la comparación inicial de F5. En 50 eventos los cruces bajan de 8561 a 1585. [Método, controles y límites](benchmarks/README.md). Regenerar el corpus con node benchmarks/example.mjs. Los ejemplos tienen datos sintéticos.

## F8 · Propuestas de diseño

Abrir **Design example** y explorar decisions, calls y review. La [estación de campo](examples/design.dfd) declara transformación, transacción y módulos. Cambiar Before today por Today para detectar una condición repetida. Se requiere revisión humana para confirmar significado, cobertura de ramas, cohesión y acoplamiento. [Contrato y alcance](specs/007-design/requirements.md).

    node apps/cli.mjs examples/design.dfd
    node apps/cli.mjs - < examples/design.dfd

La CLI devuelve 1 ante errores y conserva la propuesta cuando la IR es válida. El estado review indica que faltan decisiones humanas. El estado blocked indica errores pendientes. No se genera código de aplicación.

## Celdas por evento · experimental

Abrir [workbench.html](workbench.html), elegir **50 events**, activar **Experimental event cells** y pulsar **Expand**. Las flechas centran otras celdas en el mismo diagrama completo. Open event navega al detalle disponible o al evento. Back vuelve al diagrama. Buscar store0 resalta sus veinte apariciones. Para recuperar la vista canónica desactivar la casilla.

Each repeat i/n shares a single canonical ID. Only stores and entities may repeat. Every process and flow appears once. Use Fit for orientation and the arrow buttons for inspection. SVG exports the complete selected projection. JSON stays unchanged.

La alternativa elimina cruces en la muestra de 50 eventos a costa de 193 apariciones adicionales. Se conserva el diagrama canónico para estudiar conectividad global. Es una opción experimental sin validación de cátedra. [Comparación y límites](benchmarks/README.md).

## Trazabilidad de decisiones

El [caso de calidad del agua](examples/water.dfd) combina un registro externo y un cierre temporal con insumos auxiliares. Pegar la fuente, analizar y abrir evidence. Cada declaración indica ID@línea. Pulsar su botón para seleccionar el texto. Las columnas de pasos, eventos, enlaces y términos se derivan del archivo analizado. Una referencia de llamada identifica módulos y término sin inventar un flujo. En la CLI se obtiene el mismo registro mediante node apps/cli.mjs examples/water.dfd. El informe no determina si los datos bastan para implementar la transformación.

## Hybrid detail / Detalle híbrido

Analizar [detail50.dfd](examples/detail50.dfd), elegir detail/cycle y activar celdas. Los 49 enlaces internos se enrutan por fuera de las cajas locales. Se exportan los 249 flujos. Para comparar resultados ver [GEO-08](benchmarks/README.md).

## Archivos y aprendizaje · WEB-06

Elegir Nuevo para iniciar un ejemplo mínimo. Cambiar el nombre entre comillas. Analizar con Ctrl+Enter y revisar las vistas context y preliminary. Quitar el último flujo, volver a analizar y consultar checks. Usar Ctrl+Z para deshacer o Ctrl+Mayús+Z para rehacer dentro del editor. Ctrl+S solicita la descarga de model.dfd. En macOS también se admite la tecla Meta. Verificar que el navegador completó la descarga. Abrir permite importar la fuente UTF-8. El JSON es un informe de análisis y el SVG una proyección visual.

Historial en memoria de hasta 40 estados, reiniciado al sustituir la fuente. Sin sincronización, escritura directa sobre el archivo ni garantía de recuperar cambios tras cerrar. Límites de apertura de 1 MiB y 262144 unidades UTF-16. El área de texto normaliza saltos de línea. El navegador puede bloquear descargas o avisos al cerrar.

## Balance compuesto · DOM-02/03

Abrir [split.dfd](examples/split.dfd). En splits aparece la correspondencia entre el registro request y sus partes. Invertir variety y count provoca SPLIT_MISMATCH. Al retirar la correspondencia se aplica el balance exacto. El informe checks muestra ausencias de entrada o salida que deben revisarse en contexto. [Reglas y límites](specs/005-views/requirements.md). Las vistas de evidencia mantienen referencias a pasos y términos, sin afirmar que los módulos sean adecuados.

## Demo académica

Guided tour / Visita guiada recorre ocho pasos de [abastecimiento](examples/supplies.dfd). Abrir la [variante incompleta](examples/supplies-incomplete.dfd) para revisar el balance. Exportar un grafo válido con Mermaid o ejecutar node apps/cli.mjs examples/supplies.dfd --mermaid context. Se conserva la vista semántica sin posiciones ni repeticiones gráficas. Caracteres especiales se codifican como ~HEX~ por punto Unicode. Ver [criterios](specs/008-demo/requirements.md).

[DFD notation / Simbología y fuentes](docs/research/notation.md) · SVG DeMarco/Yourdon · Mermaid approximate / aproximado.

## Historical A4 print experiment (superseded by shared ports)

Run `node benchmarks/a4.mjs` to build three offline previews in `out/`. Open `rings-50.html` at 100% and check the calibration line. With Playwright, Chromium and PyMuPDF installed, run `python tests/print_a4.py` to generate and check vector PDFs. Install the extra test dependency with `python -m pip install pymupdf`.

Each synthetic channel receives one reading and writes one sample. Odd channels forward an alert to the next channel. The renderer places each channel in a separate angular sector, using short IDs and a legend. At 50 channels the inner ring has very little clearance. This benchmark checks only this topology. It does not route arbitrary editor models or certify readability. The canonical editor remains unchanged as the default.

The **A4 / PDF** button previews the current editor drawing on a landscape sheet. It reports the estimated type size, crossings and possible abbreviations. Choose the browser PDF destination at 100% scale with headers disabled for a draft. The separate sector benchmark is not a general editor routing mode.

Run `node benchmarks/stress.mjs` to generate the dense counterexamples. Each event has two incoming signals, a store write and at least one process handoff. The benchmark verifies flow identity and reports crossings and the effective text size after fitting the canonical drawing. These cases are intentionally outside the supported paired-channel topology.

### Shared symbols and general ring preview

Load `examples/shared-station.dfd` and choose the preliminary view, then **A4 / Rings**. Nine processes write measurements. The final process reads the same store and sends a report back to the station. Both shared symbols have ten separate ports.

A single extra appearance is allowed only after failed merged layouts and a successful split. This is a bounded search. See [requirements](specs/009-a4/requirements.md), [design](specs/009-a4/design.md), [tasks](specs/009-a4/tasks.md), [decisions](specs/009-a4/decisions.md), [change history](specs/009-a4/changelog.md) and [test evidence](specs/009-a4/evidence.md).


Open `workbench.html`, load `examples/channels.dfd`, analyze the source, choose the preliminary view and select **A4 / Rings**. The editor fits external entities, processes and stores on three circles. A diagonal marks extra visual occurrences. The legend maps each code to an ID and a name or term. The existing A4 draft button retains the current editor geometry.

The search tries different process orders and arc widths, with seven lanes for process handoffs. Above 28 nodes it limits the search to one spread per strategy and no splits. It rejects candidates with geometric conflicts, inadequate clearance or more than 68 combined canonical nodes and flows in the legend (two columns of up to 34 rows). Long entries are checked in the preview. A rejected candidate does not imply that a different layout is impossible. Large paired-channel demos use a separate compact legend and cannot establish general capacity.

Run `python tests/ring_preview.py` with Playwright, Chromium and PyMuPDF after rebuilding. It checks the editor PDF and a separate renderer fixture with two process handoffs. Direct handoffs are tested outside the DSL event rules. The preview does not override model diagnostics.

### Reference capacity

The self-contained ring sheet uses one column for up to 34 entries and two for up to 68. Every entry must fit its column at the actual rendered width. These bounds do not guarantee that the geometry fits.

**A4 + external JSON** is experimental. Save the references from the preview and keep them with the PDF. This option prints one diagram sheet and requires a separate JSON file. It is not a self-contained submission or an academically certified format. Codes are scoped to the current view. Each node maps to its ID, kind and name. Each flow maps to its ID, source, target and term. The table does not replace the full data dictionary.

For rejected dense layouts, `node benchmarks/stress.mjs` reports overlapping symbol box pairs and preliminary centre-line intersections before routing. These counts do not measure final arrow crossings. No PDF is produced for rejected candidates.
