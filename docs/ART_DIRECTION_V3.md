# Wedding MP – art direction V3

## Review and version boundary

All 48 internal designs have an original hand-authored, two-layer SVG drawing, themed opening caption/action, art material, motion vocabulary and duration. The artwork is applied to the opening, cover, core chapter headers, ceremony/reception cards, story, album, video, gifts, wishes, location, RSVP and closing. Four previously illustrated designs retain their existing versioned raster illustrations; V3 adds their own compact signature marks. Guest photographs, font/theme overrides, accessibility and form semantics remain intact.

The palette is inherited from the actual design/customer theme. No external artwork downloads, extra animation library or new proprietary assets are required. SVGs are code-native, so static ZIPs also retain the drawings. Motion is viewport-triggered, one-shot, and respects reduced-motion preferences.

V1 and V2 remain pinned. The original V2 stylesheet is untouched; the V3 base is a scoped copy. V3-specific styles are scoped to the V3 root. The catalogue previews the latest version. For new handovers, apply the additive default migration `202612010002_signature_v3_default.sql` **only after deployment of the app supporting V3**, and after the initial migration `202612010001_pin_invitation_presentation.sql` has been applied. Existing rows are not updated.

## Tests

- Build, TypeScript, media asset checks, all 48 demo/studio/export routes.
- Golden SSR comparison against the 48 V1 + 48 V2 render fixtures; hash of V2 CSS.
- V3 validation of all 48 unique SVGs via actual Sharp rasterization; 17 material directions, 13 motion vocabularies.
- Mocked API checks for pinned V1/V2/V3, guest links, photo references and live submissions.
- Browser-level visual screenshots on real mobile hardware and SQL migration validation on Supabase production remain separate verification steps.

Use `npm run test:templates` and `npm run test:workflows`. To review the full artwork board, run `node scripts/check-artwork-v3.mjs --preview` (writes a temporary contact sheet).
