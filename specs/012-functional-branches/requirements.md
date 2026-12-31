# Functional branch colours | version 3 or 4 roadmap

Proposed after the core editor and PDF assembly are functional. No implementation in this increment.

## Rationale

The behaviour model notes, physical pages 23–28, describe nivelación ascendente, grouping related responses (respuestas relacionadas) and hiding data stores (ocultar depósitos de datos) internal to the resulting process. An external consumer prevents treating a shared store as internal. Figure 0 abstracts the preliminary model. The Miller guideline of 7 ± 2 suggests five to nine top-level processes. Review the purpose of each root and explain exceptions instead of manufacturing groups to meet a count. Persistent branch colours are a proposed product feature.

## Acceptance criteria

- BR01. Assign an enduring branch identifier, purpose and configurable colour to each Figure 0 root. Keep identity independent of display number, name and order. Record the reason for grouping.
- BR02. During nivelación descendente, inherit the root identity and colour down to atomic processes. Show a legend, ancestor path and navigable links in both directions. Preserve hierarchical numbers.
- BR03. Keep shared stores and terminators neutral. Do not infer exclusive ownership. Colour and visual copies must not affect canonical identities, flow direction, dictionary entries or balance.
- BR04. Preview reassignment on regrouping. Retain unaffected branches and require an explicit decision when splitting or merging roots. Support undo and source round trips.
- BR05. Pair colour with readable numbers and text labels. Check contrast, colour vision deficiencies, grayscale and A4 print. Retain the same legend and branch mapping in the editor, SVG and PDF. Preserve structural identifiers in machine-readable exports.

Test deep expansions, renaming, reordering, regrouping, shared stores with external consumers, hidden internal stores, export and reimport, monochrome printing and comparison of the original directed flow multiset.
