# Proposed decision · Local-first web editor

**Status** Proposed after PDF assembly and functional branch colours. No migration, hosting or dependency adoption is authorized by this record.

## Boundaries

- Retain the JavaScript engine and regression suite. Introduce TypeScript incrementally where typed interfaces improve reliability. Keep compilation, validation, projections and routing independent of the UI.
- Build a modular editor with React, TypeScript and Vite. Use responsive, keyboard-accessible CSS with visible focus, high contrast, zoom and reduced-motion support.
- Keep native SVG and DFDForge geometry authoritative for preview and vector export. Mermaid remains an optional interchange format.
- Isolate PDF handling behind an adapter. Prefer PDF.js for rendering and evaluate pdf-lib for vector placement and page insertion. Before adoption, review licenses, maintenance, vulnerabilities and handling of rotations, page boxes, encryption, signatures and forms. Detect unsafe edits and preserve the original. Confirm text, graphics and page fidelity against the [PDF requirements](../../specs/011-pdf-editor/requirements.md).
- Use Web Workers for analysis, routing and PDF work. Cancel obsolete tasks and prevent stale results from replacing newer edits. Measure response time, peak memory and large-file performance.
- Keep project persistence separate in IndexedDB with versioned migrations, explicit deletion, storage-limit diagnostics and portable JSON and DSL export. Offer optional PWA caching of application resources. Keep document contents outside the asset cache.
- Process DFDs and PDFs locally. No document uploads, remote database, sign-in or application backend in the initial design. Bundle assets locally. Static hosting such as GitHub Pages requires a separate publication decision.

## Validation before release

Use Node.js and npm for builds. Preserve existing model, geometry, print and offline checks. Extend Playwright and GitHub Actions with worker cancellation, IndexedDB migration and recovery, cross-browser accessibility, offline reload, request inspection and PDF fidelity tests. Verify that neither model content nor PDF data leaves the device. Compare performance and vector output with the standalone baseline. Review third-party dependencies and licenses before pinning versions.

Keep the current standalone application usable throughout any migration. Reconsider the proposal if privacy, accessibility, performance or export fidelity regress.
