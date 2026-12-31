# PDF assembly | version 2 roadmap

Status: proposed after the first functional release. No implementation or dependency selection in this increment.

As a report author, I want to place an existing DFD on a specific page of a document I own and save a new PDF without changing the original.

- PDF01. Load a local PDF with page thumbnails and explicit one-based selection. Keep bytes local by default. Never overwrite the input.
- PDF02. Preview the selected page at its true crop, size, orientation and rotation. Position, scale and rotate a diagram with exact page coordinates. Prefer vector lines, selectable text and sharp print output. Warn before clipping.
- PDF03. Optionally insert a dedicated A4 diagram sheet before or after a page. Reorder pages, undo and redo actions, retaining the intended page identity through reordering.
- PDF04. Export an independent PDF. Preserve original text, graphics and unaffected page contents and geometry. Show any unsupported features or fidelity loss before export. Reject unsupported encrypted, signed or malformed inputs safely until explicit handling exists.
- PDF05. Test multipage documents with mixed sizes, crop boxes, portrait and landscape, rotated pages, first/middle/last placement, insertion and undo. Verify source bytes unchanged, page count and order, selectable text, vector content, print scale, visual differences outside the requested region and absence of network uploads.

Use original interaction design and assets. No third-party interface or branding is part of the product.
