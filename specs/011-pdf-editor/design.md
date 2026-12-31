# Optional offline assembly

Build the dependency-free editor first. The PDF build adds a dialog at the named-sheet boundary and embeds three locked JavaScript assets plus their notices. Dynamic imports read only bundled blobs. A content security policy disables external connections, remote scripts, remote images and form submission. Chrome can use PDF.js's local fallback worker in a file URL. Expect delays on large documents. This design does not depend on a server.

PDF.js 6.5.438 (Apache-2.0) reads the visible crop, rotations and page text. pdf-lib 1.17.1 (MIT) writes the copy. Its older stable release and lack of universal format preservation warrant a limited support profile. Keep both dependencies optional and pinned. Audit new versions and regenerate evidence before changing the lockfile. Do not redistribute submitted documents or upload them for analysis.

## Geometry and state

Use one-based original identities and a separate output order. Reordering changes the permutation and preserves the selected identity. A dedicated sheet is inserted relative to that identity. Undo and redo store the permutation, mode, target and placement, with a maximum of 40 undo steps. Close clears the document state.

The visible page uses millimetres from its top left. Apply the requested scale and clockwise rotation around the centre, then map three basis points through the inverse PDF.js viewport transformation. Write the local affine matrix once and convert only the known named SVG primitives to paths, text and geometric shapes. Use standard Helvetica faces and additional line spacing for multiline runs. Preserve the white backing. Never execute uploaded SVG markup.

Reject out-of-bounds corners. Warn about reduced type and possible content coverage. Compare existing extractable text extents conservatively with the rotated diagram's axis-aligned box. Final visual review is necessary. Render the actual proposed output bytes and revoke the previous download when input changes. Version counters prevent late renders from replacing newer results.

## Supported inputs

Trusted simple PDFs up to 20 MB and 60 pages, default user units, visible dimensions from 72 to 5000 points and quarter-turn page rotations. One placement per operation. Encrypted documents, forms, signatures and common active-content structures are rejected. This structural check is not a hostile-file sandbox. No commitment is made for complex scripts, links after page moves, unusual codecs, PDF/A, tags or archival fidelity. Rewriting can change internal object layout. The original file remains untouched.
