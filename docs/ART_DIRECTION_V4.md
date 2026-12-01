# Signature V4 — raster artwork and accessible contrast

- The default design for new previews and exports is signature-v4. Existing
  signature-v1, signature-v2 and signature-v3 invitations continue to render
  their pinned version. The V3 golden manifest captures all 48 official renders
  before these changes.
- Use generated, transparent WebP artwork, not decorative SVG medallions.
  The 46 remaining layouts get their own raster motif, with extra variants for
  Velvet Nocturne and Love on a Roll. Little Big Day and Garden Ballad retain
  their original generated image collections without additional vector badges.
- Chapter, ceremony, opening and gallery art is smaller and lazy-loaded where
  appropriate; customer photos, albums, QR codes and functionality are preserved.
- Event cards, RSVP labels/choices/buttons and notices use contrasting paper/ink
  tokens. Existing material-specific layout and one-shot motion remain.
- Static ZIP export packages all referenced V2 or V4 illustrations in art/.
- Run npm run build, npm run test:templates and npm run test:workflows.
- After deployment, apply 202612010003_signature_v4_default.sql in Supabase if
  version pinning has been installed. It changes only the default for newly
  published invitations; never change the pins of existing rows.
