import type { DesignLayout } from '../../data/templateDesigns';
import { getInvitationArt } from '../../data/invitationArtDirection';

const chapterIcons:Record<string,string>={
  'story':'M6 13Q2 5 9 5Q14 5 16 10Q19 5 24 5Q31 5 26 13L16 23Z',
  'signature-events-title':'M5 7H27V25H5ZM10 3V9M22 3V9M5 13H27M10 17H13M17 17H20M10 21H13',
  'ceremony':'M4 26V15Q4 5 16 5T28 15V26M10 26V16Q10 10 16 10T22 16V26',
  'reception':'M6 4H14L13 12Q12 16 10 16T7 12ZM18 4H26L25 12Q24 16 22 16T19 12ZM10 16V25M22 16V25M5 25H15M17 25H27',
  'signature-gallery-title':'M4 6H28V26H4ZM6 23L13 14L19 21L23 16L26 23M11 9A3 3 0 1 0 11 15A3 3 0 1 0 11 9',
  'film-title':'M4 6H28V26H4ZM13 11L22 16L13 21ZM4 11H8M24 11H28M4 21H8M24 21H28',
  'gift-title':'M4 11H28V26H4ZM2 7H30V12H2ZM16 7V26M16 7Q4 10 8 3Q12 0 16 7Q20 0 24 3Q28 10 16 7',
  'wish-title':'M5 4H27V22H19L11 28V22H5ZM10 10H22M10 15H20',
  'venue':'M16 28Q5 17 5 12A11 11 0 0 1 27 12Q27 17 16 28ZM16 8A4 4 0 1 0 16 16A4 4 0 1 0 16 8',
  'signature-rsvp-title':'M3 7H29V25H3ZM3 7L16 17L29 7M3 25L12 14M29 25L20 14',
  'mp-wedding-details-title':'M16 3A13 13 0 1 0 16 29A13 13 0 1 0 16 3M16 8V17L22 20',
  'end':'M9 8C4 4 0 10 16 25C32 10 28 4 23 8L16 14Z',
};
export function SignatureArtmark({layout,chapter,className=''}:{layout:DesignLayout;chapter?:string;className?:string}){
  const theme=getInvitationArt(layout);
  if(!theme)return null;
  return <svg className={'mp-v3-artmark '+className} data-artwork={layout} data-artwork-chapter={chapter} viewBox="0 0 120 90" fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <path className="mp-v3-art-main" d={theme.drawing} pathLength={100} stroke="currentColor" strokeWidth="1.75"/>
    <path className="mp-v3-art-detail" d={theme.detail} pathLength={100} stroke="var(--mp-v3-drawing-detail,var(--sig-accent))" strokeWidth="1.55"/>
  </svg>;
}

export function SignatureChapterMark({layout,chapter,compact=false}:{layout:DesignLayout;chapter:string;compact?:boolean}){
  const theme=getInvitationArt(layout);
  if(!theme)return null;
  const glyph=chapterIcons[chapter]||chapterIcons['story'];
  return <div className={'mp-v3-chapter-mark'+(compact?' mp-v3-chapter-mark--compact':'')} aria-hidden="true" data-art-chapter={chapter} data-art-layout={layout}>
    <i className="mp-v3-ornament-rule"/><div className="mp-v3-art-medallion"><SignatureArtmark layout={layout} chapter={chapter}/>
      <svg className="mp-v3-chapter-glyph" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyph}/></svg>
    </div><i className="mp-v3-ornament-rule"/>
  </div>;
}
