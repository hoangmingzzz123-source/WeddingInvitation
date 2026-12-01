# Signature V9 — cinematic and stationery opening scenes
2026-12-01 · base Update-UI 237d3e8c574b5ebb797fa4341bd28df72c0b53f1

## Diagnosis
- InvitationOpening.tsx previously branched to SignatureExperienceGate for only 20 layouts in signatureExperience.ts. Other 36 layouts reused 18 openingStyles and common single-card exit. Existing enhanced movements were typically 650–950 ms and only one object appeared to move.
- The previous opening controls were reduced to one short button as requested, but many closed scenes lacked tangible material or reveal choreography.

## V9 solution
- New version `signature-v9`, separate from existing published pins. 56 explicit design profiles in src/data/signatureEntrance.ts, 37 physical mechanisms, 91 named timelines. Each profile specifies concept/edition, material, format, duration 1.40–1.84s. Catalogue badges, comparison and search reflect the new opening type through a display-only helper; the original catalogue record data stays untouched.
- SignatureEntrance.tsx combines the actual couple portrait, an optional second customer photo, raster artwork, paper/fabric/metal layers, stamps, and stage details. No substitutes from sample wedding photography on official cards. Respect customer focal point. One button; no redundant skip text; native keyboard/focus support, music on explicit tap; quick-view silent.
- Examples: Sealed with Love (wax seal releases → flap rotates → card rises); Wedding Journal (book spine → page turn → inside photo); Love on a Roll (printer anchored above stepped receipt feed + barcode); Little Big Day (hand-drawn raster stickers + photo fan); Afterglow (dark theatre curtains, staged frame counters); Hỷ Sự Đỏ Son (unroll paper); Vietnamese silk (brocade doors); Love Gazette (two newspaper folds); vinyl, locket hinge, popup, passport stamp, trail path, chrome light, crystal/orbit, typography, floral petals.
- CSS in src/styles/invitation-entrance-v9.css; separate V9 release CSS extends earlier V8 rules. ~10 KiB additional gzip for V9 only. Responsive container + viewport rules, short finite animations; reduced motion opens instantly; existing click effects, media, chapter motion and static ZIP retained.

## Pin and deployment
- V1–V8 remain unchanged. Existing V8 official render and stylesheet fingerprints were captured independently from previous commit 237d3e8; all 56 match in scripts/check-signature-v9.mjs. Older golden checks pass.
- Public template demos and Studio preview default V9 immediately upon deployment. Existing official links continue their pinned version. To make newly published built-in invitations default to V9 consistently, run `supabase/migrations/202612010009_signature_v9_default.sql` after deploying V9-capable app. It only changes the default for new inserts (no update to existing rows); no migration executed. Do not change pin on old orders.
- Build/test `npm run verify:release` PASS (all 56 demo/Studio/export, V1–V8 regressions, V9 animation/asset checks, RSVP, pricing, workflows). Node runtime unchanged. Local visual browser could not reach local preview (connection refused), so real-device smoke test remains pending.

## User preview checklist
- Open /demo/sealed-with-love, /demo/love-on-a-roll, /demo/the-wedding-journal, /demo/little-big-day, /demo/afterglow-premiere, /demo/hy-su-do-son, /demo/the-love-gazette, /demo/cherry-disco, /demo/velvet-nocturne, /demo/the-love-trail.
- Test tap → motion → reveal content on 390px/iPhone and desktop, long names, no horizontal overflow, one audio gesture, reduced motion, click effect after opening, replay. Compare an already-published V8 link before/after deployment.
- Continue V9.1 real-device audit and V9.2 Studio snapshot architecture afterward.
