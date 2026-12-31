# DFDForge

Model an information system as data flows, inspect each event boundary and prepare vector diagrams for a report. The standalone editor runs locally with no account, server or runtime installation.

**Start** by opening [workbench.html](workbench.html) in desktop Chrome. The first view shows how a branch receives an order. Switch between English and Spanish controls, edit the quoted source text and press Ctrl+Enter to analyze. Download the .dfd file with Ctrl+S before closing. [Guía en español](docs/inicio.md)

## Optional PDF edition

Open **DFDForge-PDF.html** from the separate build. Choose a validated named diagram, select **Insert into PDF** and load a trusted local file. Place the diagram on the selected source page or insert a new A4 sheet. Compare the original before downloading a new copy. The original editor remains dependency-free.

[Spanish PDF guide](docs/pdf.md) · [PDF checks and limitations](specs/011-pdf-editor/evidence.md)

To reproduce this optional build, use Node.js 24.19 or a compatible version. Run from the repository root after installing the verification tools below.

```sh
npm ci --ignore-scripts --omit=optional
npm run build:pdf
python tests/pdf_editor.py
python tests/pdf_matrix.py
```

The generated HTML lives in out/DFDForge-PDF.html. PDF.js renders pages and pdf-lib writes the copy. The HTML includes local libraries and license notices. No server or online account is required for use.

## Explore the models

| Model | Events | Preliminary flows | What to inspect |
| --- | ---: | ---: | --- |
| [Maintenance](examples/mantenimiento.dfd) | 3 | 14 | Incident intake through repair and reporting. Compare every level on A4. |
| [Purchasing](examples/compras.dfd) | 6 | 28 | Inspect a receipt against the order and inventory, then follow both updates. |
| [Library](examples/biblioteca.dfd) | 30 | 151 | Trace circulation, reservations and reporting across six groups. |

Use the event matrix, data and flow dictionaries, context, preliminary diagram, Figure 0, groups and detailed processes together. Review naming advice separately from structural errors. Module diagrams require declared responsibilities. These original models contain no operational records.

## Prepare a document

**A4 / Names** opens a single sheet. **Events PDF** prepares one sheet per event in declaration order. Allow the preview window, choose Print / Save PDF and use the preview orientation (usually A4 landscape) at 100% with no extra margins or browser headers. Check the preview on the target device.

The named layout passed 63 of 65 measured views on Windows. Two dense library views remain available for inspection but failed the named print check. Open the related group or event from the warning. The library warning also links to a separate six-page group book. Neither book replaces the failed overview. Coded diagrams, external JSON references and experimental layouts have separate limits. Inspect JSON for analysis data, SVG for artwork and Mermaid for an approximate rendering. Reopen the original .dfd to edit.

## Develop and verify

Use Node.js 22+ and Python 3.10+ in an isolated environment. Python packages support verification only.

```sh
node apps/build.mjs
node apps/cli.mjs examples/compras.dfd
node apps/cli.mjs examples/compras.dfd --mermaid event/recibir
node --test tests/*.test.mjs
python -m pip install "jsonschema>=4.18,<5" playwright "PyMuPDF>=1.24,<2"
python -m playwright install chromium
python tests/check.py
python tests/browser.py
python tests/ring_preview.py
python tests/business_browser.py
node benchmarks/library.mjs
python tests/library_scale.py
```

Set CHROMIUM to an installed Chromium executable to use that browser. The business test writes local PDFs, screenshots and a view matrix under out/business. Rebuild the standalone file after source changes.

## Larger systems

The library benchmark generates two additional editable .dfd files under out/business. Open biblioteca-40.dfd to include purchasing or biblioteca-50.dfd to add conservation. The 77- and 97-flow contexts print in portrait. The 40- and 50-page event books print in landscape. The full preliminaries and Figure 0 diagrams exceed both tested single-sheet profiles.

## Specification index

[Architecture](docs/architecture.md) · [Decisions](docs/adr/README.md) · [Notation](docs/research/notation.md) · [DSL grammar](specs/002-dsl/grammar.md)

| Scope | Specification files |
| --- | --- |
| 000-foundation | [design](specs/000-foundation/design.md) · [requirements](specs/000-foundation/requirements.md) · [tasks](specs/000-foundation/tasks.md) |
| 001-domain-model | [design](specs/001-domain-model/design.md) · [requirements](specs/001-domain-model/requirements.md) · [tasks](specs/001-domain-model/tasks.md) |
| 002-dsl | [grammar](specs/002-dsl/grammar.md) · [requirements](specs/002-dsl/requirements.md) |
| 005-views | [requirements](specs/005-views/requirements.md) |
| 006-web-editor | [requirements](specs/006-web-editor/requirements.md) |
| 007-design | [requirements](specs/007-design/requirements.md) |
| 008-demo | [requirements](specs/008-demo/requirements.md) |
| 009-a4 | [changelog](specs/009-a4/changelog.md) · [decisions](specs/009-a4/decisions.md) · [design](specs/009-a4/design.md) · [evidence](specs/009-a4/evidence.md) · [requirements](specs/009-a4/requirements.md) · [tasks](specs/009-a4/tasks.md) |
| 010-business | [changelog](specs/010-business/changelog.md) · [design](specs/010-business/design.md) · [evidence](specs/010-business/evidence.md) · [requirements](specs/010-business/requirements.md) · [tasks](specs/010-business/tasks.md) |
| 011-pdf-editor | [requirements](specs/011-pdf-editor/requirements.md) · [design](specs/011-pdf-editor/design.md) · [tasks](specs/011-pdf-editor/tasks.md) · [evidence](specs/011-pdf-editor/evidence.md) · [changelog](specs/011-pdf-editor/changelog.md) |
| 012-functional-branches | [requirements](specs/012-functional-branches/requirements.md) |

## Status

Functional preview for review. Human review of meaning and notation remains necessary. Layout search is bounded. There is no general guarantee of planarity, one-sheet fit or academic approval. See [acceptance evidence](specs/010-business/evidence.md), [printing criteria](specs/009-a4/requirements.md), [contributing](CONTRIBUTING.md) and [PDF assembly requirements](specs/011-pdf-editor/requirements.md).

Copyright 2026 Alejo Bewig. MIT is proposed pending approval.
