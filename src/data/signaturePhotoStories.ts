import { getStudioEdition } from './studioEditions';
import type { DesignFamily, TemplateDesign } from './templateDesigns';

/** Original full-colour fictional wedding shoots for the catalogue (V7 only).
 * Keep a single coherent fictional couple, attire and venue across each gallery.
 * A customer invitation never falls back to these photographs. */
export const signaturePhotoThemes = ['heritage','editorial','garden','cinema','playful','destination','romantic','modern','newspaper','nostalgia','silk','pearl'] as const;
export type SignaturePhotoTheme = typeof signaturePhotoThemes[number];
const familyTheme:Record<DesignFamily,SignaturePhotoTheme> = {
  editorial:'editorial',heritage:'heritage',botanical:'garden',cinema:'cinema',
  modern:'modern',romantic:'romantic',playful:'playful',destination:'destination',
};
// Each layout takes a deliberate thematic direction; offsets vary each cover
// without intermixing unrelated couples within the same invitation.
const choices:Record<string,readonly [SignaturePhotoTheme,number]> = {
  'sen-ngoc':['heritage',2], 'hy-su-do-son':['silk',0], 'pho-hoi':['nostalgia',2],
  'verdant-veil':['garden',1], 'tui-minh-cuoi-roi':['playful',0],
  'luxury-gold-cinematic':['cinema',1], 'luxury-gold-frame':['pearl',1], 'vintage-film':['nostalgia',0],
  'art-deco-royal':['garden',0], 'romantic-watercolor':['romantic',0], 'cinematic-love-story':['cinema',2],
  'song-hy-contemporary':['heritage',0], 'riviera-blue':['destination',0], 'hoa-moc-editorial':['garden',2],
  'summer-postcard':['destination',1], 'bloom-crystal-3d':['pearl',2], 'bloom-crystal-3d-basic':['modern',2],
  'modern-dark-blue':['modern',1], 'minimal-elegant':['editorial',0], 'minimal-elegant-basic':['pearl',0],
  'minimal-slide-clean':['editorial',3], 'tropical-sunset':['destination',2], 'classic-minimalist':['editorial',1],
  'blush-floral':['romantic',1], 'soft-fade-floral':['romantic',2], 'vietnamese-traditional':['silk',1],
  'vintage-grain':['nostalgia',1], 'green-elegance':['garden',3], 'art-deco-royal-basic':['editorial',2],
  'rose-storybook-219k':['romantic',3], 'vietnamese-traditional-219k':['heritage',3], 'burgundy-cinema-219k':['cinema',3],
  'letterpress-atelier':['pearl',3], 'ribbon-reverie':['romantic',1], 'cobalt-type-club':['modern',3],
  'cherry-disco':['playful',3], 'lunar-promise':['modern',0], 'silk-noir-editorial':['editorial',1],
  'the-wedding-journal':['editorial',2], 'sealed-with-love':['pearl',0], 'little-memories':['nostalgia',3],
  'afterglow-premiere':['cinema',0], 'the-love-gazette':['newspaper',0], 'paper-garden-popup':['romantic',2],
  'little-big-day':['playful',1], 'velvet-nocturne':['cinema',1], 'love-on-a-roll':['newspaper',1],
  'garden-ballad':['garden',1], 'vellum-pearl':['pearl',0], 'embossed-atelier':['editorial',0],
  'vietnamese-silk-brocade':['silk',2], 'our-place':['garden',0], 'moonlit-chrome':['modern',0],
  'pressed-flower-diary':['romantic',3], 'love-in-six-scenes':['cinema',2], 'the-love-trail':['destination',3],
};
export const signaturePhotoStoryIds = Object.keys(choices);
export function signaturePhotoStory(id:string, design:TemplateDesign) {
  const edition = getStudioEdition(id);
  if (edition && design.cover) {
    return { hero: design.cover, gallery: [`/images/studio-editions/${id}-details.webp`, `/images/studio-editions/${id}-venue.webp`], theme: familyTheme[design.family] };
  }
  const [theme,offset]=choices[id]??[familyTheme[design.family],design.photoOffset];
  const pictures=Array.from({length:4},(_,i)=>`/images/signature-v7/photos/${theme}-${(offset+i)%4}.webp`);
  const [hero,...gallery]=pictures;
  return {hero,gallery,theme};
}
