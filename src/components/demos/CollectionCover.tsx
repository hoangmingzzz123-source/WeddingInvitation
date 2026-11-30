import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, MailOpen } from 'lucide-react';
import { weddingMobileImage } from '../../data/responsiveWeddingImages';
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
  interactive: boolean;
  optimizeImages?: boolean;
}

const dualPhotoLayouts = new Set(['collage', 'filmstrip', 'diptych', 'polaroid', 'storybook', 'magazine', 'slide', 'postcard', 'cover-issue', 'memory-journal']);

export function CollectionCover({
  design, names, label, dateLabel, date, location, hero, secondary, heroPosition,
  greeting, firstSectionTarget, showRsvp, disclaimer, interactive, optimizeImages = true,
}: CollectionCoverProps) {
  const [opened, setOpened] = useState(!design.opening || !interactive);
  const firstAction = useRef<HTMLAnchorElement>(null);
  useEffect(() => setOpened(!design.opening || !interactive), [design.layout, design.opening, interactive]);
  const initials = names.map(name => name.trim().split(/\s+/).at(-1)?.charAt(0) || '').join(' · ');
  const hasSecondary = dualPhotoLayouts.has(design.layout) && secondary;
  const mobile = optimizeImages ? weddingMobileImage(hero) : undefined;
  return (
    <section className="collection-cover" id="trang-chu" aria-label="Thiệp mời cưới" data-cover-layout={design.layout} data-motion={design.motion}>
      <div className="collection-cover__texture" aria-hidden="true" />
      <div className="collection-cover__outline" aria-hidden="true" />
      <div className="collection-cover__composition">
        {design.layout==='cover-issue'&&<div className="issue-masthead" aria-hidden="true"><span>THE WEDDING</span><strong>JOURNAL</strong><small>VOL. 01 · SPECIAL EDITION · {dateLabel}</small></div>}
        {design.layout==='premiere'&&<div className="premiere-timecode" aria-hidden="true"><span>● REC</span><span>01:00:00:00 &nbsp; 24 FPS</span></div>}
        {design.layout==='memory-journal'&&<div className="journal-paper" aria-hidden="true"><span>MEMORY BOOK</span><small>PAGE 01 / ∞</small></div>}

        <div className="collection-cover__art">
          {design.layout==='memory-journal'&&<><i className="journal-tape journal-tape--one" aria-hidden="true"/><i className="journal-tape journal-tape--two" aria-hidden="true"/></>}

          <div className="collection-cover__photo">
            <picture>{mobile&&<source media="(max-width: 700px)" srcSet={mobile}/>}<img src={hero} alt={`Ảnh cưới minh họa của ${names[0]} và ${names[1]}`} fetchPriority="high" decoding="async" style={heroPosition ? { objectPosition: heroPosition } : undefined} /></picture>
          </div>
          {hasSecondary && <div className="collection-cover__secondary"><img src={secondary} alt="" decoding="async" loading="lazy" fetchPriority="low" /></div>}
          <span className="collection-cover__mark" aria-hidden="true">{design.motif}</span>
          <span className="collection-cover__caption" aria-hidden="true">{location} / {dateLabel}</span>
          {design.layout === 'lace' && <svg className="collection-cover__bow" viewBox="0 0 160 94" aria-hidden="true">
            <path d="M80 45C51 7 6 11 11 35c4 22 43 25 69 10C42 39 29 68 17 89c24-8 45-21 63-44 19 23 39 36 63 44-9-23-25-50-63-44 26 15 65 12 69-10 5-24-40-28-69 10Z" fill="currentColor" stroke="var(--cover-paper)" strokeWidth="1.5" />
            <rect x="70" y="37" width="20" height="18" rx="6" fill="var(--cover-accent)" stroke="var(--cover-paper)" strokeWidth="1.5"/>
          </svg>}
          {design.layout === 'vinyl' && <div className="collection-cover__record" aria-hidden="true"><i /><span>{initials}</span></div>}
          {design.layout === 'celestial' && <div className="collection-cover__constellation" aria-hidden="true"><i /><i /><i /><i /></div>}
        </div>
        <div className="collection-cover__copy">
          <p className="collection-cover__eyebrow">{label}</p>
          {['monogram','seal','crest','classic','lacquer'].includes(design.layout) && <div className="collection-cover__monogram" aria-hidden="true">{initials}</div>}
          <h1><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
          <div className="collection-cover__date"><span aria-hidden="true" /> <time dateTime={date}>{dateLabel}</time> <span aria-hidden="true" /></div>
          <p className="collection-cover__greeting">{greeting}</p>
          <div className="collection-cover__actions">
            <a ref={firstAction} href={firstSectionTarget}>Khám phá thiệp <ArrowDown aria-hidden="true" /></a>
            {showRsvp && <a href="#xac-nhan">Hồi âm <ArrowUpRight aria-hidden="true" /></a>}
          </div>
        </div>
        <span className="collection-cover__edition" aria-hidden="true">THE WEDDING EDITION · {design.motif}</span>
      </div>
      {disclaimer && <p className="collection-cover__disclaimer">{disclaimer}</p>}
      {design.opening && interactive && (
        <div className={`collection-opening${opened ? ' is-open' : ''}${design.layout==='wax-letter'?' collection-opening--wax':''}`} aria-hidden={opened}>
          <div className="collection-opening__fold collection-opening__fold--one" aria-hidden="true" />
          <div className="collection-opening__fold collection-opening__fold--two" aria-hidden="true" />
          <div className="collection-opening__letter">
            {design.layout==='wax-letter'&&<div className="wax-address" aria-hidden="true">GỬI BẠN THÂN MẾN<br/>SAVE THE DATE · {dateLabel}</div>}

            <span aria-hidden="true">{design.motif}</span>
            <p>THIỆP MỜI CƯỚI</p>
            <strong>{names[0]} &amp; {names[1]}</strong>
            <button type="button" disabled={opened} onClick={() => { setOpened(true); requestAnimationFrame(() => firstAction.current?.focus({ preventScroll: true })); }}><MailOpen aria-hidden="true" /> {design.layout==='wax-letter'?'Mở dấu sáp':'Mở thiệp'}</button>
          </div>
        </div>
      )}
    </section>
  );
}
