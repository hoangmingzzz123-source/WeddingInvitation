# Signature V7 · Photographic refresh
The new catalogue and invitation previews use 12 original, full-colour AI wedding shoots (48 optimized WebPs), directed and assigned for all 56 layouts. Each gallery stays in its own shoot rather than mixing fictional couples. Official invitations use only customer media; a draft with its own photos no longer mixes in demo stock.

The eight V6 concepts have full, 4:5 raster cover previews. The newspaper and receipt thumbnails are also refreshed in colour. The static previews are built from the live renderer's names, date, palette, matching photos and original raster ornament assets rather than generic standalone art. They are designed catalogue artwork (not browser screenshots); regenerate via scripts/catalogue-v7-cover-data.mjs and scripts/generate-catalogue-v7.py. The interactive quick view remains the actual renderer.

The homepage and Recommend list follow the exact nine editorial picks requested by the owner. The V7 entrance has one short native button with a style-specific symbol, soft halo, focus indication and reduced-motion support. Existing opening effects and music remain intact; silent quick view still does not auto-play.

V7 is a new presentation pin; V1–V6 handovers and styles stay intact. The V6 golden regression captures all 56 old official renders. Apply the optional migration 202612010006_signature_v7_default.sql only after the app is deployed to change the default for future handovers. Existing rows and immutable pins remain untouched. All media is local and the CSP is unchanged.

Release gate: npm run verify:release.
