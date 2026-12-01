# Handoff — Admin runtime, music, Receipt and pricing
2026-12-01 · branch Update-UI · parent 64de2c3a0cb6fd6e3ff8e59337d11f465b18d6dd

## Incident evidence and fix
- Public Vercel endpoint POST /api/customer-media?action=templates (without credentials) returned HTTP 500 FUNCTION_INVOCATION_FAILED; it should return JSON 401. Build success is not runtime success.
- src/data/presentationVersions.ts had an extensionless runtime import and a JSON import without attributes. Node 24 direct emitted-JS import reproduced ERR_MODULE_NOT_FOUND; fixed explicit .js and JSON import attribute. New scripts/check-node-runtime.mjs verifies Node ESM cold import and unauthorized JSON 401. Private Vercel runtime log was unavailable; verify production after deployment.
- src/components/admin/AdminPages.tsx previously coupled optional ZIP template fetch with auth/core customer data, clearing the entire auth session on any error. Now core loading is independent of optional ZIP library; only explicitly unauthorized/forbidden core errors clear session. No CSP/auth weakening.

## Music and Receipt
- Only Lễ Đường and Gói Con Tim Làm Quà in the built-in library/defaults; stop generation and publishing of the five synthetic WAV loops; old saved explicit custom MP3 configurations remain supported for compatibility, no new custom choice offered. ZIP packages selected built-in MP3. Historical V6/V7 goldens are checked after substituting only the retired audio URL.
- Receipt (love-on-a-roll) V8 mobile CSS explicitly places the printer in the first row and receipt artwork in the second. After opening, printer joins the receipt header's normal flow rather than absolute overlapping. Older pinned CSS stays untouched.
- Local Chromium executable unavailable; mobile visual smoke test remains pending.

## Pricing
- Admin > Giá & khuyến mãi: three independent original/sale prices, common percentage, uniform sale, reset; confirmation and optimistic row version. Public price display in homepage packages, comparison, gallery/cards and preview, editor, request form. Stable tier IDs and order quote/payment data unchanged. Uniform sale cannot exceed smallest original.
- **Required**: manually execute supabase/migrations/202612010008_site_package_prices.sql in the authorized Supabase project. Creates one singleton catalogue row, no existing customer table updates; public SELECT and authenticated admin-only UPDATE with column grants/RLS, no client INSERT/DELETE. No migration applied during development. Missing table: storefront keeps default prices, Admin shows activation message.
- Verify as admin: set Basic 109000 -> 89000, then reload public website in a separate session; check price with strikethrough original. Set common % and uniform 99000; test reset and invalid sale; check existing order quotes unchanged. Restore desired prices after test.
- Build and automated tests: npm run verify:release PASS incl. Node ESM, 56 templates, old goldens except intentionally retired music, guest workflow and pricing logic/RLS source check. No real DB integration or production promotion. Check Vercel Preview runtime and mobile 390px before release.
