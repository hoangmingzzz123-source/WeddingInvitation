import { useInvitationPresentation } from './InvitationPresentation';
import { ART_DIRECTED_PRESENTATION, RASTER_PRESENTATION, hasRasterPresentation } from '../../data/presentationVersions';
import { SignatureChapterMark } from './SignatureArtwork';
import { getSignatureV6Concept } from '../../data/signatureExperience';
import type { DesignFamily, DesignLayout } from '../../data/templateDesigns';

export type ArtMotif = 'couple'|'ceremony'|'reception'|'toast'|'bouquet'|'rings'|'outfits'|'letter'|'album';
export const hasIllustratedTheme = (layout: DesignLayout) => ['doodle-card','garden-ballroom','velvet-locket','receipt-roll'].includes(layout);
export const hasDrawnCouple = (layout: DesignLayout) => layout === 'doodle-card' || layout === 'garden-ballroom';

const doodle: Record<ArtMotif,string> = {couple:'couple',ceremony:'arch',reception:'cake',toast:'toast',bouquet:'bouquet',rings:'rings',outfits:'bouquet',letter:'rings',album:'couple'};
const garden: Record<ArtMotif,string> = {couple:'couple',ceremony:'arch',reception:'table',toast:'toast',bouquet:'flowers',rings:'flowers',outfits:'outfits',letter:'flowers',album:'flowers'};

/** V4 artwork is generated raster WebP, never a drawn SVG mark.
 * Keep the V2 image collections rather than layering a second illustration. */
export function RasterArtwork({layout,motif='couple',className='',eager=false}: {layout:DesignLayout;motif?:ArtMotif;className?:string;eager?:boolean}) {
  const concept = getSignatureV6Concept(layout);
  if (concept) return <img className={`mp-v6-art ${className}`} src={concept.art.src} width={concept.art.width} height={concept.art.height} alt="" aria-hidden="true" decoding="async" loading={eager?'eager':'lazy'} draggable={false}/>;
  const family=layout==='doodle-card'?'doodle':layout==='garden-ballroom'?'garden':null;
  const asset=family
    ? `/images/releases/signature-v2/${family}-${(family==='doodle'?doodle:garden)[motif]}.webp`
    : `/images/releases/signature-v4/${layout==='velvet-locket'&&['reception','toast'].includes(motif)?'velvet-toast':layout==='receipt-roll'&&['rings','letter','reception','toast'].includes(motif)?'receipt-rings':layout}.webp`;
  return <img className={'mp-v4-artwork '+className} src={asset} alt="" aria-hidden="true" decoding="async" loading={eager?'eager':'lazy'} draggable={false}/>;
}

/** Original SVG engraving and thermal-paper stamps. Simple independent paths
 * are inexpensive to animate and have no third-party dependencies. */
