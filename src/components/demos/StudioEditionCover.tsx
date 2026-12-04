import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { getStudioEdition } from '../../data/studioEditions';
import type { TemplateDesign } from '../../data/templateDesigns';
import { getSignatureEntrance } from '../../data/signatureEntrance';
import { optimizedImageSrcSet } from '../../data/optimizedImages';
import type { OpeningStyle } from './InvitationOpening';

interface StudioEditionCoverProps {
  design: TemplateDesign;
  edition: NonNullable<ReturnType<typeof getStudioEdition>>;
  names: readonly [string, string];
  label?: string;
  date: string;
  dateLabel: string;
  hero?: string;
  heroPosition?: string;
  secondary?: string;
  greeting: string;
  firstSectionTarget?: string;
  showRsvp?: boolean;
  disclaimer?: string;
  optimizeImages?: boolean;
  gate?: { opening: boolean; onOpen: () => void; withMusic: boolean; style: OpeningStyle };
}

export function StudioEditionCover({
  design, edition, names, label, date, dateLabel, hero, heroPosition, secondary, greeting,
  firstSectionTarget, showRsvp, disclaimer, optimizeImages = true, gate,
}: StudioEditionCoverProps) {
  const srcSet = optimizeImages ? optimizedImageSrcSet(hero) : undefined;
  const title = label || edition.name;
  const hasSmallPhoto = design.layout === 'thu-gui-ngay-xua' && secondary && secondary !== hero;
  const duration = gate ? getSignatureEntrance(design.layout).duration : undefined;
  return <section className={gate ? 'invitation-gate mp-edition mp-edition--gate' : 'collection-cover mp-edition'}
    id={gate ? undefined : 'trang-chu'} aria-label={gate ? 'Mở thiệp mời cưới' : 'Thiệp mời cưới'}
    data-cover-layout={design.layout} data-opening-style={gate?.style}
    data-opening={gate ? (gate.opening ? 'opening' : 'closed') : undefined}
    style={duration ? { '--mp-edition-duration': `${duration}ms` } as CSSProperties : undefined}>
    <div className="mp-edition__card">
      <div className="mp-edition__image">
        <div className="mp-edition__portrait">
          {hero ? <img src={hero} srcSet={srcSet} sizes={srcSet ? '(max-width: 680px) 84vw, 570px' : undefined}
            alt={`${names[0]} và ${names[1]}`} fetchPriority={gate ? 'high' : 'auto'} decoding="async"
            style={heroPosition ? { objectPosition: heroPosition } : undefined}/>
            : <span className="mp-edition__mark" aria-hidden="true">{design.motif}</span>}
        </div>
        {hasSmallPhoto && <img className="mp-edition__detail" src={secondary} loading="lazy" alt="" decoding="async"/>}
        {gate && <div className="mp-edition__reveal" aria-hidden="true"><i/><i/></div>}
      </div>
      <div className="mp-edition__copy">
        <p className="mp-edition__label">{title}</p>
        <h1 tabIndex={gate ? undefined : -1}><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
        {dateLabel && <time dateTime={date}>{dateLabel}</time>}
        <p className="mp-edition__greeting">{greeting}</p>
        <div className="mp-edition__actions">
          {gate ? <button type="button" className="invitation-gate__open" disabled={gate.opening}
            aria-busy={gate.opening || undefined} data-v6-start-music={gate.withMusic || undefined} onClick={gate.onOpen}>
            {edition.action}<ArrowRight size={16} aria-hidden="true"/>
          </button> : <>
            <a href={firstSectionTarget}>Khám phá thiệp <ArrowDown size={15} aria-hidden="true"/></a>
            {showRsvp && <a href="#xac-nhan">Hồi âm <ArrowUpRight size={15} aria-hidden="true"/></a>}
          </>}
        </div>
      </div>
    </div>
    {disclaimer && <p className="collection-cover__disclaimer">{disclaimer}</p>}
  </section>;
}
