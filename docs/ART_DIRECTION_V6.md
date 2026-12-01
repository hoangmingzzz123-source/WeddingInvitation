# Signature V6 · Signature Experience

## Shipped on Update-UI
- V6.1: asset preparation builds responsive WebP thumbnails and release-scoped CSS. The home/catalog startup excludes release stylesheets. V2–V6 load only their pinned stylesheet, with required shared keyframes. ZIP receives the same selected CSS and packages new raster art and original V6 music locally. Existing CSP remains unchanged.
- V6.2: 12 independently staged entrances (lights, film, magazine, wax, sticker, locket, bloom, receipt, vinyl, stars, newspaper, pop-up), audio opt-in on the primary button and silent skip, replay, quick guest info, deferred map, RSVP-to-wishes when available. Motion respects reduced-motion settings. Music resumes after video only if it was playing and the visitor has not opted out.
- V6.3: Vellum & Pearl, The Embossed Atelier, Vietnamese Silk Brocade, Our Place. All four are Recommend and occupy four of the nine home features.
- V6.4: Moonlit Chrome, Pressed Flower Diary, Love in Six Scenes, The Love Trail. All eight concepts have independent opening/cover compositions, original AI raster stationery, accessible no-image fallback for customer photography and CSS-only motion. The Our Place and Love Trail illustrations are explicitly generic artwork, not directions or a rendition of a customer venue.
- V6.5: palette/effect filters, accent-insensitive search, three-result advisor, two/three-card compare, silent live opening in quick view (rather than loading MP4 per card). Admin preflight checks dates, missing names/addresses, QR, media URLs, pin state and long copy; optional image dimension inspection. Widths 360/430/1024 in real same-origin frames compare an existing saved preview with the official link.

## Assets and analytics
The artwork is original, separate PNG source under src/asset/signature-v6. npm run prepare:signature creates optimized WebP, CSS, and self-contained audio files. The five instrumental loops are original note sequences synthesized by scripts/signature-v6-audio.mjs (no third-party samples). Existing legacy tracks are unchanged. The optional analytics events contain template IDs, tier, filters, and counts only—no guest/customer information. Admin only reports records and saved demos it actually has; aggregate browser analytics requires a configured analytics destination.

## Release and version safety
Run npm run verify:release. Vercel executes build, the template tests and the mocked public workflows. Check V6 visually on small iOS and Zalo/Facebook webviews before production promotion; automated render tests do not replace real-device visual checks.

Once V6 is deployed to production, the optional migration 202612010005_signature_v6_default.sql sets the DB default only for future handovers. Existing version/template pins remain unchanged. Brand-new V6-only templates require the version-pinning schema before an official link can be created; the server writes V6 on that new row explicitly. No existing pins are upgraded automatically. Keep app/static-asset origin aligned for ZIP export.
