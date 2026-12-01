import { ArrowDownToLine, BookOpen, Camera, Disc3, Flower2, Heart, MailOpen, MapPin, Play, Printer, ScrollText, Sparkles, Ticket, type LucideIcon } from 'lucide-react';
import type {DesignLayout,TemplateDesign} from '../../data/templateDesigns';
import {getSignatureEntrance,type EntranceMode} from '../../data/signatureEntrance';
import {RasterArtwork} from './InvitationIllustrations';
import {ReceiptPrinter} from './InvitationMotifs';
import {optimizedImageSrcSet} from '../../data/optimizedImages';
import type {CSSProperties} from 'react';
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
interface EntryProps {
  design:TemplateDesign;style:OpeningStyle;names:readonly [string,string];date:string;dateLabel:string;
  guestName?:string;guestGreeting:'formal'|'friendly';opening:boolean;onOpen:()=>void;portrait?:string;secondPhoto?:string;portraitPosition?:string;secondPosition?:string;withMusic:boolean;
}
function Photo({src,layout,position,extra=false}:{src?:string;layout:DesignLayout;position?:string;extra?:boolean}){
  const srcSet=optimizedImageSrcSet(src);
  return <div className={'mp-v9-photo'+(extra?' mp-v9-photo--extra':'')}>
    {src?<img src={src} srcSet={srcSet} sizes={srcSet?'(max-width:700px) 78vw, 520px':undefined} alt="" decoding="async" loading="eager" fetchPriority={extra?'low':'high'} style={position?{objectPosition:position}:undefined} draggable={false}/>:<div className="mp-v9-paper-photo"><RasterArtwork layout={layout} className="mp-v9-placeholder" eager/></div>}
    <span aria-hidden="true" className="mp-v9-photo-foot">WEDDING · MP</span>
  </div>;
}
export function SignatureEntrance({design,style,names,date,dateLabel,guestName,guestGreeting,opening,onOpen,portrait,secondPhoto,portraitPosition,secondPosition,withMusic}:EntryProps){
  const profile=getSignatureEntrance(design.layout);
  const {mode,material,edition,format,duration}=profile;
  const Icon=icons[mode]??Sparkles;
  const initials=names.map(n=>n.trim().split(/\s+/).at(-1)?.charAt(0)??'').join(' & ');
  return <div className="invitation-gate mp-v9-entrance" data-opening-style={style} data-opening-layout={design.layout}
    data-opening={opening?'opening':'closed'} data-v9-mode={mode} data-v9-material={material} data-v9-format={format}
    style={{'--mp-v9-duration':duration+'ms'} as CSSProperties} role="region" aria-label="Mở thiệp mời cưới">
    <div className="mp-v9-ambient" aria-hidden="true"><i/><i/><i/></div>
    <div className="mp-v9-scene">
      <div className="mp-v9-stage" aria-hidden="true">
        <div className="mp-v9-stage-border"/>
        {mode==='receipt'&&<div className="mp-v9-printer"><ReceiptPrinter/></div>}
        {cinemaModes.has(mode)&&<div className="mp-v9-film-mark"><span>REC ●</span><span>MP · 01:01</span></div>}
        <div className="mp-v9-object">
          {showSecond.has(mode)&&secondPhoto&&secondPhoto!==portrait&&<Photo src={secondPhoto} layout={design.layout} position={secondPosition} extra/>}
          <div className="mp-v9-card">
            <div className="mp-v9-card-label">{edition}<small>THE WEDDING DAY · {initials}</small></div>
            <Photo src={portrait} layout={design.layout} position={portraitPosition}/>
            <span className="mp-v9-card-date">{dateLabel}</span>
            {mode==='receipt'&&<div className="mp-v9-barcode"/>}
          </div>
          <div className="mp-v9-panel mp-v9-panel--a"><span className="mp-v9-panel-border"/>{paperModes.has(mode)&&<RasterArtwork layout={design.layout} className="mp-v9-paper-art" eager/>}</div>
          <div className="mp-v9-panel mp-v9-panel--b"><span className="mp-v9-panel-border"/></div>
          {(mode==='wax'||mode==='envelope'||mode==='doors'||mode==='ribbon'||mode==='locket'||mode==='press')&&<div className="mp-v9-seal"><span>{mode==='doors'?'囍':initials}</span></div>}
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
      </div>
      <div className="mp-v9-copy">
        <p className="mp-v9-edition">{edition}</p>
        <p className="mp-v9-names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
        <time dateTime={date}>{dateLabel}</time>
        <p className="mp-v9-invite">{guestGreeting==='friendly'?'Thân mời':'Trân trọng kính mời'}<strong>{guestName||'bạn và người thương'}</strong></p>
        <button type="button" className="invitation-gate__open mp-v9-open" disabled={opening} aria-label="Mở thiệp" aria-busy={opening||undefined}
          data-v6-start-music={withMusic?true:undefined} onClick={onOpen}>
          <Icon aria-hidden="true" size={23} strokeWidth={1.7}/><span>{copy[mode]??'Mở thiệp'}</span>
        </button>
      </div>
    </div>
  </div>;
}
