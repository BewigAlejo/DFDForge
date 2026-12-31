# PDF edition | verification record

Base checkout b14d3a4, Windows, Node.js 24.19 and local Chrome controlled through Playwright. All source PDFs were created for these tests. Test artifacts remain under out/assembly.

| Criteria | Evidence | Result |
| --- | --- | --- |
| PDF01, PDF06 | tests/pdf_editor.py opens the built HTML offline, selects four thumbnails and numbered pages, checks for HTTP requests, closes and reopens in a 375 px viewport | Passed |
| PDF02 | Place a named receipt DFD on source pages 1–4. Exercise 0°, 90°, 180° and 270° source rotations, a cropped page, exact coordinates, a 20° diagram rotation and dragging | Passed |
| PDF03 | Reorder the selected page, undo, redo, insert A4 before and after the target. Compare the unaffected pages with their original indices | Passed |
| PDF04–05 | Compare source digest, page dimensions, crop, orientation, extracted text and rendered pixels. Verify vector drawing objects, named flows and selectable text. Reject encrypted, form and invalid examples | Passed for the tested inputs |
| PDF07–08 | Prevent output on clipping, warn about text coverage, toggle the original and verify stale source protection. Check a reserved report area with a heading and footer | Passed |
| PDF06 | tests/pdf_matrix.py inserts all 63 printable business projections into individual two-page copies. Check output text, vector objects, page count, original text, word-box overlaps and margins | Passed, 9.213 pt minimum and 10.00 mm minimum clearance |

The matrix covers 9 maintenance, 14 purchasing and 40 library sheets. The two rejected library overviews remain disabled. Input at reduced scale may have smaller text and receives a warning. No guarantee is made for arbitrary user documents.

## Corrections and residual risk

PDF-specific Helvetica metrics initially caused overlapping extraction boxes in a multiline purchasing label. Recentring the lines fixed the issue. Rounded stroke joins removed excessive path extents on the two maintenance copy marks. Retesting the complete matrix found zero word-box collisions and no missing flow captions.

npm ci with ignored lifecycle scripts and omitted optional packages succeeded. npm audit reported zero known vulnerabilities in the installed dependency set at verification time. This does not establish complete parser safety. The PDF build can use a local fallback worker. Large files, uncommon fonts, complex images, additional browsers, assistive technology and physical print remain outside the tested sample. CI configuration was updated. Hosted CI was not verified.

See the [design](design.md), [requirements](requirements.md) and [user guide](../../docs/pdf.md).
