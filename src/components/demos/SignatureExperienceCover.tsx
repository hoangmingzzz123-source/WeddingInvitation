import {optimizedImageSrcSet} from '../../data/optimizedImages.js';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { TemplateDesign } from '../../data/templateDesigns';
import { getSignatureV6Concept } from '../../data/signatureExperience';
import { weddingMobileImage } from '../../data/responsiveWeddingImages';
import { RasterArtwork } from './InvitationIllustrations';
import { hasPortraitEntrancePresentation } from '../../data/presentationVersions';
import { useInvitationPresentation } from './InvitationPresentation';

export type ExperienceStop={label:string;href:string};
export interface ExperienceCoverProps {
  design:TemplateDesign;names:readonly [string,string];label:string;dateLabel:string;date:string;location:string;hero:string;
  secondary?:string;heroPosition?:string;greeting:string;firstSectionTarget:string;showRsvp:boolean;
  disclaimer?:string;optimizeImages?:boolean;responsiveSamples?:boolean;stops?:readonly ExperienceStop[];
}

export function SignatureExperienceCover({design,names,label,dateLabel,date,location,hero,secondary,heroPosition,
  greeting,firstSectionTarget,showRsvp,disclaimer,optimizeImages=true,responsiveSamples=false,stops=[]}:ExperienceCoverProps) {
  const release=useInvitationPresentation();
  const concept=getSignatureV6Concept(design.layout);
  if (!concept) return null;
  const layout=design.layout;
  const notes=layout==='love-in-six-scenes'||layout==='the-love-trail';
  const journey=layout==='our-place'||layout==='the-love-trail';
  const separatedMap=journey&&hasPortraitEntrancePresentation(release);
  const responsive=responsiveSamples?optimizedImageSrcSet(hero):undefined;
  const mobile=optimizeImages&&hero&&!responsive?weddingMobileImage(hero):undefined;
  const initials=names.map(name=>Array.from(name.trim().split(/\s+/).at(-1)??'').at(0)??'').join(' · ');
  return <section className="collection-cover mp-v6-cover" id="trang-chu" aria-label="Thiệp mời cưới" data-cover-layout={layout} data-motion={design.motion} data-cover-experience={concept.interaction.effect}>
    <div className="collection-cover__texture" aria-hidden="true"/>
    <div className="mp-v6-cover-layout">
      <div className="mp-v6-cover-copy collection-cover__copy">
        <p className="mp-v6-cover-edition"><span>{label}</span><span aria-hidden="true">N° 01</span></p>
        <h1 tabIndex={-1}><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></h1>
        <div className="mp-v6-cover-meta"><time dateTime={date}>{dateLabel}</time><span>{location}</span></div>
        <p className="collection-cover__greeting">{greeting}</p>
        <div className="collection-cover__actions">
          <a href={firstSectionTarget}>Khám phá thiệp <ArrowDown aria-hidden="true"/></a>
          {showRsvp&&<a href="#xac-nhan">Hồi âm <ArrowUpRight aria-hidden="true"/></a>}
        </div>
      </div>
      <div className="mp-v6-cover-art">
        <div className="mp-v6-cover-photo collection-cover__photo">
          {hero?<picture>{mobile&&<source media="(max-width: 700px)" srcSet={mobile}/>}<img src={hero} srcSet={responsive} sizes={responsive?'(max-width: 700px) 88vw, 620px':undefined} alt={`Ảnh cưới của ${names[0]} và ${names[1]}`} decoding="async" fetchPriority="high" style={heroPosition?{objectPosition:heroPosition}:undefined}/></picture>:
            <div className="collection-cover__stationery" aria-label="Thiệp mời cưới không ảnh"><span>{design.motif}</span><strong>{initials}</strong><small>THE WEDDING DAY</small></div>}
        </div>
        {separatedMap ? <figure className="mp-v94-journey-map">
          <RasterArtwork layout={layout} className="mp-v94-journey-art"/>
          <figcaption>Tranh minh họa</figcaption>
        </figure> : <RasterArtwork layout={layout} className="mp-v6-cover-illustration"/>}
        {layout==='pressed-flower-diary'&&secondary&&secondary!==hero&&<img className="mp-v6-diary-photo" src={secondary} alt="" width="160" height="192" loading="lazy" decoding="async"/>}
        {journey&&!separatedMap&&<small className="mp-v6-art-caption">Tranh minh họa</small>}
      </div>
      {notes&&stops.length>0&&<nav className="mp-v6-experience-stops" aria-label={layout==='love-in-six-scenes'?'Các cảnh trong thiệp':'Các điểm dừng trong thiệp'}>
        <ol>{stops.slice(0,6).map((step,index)=><li key={step.href}><a href={step.href}><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span>{step.label}</a></li>)}</ol>
      </nav>}
    </div>
    {disclaimer&&<p className="collection-cover__disclaimer">{disclaimer}</p>}
  </section>;
}
