import { createContext, useContext } from 'react';
import type { DesignLayout, TemplateDesign } from '../../data/templateDesigns';
import { RasterArtwork, type ArtMotif } from './InvitationIllustrations';

/** An intentional, finite set of illustration placements for each layout.
 * Functional chapters (album, film, gifts, RSVP) never need an extra picture. */
type ArtChapter = 'story' | 'signature-events-title' | 'wish-title' | 'venue' | 'end';
const artPlans: Record<DesignLayout, readonly ArtChapter[]> = {
  arch:['story'], scroll:['signature-events-title'], seal:['signature-events-title'], lacquer:['signature-events-title'], porcelain:['story'],
  letterbox:['end'], filmstrip:['end'], poster:['end'], screen:['end'], premiere:['end'],
  frame:['end'], classic:[], crest:['story'], monogram:['end'], magazine:[], 'cover-issue':[], newsprint:[], type:[], folded:['story'],
  grid:[], kinetic:[], slide:[], crystal:['story'], orb:['end'], celestial:['story'], 'receipt-roll':[],
  bleed:['story'], split:['story'], garden:['story'], leaf:['signature-events-title'], 'garden-ballroom':['story','wish-title','end'],
  watercolor:['story'], ribbon:['signature-events-title'], diptych:['signature-events-title'], lace:['story'], storybook:['story'],
  'wax-letter':['story'], 'popup-theatre':['story'], 'velvet-locket':['story','end'],
  collage:['wish-title'], polaroid:['end'], vinyl:['wish-title'], 'memory-journal':['story'], 'doodle-card':['story','wish-title','end'],
  postcard:['venue'], passport:['venue'], ticket:['venue'], sunset:['story'],
  'vellum-pearl':[], 'embossed-atelier':['end'], 'vietnamese-silk-brocade':['signature-events-title'], 'our-place':['venue'],
  'vuon-olive':[], 'lua-son':[], 'thu-gui-ngay-xua':[], 'anh-trang-lam':[],
  'moonlit-chrome':[], 'pressed-flower-diary':['story'], 'love-in-six-scenes':[], 'the-love-trail':['venue'],
};
export const hasRefinedChapterArt=(layout:DesignLayout, chapter:string):boolean =>
  artPlans[layout].includes(chapter as ArtChapter);

/** Layouts where repeating the opening mark in the cover would compete with
 * the photo or the typography. The opening remains illustrated. */
export const showRefinedCoverMark=(design:TemplateDesign) =>
  ['romantic','heritage','botanical','playful','destination'].includes(design.family) && design.layout!=='velvet-locket';

export const InvitationChapterOrder = createContext<readonly string[]>([]);
export function RefinedChapterKicker({chapter,label,design,section=false}:{
  chapter:string;label:string;design:TemplateDesign;section?:boolean;
}) {
  const index=useContext(InvitationChapterOrder).indexOf(chapter);
  const artwork=hasRefinedChapterArt(design.layout,chapter);
  const motif:ArtMotif=chapter==='wish-title'?'toast':chapter==='signature-events-title'?'ceremony':chapter==='venue'?'letter':'rings';
  return <div className="mp-v5-kicker-row" data-refined-chapter={chapter} data-chapter-art={artwork?'inline':'none'}>
    {artwork&&<RasterArtwork layout={design.layout} motif={motif} className="mp-v5-inline-art"/>}
    <p className={section?'experience-kicker':'signature-eyebrow'}>
      {index>=0&&<span className="mp-v5-chapter-number" data-chapter-number={index+1} aria-hidden="true">{String(index+1).padStart(2,'0')}</span>}
      <span className="mp-v5-chapter-label">{section?label.replace(/\s*\/\s*\d+\s*$/,''):label}</span>
    </p>
  </div>;
}

export function RefinedFooterArt({design}:{design:TemplateDesign}) {
  return hasRefinedChapterArt(design.layout,'end') ? <RasterArtwork layout={design.layout} className="mp-v5-footer-art"/> : null;
}