function VelvetEngraving({motif,className}: {motif:ArtMotif;className:string}) {
  return <svg className={className+' mp-v2-engraving'} viewBox="0 0 160 132" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="80" cy="66" rx="42" ry="52"/><ellipse cx="80" cy="66" rx="36" ry="45" strokeDasharray="1 4"/>
    {[false,true].map(reverse=><g key={String(reverse)} transform={reverse?'translate(160 0) scale(-1 1)':undefined}><path d="M39 24C23 11 18 35 35 39C7 36 8 61 30 59C8 54 8 83 30 78C9 90 20 111 39 106M37 26Q16 27 13 12Q32 12 37 26M33 41Q4 33 4 53Q20 55 33 41M32 84Q8 93 10 107Q27 107 32 84M40 106Q29 112 35 124Q48 117 40 106"/><path d="M42 14Q28 2 23 10M42 118Q28 130 23 122"/></g>)}
    {motif==='toast'||motif==='reception'?<g><path d="M56 39H78L75 57Q73 68 67 68T59 57ZM82 39H104L101 57Q99 68 93 68T85 57ZM67 68V89M93 68V89M57 89H77M83 89H103M60 50H75M85 50H100"/></g>:
      motif==='album'?<g><rect x="57" y="42" width="46" height="48" rx="3"/><path d="M62 78L73 64L81 73L91 59L99 77"/><circle cx="70" cy="54" r="4"/></g>:
      motif==='letter'?<g><rect x="55" y="49" width="50" height="34" rx="3"/><path d="M56 50L80 70L104 50M56 82L73 66M104 82L87 66"/></g>:
      motif==='ceremony'?<g><path d="M56 88V55Q56 34 80 34T104 55V88M65 88V56Q65 43 80 43T95 56V88M50 89H110"/><path d="M80 51C69 42 64 57 80 68C96 57 91 42 80 51Z"/></g>:
      <g><path d="M80 45C55 24 45 62 80 90C115 62 105 24 80 45Z"/><circle cx="80" cy="64" r="4"/><path d="M80 68V77"/></g>}
    <path d="M80 6L83 11L80 16L77 11ZM80 116L83 121L80 126L77 121Z" fill="currentColor" stroke="none"/>
  </svg>;
}
function ReceiptEngraving({motif,className}:{motif:ArtMotif;className:string}) {
  return <svg className={className+' mp-v2-receipt-stamp'} viewBox="0 0 132 104" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="8" y="6" width="116" height="92" rx="5" strokeDasharray="3 5"/>
    {motif==='ceremony'?<g><path d="M38 78V44Q38 19 66 19T94 44V78M46 78V44Q46 28 66 28T86 44V78M32 79H100"/><path d="M66 47C49 33 44 55 66 68C88 55 83 33 66 47Z"/></g>:
      motif==='reception'||motif==='toast'?<g><path d="M38 30H56L53 47Q51 58 47 58Q42 58 40 47ZM76 30H94L91 47Q89 58 85 58Q80 58 78 47ZM47 58V79M85 58V79M37 79H57M75 79H95M41 42H54M79 42H92"/><path d="M64 15V26M54 18L58 26M74 18L70 26"/></g>:
      motif==='album'?<g><rect x="29" y="25" width="74" height="54" rx="3"/><path d="M31 68L50 45L67 62L80 37L101 69M36 18V12M86 18V12"/><circle cx="44" cy="37" r="6"/></g>:
      motif==='letter'?<g><rect x="32" y="30" width="68" height="43" rx="3"/><path d="M33 31L66 56L99 31M33 72L52 52M99 72L80 52"/></g>:
      <g><circle cx="51" cy="54" r="22"/><circle cx="81" cy="54" r="22"/><path d="M49 22l2-6 6 6-6 7zM82 22l2-6 6 6-6 7z"/></g>}
    <path d="M25 87H107" strokeDasharray="1 3"/>
  </svg>;
}

export function ConceptIllustration({layout,motif,className='',eager=false}: {layout:DesignLayout;motif:ArtMotif;className?:string;eager?:boolean}) {
  const release=useInvitationPresentation();
  if(hasRasterPresentation(release)&&!hasDrawnCouple(layout))return <RasterArtwork layout={layout} motif={motif} className={'mp-v2-art '+className} eager={eager}/>;
  if (layout==='velvet-locket') return <VelvetEngraving motif={motif} className={'mp-v2-art '+className}/>;
  if (layout==='receipt-roll') return <ReceiptEngraving motif={motif} className={'mp-v2-art '+className}/>;
  const family=layout==='doodle-card'?'doodle':layout==='garden-ballroom'?'garden':null;
  if(!family)return null;
  const asset=(family==='doodle'?doodle:garden)[motif];
  return <img className={'mp-v2-art '+className} src={`/images/releases/signature-v2/${family}-${asset}.webp`} alt="" aria-hidden="true" decoding="async" loading={eager?'eager':'lazy'} draggable={false}/>;
}

