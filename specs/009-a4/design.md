# A4-09 | Shared symbols

As a diagram reader, I need to follow several arrows into the same store without mentally reconstructing repeated records. A canonical ID identifies one model object. An occurrence is its drawing. A port is one route endpoint, never a new model object.

1. In packages/rings.mjs, search the canonical graph first. Sort processes by shared neighbours and handoffs. Fit an arc of the process ring between the outer terminals and the inner stores. Sort independent ports by opposite endpoint. Keep direction and occurrence IDs throughout.
2. Use the existing box, segment and text checks. Consider a bounded split only for a failing layout. Suppress an unnecessary copy whenever a merged candidate passes. A failure is evidence about the search, not mathematical impossibility.
3. Keep apps/web/editor.mjs as the user entry point and regenerate workbench.html with apps/build.mjs. Verify diagram and exported reference identities separately. Reject print failures and leave the canonical model unchanged.
4. Limit this increment to ring previews. Earlier sector benchmarks are historical controls. Mixed direct handoffs remain renderer fixtures, not additions to DSL semantics.

Risks include port crowding, crossed shafts and loss of label identity. Revert the feature commit to restore the previous search. Keep prior diagrams and course materials private.

The named arc layout, caption checks and event-book policy are defined in [business design](../010-business/design.md).
