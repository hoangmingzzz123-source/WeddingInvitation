import { StudioEditionCover } from './StudioEditionCover';
import { getStudioEdition } from '../../data/studioEditions';
import { optimizedImageSrcSet } from '../../data/optimizedImages.js';
import { ArrowDown, ArrowUpRight, Flower2 } from 'lucide-react';
import { useInvitationPresentation } from './InvitationPresentation';
import { showRefinedCoverMark } from './RefinedChapters';
import { hasRefinedEntrancePresentation, ART_DIRECTED_PRESENTATION, hasTouchPresentation, hasIllustratedPresentation, hasRasterPresentation, hasRefinedPresentation, hasExperiencePresentation } from '../../data/presentationVersions';
import { ConceptIllustration, hasDrawnCouple, hasIllustratedTheme, RasterArtwork } from './InvitationIllustrations';
import { SignatureArtmark } from './SignatureArtwork';
import { ConceptFrame, ConceptHeader } from './InvitationMotifs';
import { weddingMobileImage } from '../../data/responsiveWeddingImages';
import { getSignatureV6Concept } from '../../data/signatureExperience';
import { SignatureExperienceCover, type ExperienceStop } from './SignatureExperienceCover';
import type { TemplateDesign } from '../../data/templateDesigns';

interface CollectionCoverProps {
  design: TemplateDesign;
  names: readonly [string, string];
  label: string;
  dateLabel: string;
  date: string;
  location: string;
  hero: string;
  secondary?: string;
  heroPosition?: string;
  greeting: string;
  firstSectionTarget: string;
  showRsvp: boolean;
  disclaimer?: string;
  optimizeImages?: boolean;
  official?: boolean;
  illustratedDemo?: boolean;
  stops?: readonly ExperienceStop[];
}

const dualPhotoLayouts = new Set(['collage', 'filmstrip', 'diptych', 'polaroid', 'storybook', 'magazine', 'slide', 'postcard', 'cover-issue', 'memory-journal', 'doodle-card', 'velvet-locket']);

