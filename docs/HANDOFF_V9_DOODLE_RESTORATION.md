# Little Big Day and Love Receipt
2026-12-02 · Base Update-UI: 3a8ff9cad63261827633e102a8400e7aadcdc6c3

## Diagnosis
- SignatureDemos.tsx disables `illustratedDemo` for photo-refresh releases; CollectionCover.tsx consequently chose the photograph instead of the original illustrated couple.
- SignatureEntrance.tsx V9 rendered a photograph in its scrapbook card; its small ring and bouquet raster details did not restore the couple.

- V9 Love Receipt started with the print card translated by only 43% of its height. The photo was already visible before the feed.

## Delivered
- New immutable presentation pin `signature-v9.1` for both refinements.
- Little Big Day only: reuse the original `public/images/releases/signature-v2/doodle-couple.webp` illustration as the primary subject on the opening scene and opened cover. Keep the user/demo photograph as a small Polaroid, preserving the customer-selected focal point on the opened cover. No added vector drawing or photo substituted for a customer with no photo.
- Keep scrapbook/fan choreography, single opening button, music and other chapters unchanged. Version-scoped CSS maintains the original cream/burgundy paper style and responsive photo proportions.
- Love Receipt: conceal the photograph behind the slot, start the printer indicator, progressively feed the paper for the 2.88-second reveal, then open the invitation. The new entrance owns its timer and passes control back to the existing invitation renderer.
- The V1–V9 regression tests verify the published render and style fingerprints.

## Verification
- `npm run verify:release`: passed build, typecheck, assets, template and workflow tests.
- Captured 56 official V9 markup fingerprints and the V9 stylesheet hash before the change, then verified all match. Existing V1–V8 regressions also pass.
- New checks verify original raster artwork in gate, opened cover, studio and ZIP; customer photo/focal-point retention, no placeholder photography for an official invitation without images, and V9 pin stability.
- Browser screenshots could not be verified because the local Chromium executable is missing. The suite checks responsive CSS, rendering and old version fingerprints.

## Rollout
- Demo/Studio use the new pin after the Update-UI deployment.
- For future new handovers, apply `supabase/migrations/202612010010_signature_v9_1_default.sql` **after** deploying the renderer. It only changes the default for new inserts, and does not migrate or rewrite existing invitations. No live DB changes executed here.
