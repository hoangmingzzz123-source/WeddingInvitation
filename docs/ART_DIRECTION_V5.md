# Signature V5 — Refined design

V5 changes the presentation of new previews and future handovers, not their
photos, sections, tier, RSVP, gift-account data or interactions. Existing V1–V4
pins keep their own markup and scoped CSS. V4 golden fingerprints and hashes of
both frozen V4 stylesheets were captured from the released commit.

## Design rules
- Each of the 48 layouts has an explicit artwork plan in RefinedChapters.tsx.
  A small raster image shares the kicker row only where it tells the story.
  Cinema / editorial / modern layouts prioritise type. Little Big Day and
  Garden Ballad retain context-specific existing raster artwork (including
  their illustrated ceremony and timeline). Destination illustrations can
  appear by the venue. Album, video, gifts and RSVP have text-only headings.
- Opening artwork stays; unnecessary duplicates on covers and velvet event
  cards are removed. No new images or decorative vector drawings are needed.
- A single chapter order follows actual rendered sections including optional
  video, gift, guest details, the demo special timeline and hidden sections.
  Story headings have a separate subtitle and use the actual text column width.
- The map caption, place, key labels, calendar, form hints and cover eyebrows
  use readable paired tokens rather than low-contrast decorative accent.
- Footer groups an optional small illustration with names, leaving three
  flexible items. Reduced-motion handling and existing chapter animations
  are retained. The V5 CSS is release-scoped.

## Verification / rollout
Run npm run build, npm run test:templates and npm run test:workflows.
The new test covers 48 layouts, 528 optional-section/visibility combinations,
48 static export renders, artwork counts, contiguous numbers, and palette
contrast. Older render and CSS tests also run.

When this release is deployed to production, apply migration
202612010004_signature_v5_default.sql after the pinning migration. It sets the
default for future publications only; existing pins are not updated.
