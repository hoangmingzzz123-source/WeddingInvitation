# Collection refresh · 2026/2027

This release keeps all 32 existing template IDs and adds six original concepts.
All 38 internal routes use an explicit design profile instead of routing multiple
templates through the same visual fallback. The functional invitation shell
(RSVP, family-side links, venue, guestbook, QR, admin Studio and export) remains
shared so fixes apply consistently.

## Research and design direction
- [Paperless Post: Wedding invitation trends for 2026](https://www.paperlesspost.com/blog/wedding-invitation-design-trends/) — neutral greenery, scribble-style illustrations, lace, monograms, contemporary typography, and embossing.
- [Photobox: 2026 wedding trends](https://www.photobox.co.uk/blog/special-occasions/2026-wedding-trends-design) — oversized typography and editorial, quiet-luxury compositions.
- [Luxury Weddings UK: 2026/2027 wedding stationery trends](https://www.luxuryweddings.co.uk/wedding-inspiration/10-beautiful-wedding-stationery-trends-for-20262027) — story-focused designs, personalised motifs, and cohesive event branding.

These references inform the original design directions, not copies of other
websites or templates. Existing repository-owned illustrative photography (generated photos and
stock assets with source records) is used with a unique cover for each template; published invitations continue to accept customer
photos.

| New concept | Direction | Signature interaction |
| --- | --- | --- |
| Letterpress Atelier | Monogram and tactile ivory paper | Open the folded invitation |
| Ribbon Reverie | Lace and ribbon | Open the letter; subtle floating ribbon |
| Cobalt Type Club | Graphic editorial / cobalt & yellow | Animated typography, modular image composition |
| Cherry Disco | Retro vinyl and cherry tones | Rotating decorative record |
| Lunar Promise | Celestial navy and silver | Orbital frame, softly breathing stars |
| Silk Noir Editorial | Black-and-white fashion magazine | Image reveal, paired portraits |

## Curated selection
The top nine designs appear on the homepage; all 11 selected designs receive
a Recommend label. Recipes are ranked by visual distinctiveness, contrast,
mobile readability, interaction, and a balance between design families.
The catalog includes six New labels and an independent Recommend filter plus
eight style groups.

## Implementation
- One unique cover layout for each of the 38 stable IDs.
- Ten motion families, seven gallery treatments, and eight design families.
- The original-template typography option preserves each selected design in
  Studio and admin; explicit font/color customizations remain available.
- Cover assets are screenshots of actual opened demo covers, not generic
  wedding photographs. The original photo assets are stored as normal Git
  blobs for standard CI/Vercel checkout compatibility.
- Decorative motion respects reduced-motion preferences. Static ZIP export
  renders the open, readable version; scroll entrance effects do not hide
  content in exported files.

Run `npm run check:assets`, `npm run typecheck` and `npm run build`.
