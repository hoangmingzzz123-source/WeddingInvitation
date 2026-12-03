import { useInvitationPresentation } from './InvitationPresentation';
import { wavyPaperPath } from '../../data/weddingPaper';
import { hasRasterPresentation, STATIONERY_ENTRANCE_PRESENTATION } from '../../data/presentationVersions';
import type { DesignLayout } from '../../data/templateDesigns';

const doodleBorderPaths = {
  cover: { viewBox: '0 0 400 520', path: wavyPaperPath(400, 520, 15, 22, 4), strokeWidth: 1.35 },
  note: { viewBox: '0 0 400 235', path: wavyPaperPath(400, 235, 13, 26, 3.5), strokeWidth: 1.15 },
};

export function DoodlePaperBorder({ variant = 'cover' }: { variant?: keyof typeof doodleBorderPaths }) {
  const { viewBox, path, strokeWidth } = doodleBorderPaths[variant];
  return <svg className="mp-doodle-paper-border" data-variant={variant === 'note' ? variant : undefined} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d={path} fill="none" stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke"/>
  </svg>;
}

/** Original, lightweight line art. No third-party illustrations or raster
 * overlays; SVG ornamentation never covers interactive controls. */
export function ConceptFrame({ layout }: { layout: DesignLayout }) {
  const release=useInvitationPresentation();
  if (layout === 'doodle-card' && release === STATIONERY_ENTRANCE_PRESENTATION) return <DoodlePaperBorder/>;
  if (hasRasterPresentation(release)) {
    const frame=layout==='doodle-card'?'doodle':layout==='velvet-locket'?'velvet':layout==='garden-ballroom'?'garden':null;
    return frame?<span className={`mp-concept-frame mp-${frame}-frame mp-v4-paper-frame`} aria-hidden="true"/>:null;
  }
  if (layout === 'doodle-card') return <svg className="mp-concept-frame mp-doodle-frame" viewBox="0 0 360 480" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d="M19 39Q35 15 52 24T87 24T122 24T157 24T192 24T227 24T262 24T297 24T339 34L339 70Q326 86 339 102T339 134T339 166T339 198T339 230T339 262T339 294T339 326T339 358T339 390T339 422L333 449Q312 462 294 450T258 450T222 450T186 450T150 450T114 450T78 450T42 450L22 441Q8 423 21 407T21 375T21 343T21 311T21 279T21 247T21 215T21 183T21 151T21 119T21 87T21 56Z" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
    <path d="M20 40Q-1 10 18 13Q32 15 37 35Q50 7 61 17Q70 35 37 35L25 54M37 35L55 53M304 431Q289 397 308 407Q324 415 326 438Q344 407 354 425Q359 444 326 438L315 462M326 438L342 457" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
  </svg>;
  if (layout === 'velvet-locket') return <svg className="mp-concept-frame mp-velvet-frame" viewBox="0 0 360 480" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <path d="M28 11H332Q330 30 348 30V450Q329 450 332 469H28Q30 451 12 450V30Q31 30 28 11Z" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
    <path d="M40 21H320Q320 43 338 43V437Q320 437 320 459H40Q40 437 22 437V43Q40 43 40 21Z" stroke="currentColor" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>
    {[26,434].map((y,i)=><g key={y} transform={i ? 'translate(360 480) rotate(180)' : undefined}><path d="M180 30C143 30 156 1 180 16C204 1 217 30 180 30ZM180 30Q153 42 132 24T95 25Q117 36 132 24M180 30Q207 42 228 24T265 25Q243 36 228 24" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/><circle cx="180" cy="12" r="3" fill="currentColor"/></g>)}
  </svg>;
  if (layout === 'garden-ballroom') return <svg className="mp-concept-frame mp-garden-frame" viewBox="0 0 360 480" preserveAspectRatio="none" fill="none" aria-hidden="true">
    {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(360 0) scale(-1 1)':undefined}>
      <path d="M10 6Q90 35 165 14M10 6Q18 80 48 115Q8 180 19 252Q30 319 9 461M20 12Q66 52 153 18M26 25Q62 65 124 29" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
      {[73,144,223,299,383].map((y,i)=><g key={y} transform={`translate(${i%2?16:25} ${y})`}><path d="M0 15Q-12 -2 -23 -1Q-22 12 0 15Q12 -5 22 2Q18 13 0 15M0 15L-3 34" stroke="currentColor" fill="var(--collection-support)" strokeWidth="1" vectorEffect="non-scaling-stroke"/><circle cx="1" cy="0" r="5.5" fill="var(--sig-accent)" stroke="var(--sig-paper)" strokeWidth=".8"/><circle cx="-4" cy="4" r="4" fill="var(--sig-accent)"/><circle cx="6" cy="4" r="4" fill="var(--sig-accent)"/><circle cx="1" cy="4" r="1.9" fill="var(--sig-paper)"/></g>)}
      <path d="M0 473Q38 445 66 469M0 478Q44 459 94 476" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
    </g>)}
  </svg>;
  return null;
}

export function ReceiptPrinter() {
  return <div className="mp-receipt-printer" aria-hidden="true"><div><span>MP / LOVE PRESS</span><i/><i/></div><b/></div>;
}

export function ConceptHeader({ layout }: { layout: DesignLayout }) {
  if (layout==='doodle-card') return <div className="mp-concept-label mp-doodle-label" aria-hidden="true"><span>✧</span><strong>LITTLE NOTES, BIG LOVE</strong><span>♡</span></div>;
  if (layout==='velvet-locket') return <div className="mp-concept-label mp-velvet-label" aria-hidden="true"><span>✧</span><strong>THE KEEPSAKE COLLECTION</strong><span>✧</span></div>;
  if (layout==='receipt-roll') return <header className="mp-receipt-header" aria-hidden="true"><ReceiptPrinter/><div><span>WEDDING MP</span><span>LOVE NO. 01</span></div><strong>LOVE RECEIPT</strong><small>GOOD FOR ONE LIFETIME TOGETHER</small><div className="mp-receipt-bars"/></header>;
  if (layout==='garden-ballroom') return <div className="mp-concept-label mp-garden-label" aria-hidden="true"><span>❀</span><strong>THE GARDEN BALLAD</strong><span>❀</span></div>;
  return null;
}