export function CollectionCover({
  design, names, label, dateLabel, date, location, hero, secondary, heroPosition,
  greeting, firstSectionTarget, showRsvp, disclaimer, optimizeImages = true, official = false, illustratedDemo = false, stops,
}: CollectionCoverProps) {
  const release=useInvitationPresentation();
  const edition = getStudioEdition(design.layout);
  if (edition) return <StudioEditionCover design={design} edition={edition} names={names} label={label}
    date={date} dateLabel={dateLabel} hero={hero} heroPosition={heroPosition} secondary={secondary}
    greeting={greeting} firstSectionTarget={firstSectionTarget} showRsvp={showRsvp}
    disclaimer={disclaimer} optimizeImages={optimizeImages && !official}/>;

  const liveSampleImages=hasTouchPresentation(release) && !official && optimizeImages;
  if (hasExperiencePresentation(release)&&getSignatureV6Concept(design.layout)) return <SignatureExperienceCover
    design={design} names={names} label={label} dateLabel={dateLabel} date={date} location={location} hero={hero}
    secondary={secondary} heroPosition={heroPosition} greeting={greeting} firstSectionTarget={firstSectionTarget}
    showRsvp={showRsvp} disclaimer={disclaimer} optimizeImages={optimizeImages} responsiveSamples={liveSampleImages} stops={stops}/>;
  const revised=hasIllustratedPresentation(release);
  const artDirected=release===ART_DIRECTED_PRESENTATION;
  const rasterDirected=hasRasterPresentation(release);
  const restoreDoodle=hasRefinedEntrancePresentation(release)&&design.layout==='doodle-card';
  const drawnHero=restoreDoodle||(revised&&illustratedDemo&&hasDrawnCouple(design.layout));
  const themed=revised&&hasIllustratedTheme(design.layout)&&(!rasterDirected||hasDrawnCouple(design.layout));
  const initials = names.map(name => name.trim().split(/\s+/).at(-1)?.charAt(0) || '').join(' · ');
  const supplementary=restoreDoodle?(hero||secondary):secondary;
  const hasSecondary = dualPhotoLayouts.has(design.layout) && supplementary;
  const responsive=liveSampleImages?optimizedImageSrcSet(hero):undefined;
  const mobile = optimizeImages && hero && !responsive ? weddingMobileImage(hero) : undefined;
  return (
    <section className={restoreDoodle?"collection-cover mp-v91-doodle-cover":"collection-cover"} id="trang-chu" aria-label="Thiệp mời cưới" data-cover-layout={design.layout} data-motion={design.motion}>
      <div className="collection-cover__texture" aria-hidden="true" />
      <div className="collection-cover__outline" aria-hidden="true" />
      <div className="collection-cover__composition">
        <ConceptFrame layout={design.layout}/>
        <ConceptHeader layout={design.layout}/>
        {design.layout==='cover-issue'&&<div className="issue-masthead" aria-hidden="true"><span>THE WEDDING</span><strong>JOURNAL</strong><small>VOL. 01 · SPECIAL EDITION · {dateLabel}</small></div>}
        {design.layout==='premiere'&&<div className="premiere-timecode" aria-hidden="true"><span>● REC</span><span>01:00:00:00 &nbsp; 24 FPS</span></div>}
        {design.layout==='memory-journal'&&<div className="journal-paper" aria-hidden="true"><span>MEMORY BOOK</span><small>PAGE 01 / ∞</small></div>}

        {design.layout==='newsprint'&&<header className="mp-gazette-masthead" aria-hidden="true"><div><span>THE GOOD NEWS · SPECIAL EDITION</span><time dateTime={date}>{dateLabel}</time></div><strong>LOVE GAZETTE</strong><div><span>WEDDING ANNOUNCEMENT</span><span>VOL. 01 · LOVE STORIES</span></div></header>}
        {design.layout==='popup-theatre'&&<div className="mp-popup-theatre-ribbon" aria-hidden="true"><span>THE PAPER GARDEN</span><i/> <span>A LOVE IN BLOOM</span></div>}
        <div className="collection-cover__art">
          {design.layout==='popup-theatre'&&<div className="mp-popup-paper-layers" aria-hidden="true"><i/><i/><i/></div>}
          {design.layout==='memory-journal'&&<><i className="journal-tape journal-tape--one" aria-hidden="true"/><i className="journal-tape journal-tape--two" aria-hidden="true"/></>}

          <div className={drawnHero?'collection-cover__photo mp-v2-drawn-photo':'collection-cover__photo'}>
            {drawnHero ? <div className="mp-v2-drawn-stage" role="img" aria-label="Minh họa cô dâu chú rể"><ConceptIllustration layout={design.layout} motif="couple" eager/></div> : hero ? <picture>{mobile&&<source media="(max-width: 700px)" srcSet={mobile}/>}<img src={hero} srcSet={responsive} sizes={responsive?'(max-width: 700px) 88vw, 620px':undefined} alt={`Ảnh cưới ${official ? "" : "minh họa "}của ${names[0]} và ${names[1]}`} fetchPriority="high" decoding="async" style={heroPosition ? { objectPosition: heroPosition } : undefined} /></picture> : <div className="collection-cover__stationery" aria-label="Thiệp mời cưới không ảnh"><span>{design.motif}</span><strong>{initials}</strong><small>THE WEDDING DAY</small></div>}
          </div>
          {themed&&<div className="mp-v2-cover-accents" aria-hidden="true"><ConceptIllustration layout={design.layout} motif={design.layout==='receipt-roll'?'letter':'bouquet'} className="mp-v2-cover-accent mp-v2-cover-accent--left" eager/><ConceptIllustration layout={design.layout} motif="rings" className="mp-v2-cover-accent mp-v2-cover-accent--right" eager/></div>}
          {hasSecondary && <div className="collection-cover__secondary"><img src={supplementary} srcSet={liveSampleImages?optimizedImageSrcSet(supplementary):undefined} sizes={liveSampleImages&&optimizedImageSrcSet(supplementary)?(restoreDoodle?'(max-width: 700px) 25vw, 150px':'(max-width: 700px) 40vw, 350px'):undefined} alt={restoreDoodle?"Ảnh cưới "+names.join(" và "):""} decoding="async" loading="lazy" fetchPriority="low" style={restoreDoodle&&hero&&heroPosition?{objectPosition:heroPosition}:undefined} /></div>}
          <span className="collection-cover__mark" aria-hidden="true">{design.layout==='popup-theatre'&&!rasterDirected?<Flower2 size={27}/>:design.motif}</span>
          <span className="collection-cover__caption" aria-hidden="true">{location} / {dateLabel}</span>
          {design.layout === 'lace' && rasterDirected && <RasterArtwork layout={design.layout} className="collection-cover__bow" eager/>}
          {design.layout === 'lace' && !rasterDirected && <svg className="collection-cover__bow" viewBox="0 0 160 94" aria-hidden="true">
            <path d="M80 45C51 7 6 11 11 35c4 22 43 25 69 10C42 39 29 68 17 89c24-8 45-21 63-44 19 23 39 36 63 44-9-23-25-50-63-44 26 15 65 12 69-10 5-24-40-28-69 10Z" fill="currentColor" stroke="var(--cover-paper)" strokeWidth="1.5" />
            <rect x="70" y="37" width="20" height="18" rx="6" fill="var(--cover-accent)" stroke="var(--cover-paper)" strokeWidth="1.5"/>
          </svg>}
          {design.layout === 'vinyl' && <div className="collection-cover__record" aria-hidden="true"><i /><span>{initials}</span></div>}
          {design.layout === 'celestial' && <div className="collection-cover__constellation" aria-hidden="true"><i /><i /><i /><i /></div>}
        </div>
        <div className="collection-cover__copy">
          <p className="collection-cover__eyebrow">{artDirected&&<SignatureArtmark layout={design.layout} className="mp-v3-cover-mark" chapter="cover"/>}{rasterDirected&&!hasDrawnCouple(design.layout)&&design.layout!=='lace'&&(!hasRefinedPresentation(release)||showRefinedCoverMark(design))&&<RasterArtwork layout={design.layout} className="mp-v4-cover-mark" eager/>}{label}</p>
          {design.layout==='newsprint'&&<span className="mp-gazette-breaking" aria-hidden="true">EXTRA! · TIN VUI</span>}
          {['monogram','seal','crest','classic','lacquer'].includes(design.layout) && <div className="collection-cover__monogram" aria-hidden="true">{initials}</div>}
          <h1 tabIndex={-1}><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
          <div className="collection-cover__date"><span aria-hidden="true" /> <time dateTime={date}>{dateLabel}</time> <span aria-hidden="true" /></div>
          <p className="collection-cover__greeting">{greeting}</p>
          <div className="collection-cover__actions">
            <a href={firstSectionTarget}>Khám phá thiệp <ArrowDown aria-hidden="true" /></a>
            {showRsvp && <a href="#xac-nhan">Hồi âm <ArrowUpRight aria-hidden="true" /></a>}
          </div>
        </div>
        <span className="collection-cover__edition" aria-hidden="true">THE WEDDING EDITION · {design.motif}</span>
      </div>
      {disclaimer && <p className="collection-cover__disclaimer">{disclaimer}</p>}

    </section>
  );
}
