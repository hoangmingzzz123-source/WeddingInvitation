import { ArrowDownToLine, BookOpen, Camera, Disc3, Flower2, Heart, MailOpen, MapPin, Play, Printer, ScrollText, Sparkles, Ticket, type LucideIcon } from 'lucide-react';
import type {DesignLayout,TemplateDesign} from '../../data/templateDesigns';
import {getSignatureEntrance,stationeryScene,type EntranceMode} from '../../data/signatureEntrance';
import { ENTRANCE_REFINEMENT_PRESENTATION, STATIONERY_ENTRANCE_PRESENTATION, hasPortraitEntrancePresentation, hasUnifiedEntrancePresentation } from '../../data/presentationVersions';
import { useInvitationPresentation } from './InvitationPresentation';
import {RasterArtwork} from './InvitationIllustrations';
import {DoodlePaperBorder, ReceiptPrinter} from './InvitationMotifs';
import {optimizedImageSrcSet} from '../../data/optimizedImages';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type {OpeningStyle} from './InvitationOpening';
const icons:Partial<Record<EntranceMode,LucideIcon>>={
  envelope:MailOpen,wax:Heart,doors:Heart,scroll:ScrollText,ribbon:Heart,book:BookOpen,fold:MailOpen,newspaper:BookOpen,
  postcard:MailOpen,passport:MapPin,ticket:Ticket,trail:MapPin,sunset:MapPin,curtain:Play,shutter:Play,projector:Play,
  filmstrip:Play,stack:Camera,doodle:Heart,arch:Flower2,petals:Flower2,leaf:Flower2,wash:Flower2,split:Heart,vinyl:Disc3,
  locket:Heart,receipt:Printer,popup:Flower2,vellum:MailOpen,slide:ArrowDownToLine,press:Heart,
};
const copy:Partial<Record<EntranceMode,string>>={
  wax:'Mở dấu sáp',envelope:'Mở thư',book:'Lật trang',scroll:'Mở cuộn thiệp',ribbon:'Tháo nơ',curtain:'Mở màn',shutter:'Mở màn',
  filmstrip:'Chạy phim',projector:'Xem phim',receipt:'In thiệp',ticket:'Mở vé',vinyl:'Phát đĩa',locket:'Mở kỷ vật',
  newspaper:'Mở bản tin',popup:'Mở thiệp',passport:'Đóng dấu',trail:'Mở bản đồ',vellum:'Mở thư',
};
const showSecond=new Set<EntranceMode>(['stack','doodle','split','filmstrip','book']);
const cinemaModes=new Set<EntranceMode>(['curtain','shutter','filmstrip','projector']);
const mapModes=new Set<EntranceMode>(['trail','postcard','passport','ticket','sunset']);
const paperModes=new Set<EntranceMode>(['envelope','wax','scroll','ribbon','book','fold','vellum','newspaper','press']);
const stars=new Set<EntranceMode>(['crystal','orbit','stars','chrome']);
const portraitArt: Partial<Record<EntranceMode, string>> = {
  wax: 'envelope', envelope: 'envelope',
  petals: 'botanical', leaf: 'botanical',
  grid: 'type', type: 'type', slide: 'type',
  ribbon: 'ribbon', scroll: 'scroll', curtain: 'curtain', trail: 'trail',
};
interface EntryProps {
  design:TemplateDesign;style:OpeningStyle;names:readonly [string,string];date:string;dateLabel:string;
  guestName?:string;guestGreeting:'formal'|'friendly';opening:boolean;onOpen:()=>void;portrait?:string;secondPhoto?:string;portraitPosition?:string;secondPosition?:string;withMusic:boolean;restoreDoodle?:boolean;onReveal?:()=>void;hasOwnPortrait?:boolean;
}
function Photo({src,layout,position,extra=false,polaroid=false}:{src?:string;layout:DesignLayout;position?:string;extra?:boolean;polaroid?:boolean}){
  const srcSet=optimizedImageSrcSet(src);
  return <div className={'mp-v9-photo'+(extra?' mp-v9-photo--extra':'')+(polaroid?' mp-v91-doodle-polaroid':'')}>
    {src?<img src={src} srcSet={srcSet} sizes={srcSet?(polaroid?'(max-width:700px) 24vw, 140px':'(max-width:700px) 78vw, 520px'):undefined} alt="" decoding="async" loading="eager" fetchPriority={extra?'low':'high'} style={position?{objectPosition:position}:undefined} draggable={false}/>:<div className="mp-v9-paper-photo"><RasterArtwork layout={layout} className="mp-v9-placeholder" eager/></div>}
    <span aria-hidden="true" className="mp-v9-photo-foot">WEDDING · MP</span>
  </div>;
}
export function SignatureEntrance({design,style,names,date,dateLabel,guestName,guestGreeting,opening,onOpen,portrait,secondPhoto,portraitPosition,secondPosition,withMusic,restoreDoodle=false,onReveal,hasOwnPortrait=false}:EntryProps){
  const release = useInvitationPresentation();
  const profile = getSignatureEntrance(design.layout, release);
  const slowReceipt = release === ENTRANCE_REFINEMENT_PRESENTATION && profile.mode === 'receipt';
  const {mode,material,edition,format,duration}=profile;
  const Icon=icons[mode]??Sparkles;
  const unified = hasUnifiedEntrancePresentation(release);
  const artwork = hasPortraitEntrancePresentation(release) ? portraitArt[mode] : undefined;
  const scene = release === STATIONERY_ENTRANCE_PRESENTATION ? stationeryScene(design, mode) : undefined;
  const titleAboveArt = scene === 'garden' || scene === 'orbit';
  const envelope = artwork === 'envelope';
  const sealed = unified && !envelope && (mode === 'wax' || mode === 'envelope');
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function startOpening() {
    if (!onReveal) {
      onOpen();
      return;
    }
    if (timer.current !== undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onReveal();
      return;
    }
    setPlaying(true);
    timer.current = window.setTimeout(onReveal, duration);
  }

  const openingActive = opening || playing;
  const focus = portraitPosition ?? (onReveal && optimizedImageSrcSet(portrait) ? 'center 25%' : undefined);
  const initials=names.map(n=>n.trim().split(/\s+/).at(-1)?.charAt(0)??'').join(' & ');
  const primaryPhoto = <Photo src={portrait} layout={design.layout} position={focus}/>;
  const openButton = <button type="button" className="invitation-gate__open mp-v9-open" disabled={openingActive} aria-label="Mở thiệp" aria-busy={openingActive||undefined}
    data-v6-start-music={withMusic?true:undefined} onClick={startOpening}>
    <Icon aria-hidden="true" size={23} strokeWidth={1.7}/><span>{copy[mode]??'Mở thiệp'}</span>
  </button>;
  const heading = <>
    <p className="mp-v9-edition">{edition}</p>
    <p className="mp-v9-names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
    <time dateTime={date}>{dateLabel}</time>
  </>;
  const invitation = <div className="mp-v9-scene">
      {scene === 'doodle' && <DoodlePaperBorder/>}
      {titleAboveArt && <div className="mp-v95-card-heading">{heading}</div>}
      <div className="mp-v9-stage" aria-hidden={envelope ? undefined : 'true'}>
        {envelope ? <div className="mp-v94-envelope">
          <div className="mp-v94-envelope-back" aria-hidden="true"/>
          <div className="mp-v94-envelope-letter" aria-hidden="true">{primaryPhoto}</div>
          <div className="mp-v94-envelope-pocket" aria-hidden="true"/>
          <div className="mp-v94-envelope-flap" aria-hidden="true"/>
          {openButton}
        </div> : scene === 'scroll' || scene === 'curtain' ? <div className="mp-v95-horizontal">
          <div className="mp-v95-horizontal-photo">{primaryPhoto}</div>
          <div className="mp-v95-panel mp-v95-panel--start"/>
          <div className="mp-v95-panel mp-v95-panel--end"/>
        </div> : scene === 'garden' ? <div className="mp-v95-garden-art">
          {hasOwnPortrait && portrait ? <div className="mp-v95-garden-photo">{primaryPhoto}</div>
            : <RasterArtwork layout="garden-ballroom" className="mp-v95-garden-couple" eager/>}
          <RasterArtwork layout="garden-ballroom" motif="bouquet" className="mp-v95-garden-flowers mp-v95-garden-flowers--start" eager/>
          <RasterArtwork layout="garden-ballroom" motif="bouquet" className="mp-v95-garden-flowers mp-v95-garden-flowers--end" eager/>
        </div> : scene === 'orbit' ? <div className="mp-v95-orbit">
          <div className="mp-v95-orbit-halo"><i/><i/></div>
          <div className="mp-v95-orbit-photo">{primaryPhoto}</div>
          <div className="mp-v95-orbit-moon"/>
        </div> : artwork ? <div className="mp-v94-portrait">
          <div className="mp-v94-portrait-photo">{primaryPhoto}</div>
          {artwork === 'botanical' && <RasterArtwork layout={design.layout} motif="bouquet" className="mp-v94-bouquet" eager/>}
          {artwork === 'ribbon' && <div className="mp-v94-bow"><i/><i/><b/></div>}
          {artwork === 'trail' && <div className="mp-v94-route"><i/><i/><i/><i/></div>}
        </div> : <>
        <div className="mp-v9-stage-border"/>
        {mode==='receipt'&&<div className="mp-v9-printer"><ReceiptPrinter/></div>}
        {cinemaModes.has(mode)&&<div className="mp-v9-film-mark"><span>REC ●</span><span>MP · 01:01</span></div>}
        <div className="mp-v9-object">
          {!restoreDoodle&&showSecond.has(mode)&&secondPhoto&&secondPhoto!==portrait&&<Photo src={secondPhoto} layout={design.layout} position={secondPosition} extra/>}
          <div className="mp-v9-card">
            {!unified&&<div className="mp-v9-card-label">{edition}<small>THE WEDDING DAY · {initials}</small></div>}
            {restoreDoodle?<div className="mp-v91-doodle-portrait"><RasterArtwork layout={design.layout} motif="couple" className="mp-v91-doodle-couple" eager/></div>:primaryPhoto}
            {!unified&&<span className="mp-v9-card-date">{dateLabel}</span>}
            {mode==='receipt'&&<div className="mp-v9-barcode"/>}
          </div>
          {restoreDoodle&&(portrait||secondPhoto)&&<Photo src={portrait||secondPhoto} layout={design.layout} position={portrait?focus:secondPosition} extra polaroid/>}
          <div className="mp-v9-panel mp-v9-panel--a"><span className="mp-v9-panel-border"/>{!sealed&&paperModes.has(mode)&&<RasterArtwork layout={design.layout} className="mp-v9-paper-art" eager/>}</div>
          <div className="mp-v9-panel mp-v9-panel--b"><span className="mp-v9-panel-border"/></div>
          {!sealed&&(mode==='wax'||mode==='envelope'||mode==='doors'||mode==='ribbon'||mode==='locket'||mode==='press')&&<div className="mp-v9-seal"><span>{mode==='doors'?'囍':initials}</span></div>}
          {(mode==='popup'||mode==='arch'||mode==='petals'||mode==='leaf'||mode==='doodle'||mode==='wash')&&<div className="mp-v9-botanic"><RasterArtwork layout={design.layout} motif="bouquet" className="mp-v9-botanic-art" eager/></div>}
          {mode==='doodle'&&<div className="mp-v9-doodle-note"><RasterArtwork layout={design.layout} motif="rings" className="mp-v9-doodle-art" eager/><span>♡</span></div>}
          {mode==='vinyl'&&<div className="mp-v9-record"><span>{initials}</span><i/></div>}
          {mode==='vinyl'&&<div className="mp-v9-needle"/>}
          {mode==='locket'&&<div className="mp-v9-locket-edge"/>}
          {mapModes.has(mode)&&<div className="mp-v9-stamp"><span>MP</span><small>♥ · VIỆT NAM</small></div>}
          {mode==='trail'&&<div className="mp-v9-trail"><i/><i/><i/><i/></div>}
          {mode==='ticket'&&<div className="mp-v9-ticket-stub"><span>ADMIT ONE</span><small>LOVE · 01</small></div>}
          {mode==='newspaper'&&<div className="mp-v9-paper-columns"><i/><i/><i/></div>}
          {(mode==='type'||mode==='grid'||mode==='slide')&&<div className="mp-v9-type-word">LOVE<span>WEDDING / {initials}</span></div>}
          {stars.has(mode)&&<div className="mp-v9-orbit"><i/><i/><i/></div>}
        </div>
        {cinemaModes.has(mode)&&<div className="mp-v9-film-count"><i/><i/><i/><i/><i/></div>}
        <div className="mp-v9-glints"><i/><i/><i/><i/><i/><i/></div>
        </>}
      </div>
      <div className="mp-v9-copy">
        {!titleAboveArt && heading}
        <p className="mp-v9-invite">{guestGreeting==='friendly'?'Thân mời':'Trân trọng kính mời'}<strong>{guestName||'bạn và người thương'}</strong></p>
        {(sealed || envelope) && <p className="mp-v93-seal-hint" aria-hidden="true">Chạm dấu sáp để mở thiệp</p>}
        {!envelope && openButton}
      </div>
  </div>;
  return <div className="invitation-gate mp-v9-entrance" data-opening-style={style} data-opening-layout={design.layout}
    data-opening={openingActive?'opening':'closed'} data-v9-mode={mode} data-v9-material={material} data-v9-format={format} data-v91-doodle={restoreDoodle||undefined} data-v91-receipt={slowReceipt||undefined} data-v93-unified={unified||undefined} data-v93-sealed={sealed||undefined}
    data-v94-artwork={artwork} data-v95-scene={scene}
    style={{'--mp-v9-duration':duration+'ms'} as CSSProperties} role="region" aria-label="Mở thiệp mời cưới">
    <div className="mp-v9-ambient" aria-hidden="true"><i/><i/><i/></div>
    {scene === 'doodle' ? <div className="mp-v95-doodle-deck">{invitation}</div> : invitation}
  </div>;
}
