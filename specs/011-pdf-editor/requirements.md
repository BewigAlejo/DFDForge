# PDF assembly | second functional preview

Status: implemented as a separate offline build from the tested first preview. Review remains open for advanced documents.

As a report author, I want to place an existing DFD on a specific page of a document I own and save a new PDF without changing the original.

- PDF01. Load a local PDF with page thumbnails and explicit one-based selection. Keep bytes local by default. Never overwrite the input.
- PDF02. Preview the selected page at its true crop, size, orientation and rotation. Position, scale and rotate a diagram with exact page coordinates. Prefer vector lines, selectable text and sharp print output. Warn before clipping.
- PDF03. Optionally insert a dedicated A4 diagram sheet before or after a page. Reorder pages, undo and redo actions, retaining the intended page identity through reordering.
- PDF04. Export an independent PDF. Preserve original text, graphics and unaffected page contents and geometry. Show any unsupported features or fidelity loss before export. Reject unsupported encrypted, signed or malformed inputs safely until explicit handling exists.
- PDF05. Test multipage documents with mixed sizes, crop boxes, portrait and landscape, rotated pages, first/middle/last placement, insertion and undo. Verify source bytes unchanged, page count and order, selectable text, vector content, print scale, visual differences outside the requested region and absence of network uploads.

Use original interaction design and assets. No third-party interface or branding is part of the product.

## First integration

PDF06. Keep the dependency-free editor unchanged. Build a separate offline HTML from the same editor with pinned PDF.js for rendering and pdf-lib for writing. Require a passing named sheet. Show page thumbnails, exact target, size, offsets from visible top left and clockwise rotation. Render the actual proposed bytes before enabling download. Block stale, unsupported and clipped output. Preserve the original. Test mixed pages, crop offsets, page rotation, untouched page pixels, selectable text, diagram vectors, undo and offline operation. Keep unsupported extras explicit.

PDF07. Support dragging the placed diagram, direct input and centring by click. Indicate the printed type size and warn below 9 pt. Make page order and undo visible. Explicitly block external network requests in the PDF build. Test malformed input, crop overflow, repeated sessions and a small viewport.

PDF08. Compare the original visible page with the proposed copy and warn when the DFD's enclosing rectangle may hide existing text. Keep the preview and output distinct. State that raster and arbitrary graphic overlap still needs visual review.