const chapterMotifs:Record<string,ArtMotif>={
  story:'rings',venue:'ceremony',end:'couple',
  'signature-events-title':'ceremony','signature-gallery-title':'bouquet','film-title':'album',
  'gift-title':'rings','wish-title':'letter','signature-rsvp-title':'toast','mp-wedding-details-title':'reception',
};
function FamilyChapterArt({family,chapter}: {family:DesignFamily;chapter:string}) {
  return <svg className="mp-v2-family-ornament" data-chapter={chapter} viewBox="0 0 224 40" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    {family==='cinema'?<g><path d="M3 9H221M3 31H221"/>{Array.from({length:9},(_,i)=><g key={i}><rect x={10+i*23} y="3" width="12" height="5" rx="1"/><rect x={10+i*23} y="32" width="12" height="5" rx="1"/></g>)}<path d="M107 13L121 20L107 27Z" fill="currentColor"/></g>:
    family==='heritage'?<g><path d="M2 20H35L47 8L59 20L47 32L35 20H86M222 20H189L177 8L165 20L177 32L189 20H138"/><path d="M96 11H128V29H96ZM104 15H120V25H104ZM96 20H128M112 11V29"/></g>:
    family==='botanical'?<g><path d="M3 25Q55 10 96 22M221 25Q169 10 128 22"/>{[26,52,78].map(x=><g key={x}><path d={`M${x} 19q-10 -15 -14 -6q4 10 14 6M${224-x} 19q10 -15 14 -6q-4 10 -14 6`}/></g>)}<circle cx="112" cy="20" r="5"/><path d="M112 15Q105 3 100 12T112 20Q124 5 128 13T112 20Q120 32 112 34T112 20"/></g>:
    family==='romantic'?<g><path d="M2 20C54 42 92 3 112 20S170 42 222 20M112 20C80 -5 71 16 92 25Q107 30 112 20C144 -5 153 16 132 25Q117 30 112 20M112 20L101 37M112 20L125 37"/></g>:
    family==='playful'?<g><path d="M3 20Q13 5 23 20T43 20T63 20T83 20M141 20Q151 5 161 20T181 20T201 20T221 20M112 14C95 0 92 21 112 33C132 21 129 0 112 14Z"/></g>:
    family==='destination'?<g><path d="M3 20H82M142 20H221" strokeDasharray="4 5"/><circle cx="112" cy="20" r="17"/><path d="M119 9L116 24L103 31L108 16Z"/></g>:
    family==='modern'?<g><path d="M3 20H96M128 20H221M112 7L125 20L112 33L99 20Z"/><circle cx="112" cy="20" r="3" fill="currentColor"/></g>:
    <g><path d="M3 16H92M3 24H92M132 16H221M132 24H221M108 7H116V33H108Z"/></g>}
  </svg>;
}
export function ConceptChapterArt({layout,chapter,family}: {layout:DesignLayout;chapter:string;family?:DesignFamily}) {
  const release=useInvitationPresentation();
  if(release===RASTER_PRESENTATION)return <div className="mp-v4-chapter-art mp-v2-chapter-art" aria-hidden="true" data-raster-chapter={chapter}>
    <span className="mp-v2-chapter-line"/><ConceptIllustration layout={layout} motif={chapterMotifs[chapter]??'bouquet'}/><span className="mp-v2-chapter-line"/>
  </div>;
  const artDirected=release===ART_DIRECTED_PRESENTATION;
  if(!hasIllustratedTheme(layout))return artDirected?<SignatureChapterMark layout={layout} chapter={chapter}/>:family?<FamilyChapterArt family={family} chapter={chapter}/>:null;
  return <div className="mp-v2-chapter-art" aria-hidden="true">
    <span className="mp-v2-chapter-line"/><ConceptIllustration layout={layout} motif={chapterMotifs[chapter]??'bouquet'}/><span className="mp-v2-chapter-line"/>{artDirected&&<SignatureChapterMark layout={layout} chapter={chapter} compact/>}
  </div>;
}
