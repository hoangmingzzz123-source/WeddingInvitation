import { ArrowRight, Volume2 } from 'lucide-react';
import type { SignatureInteraction } from '../../data/signatureExperience';
import type { DesignLayout } from '../../data/templateDesigns';
import type { OpeningStyle } from './InvitationOpening';
import { RasterArtwork } from './InvitationIllustrations';
import { OpeningTouch } from './OpeningTouch';
import { ReceiptPrinter } from './InvitationMotifs';

export function SignatureExperienceGate({ interaction, layout, style, names, date, dateLabel, guestName, guestGreeting,
  opening, onOpen, portrait, secondPhoto, withMusic, photoRefresh=false }: {
  interaction:SignatureInteraction;layout:DesignLayout;style:OpeningStyle;names:readonly [string,string];date:string;dateLabel:string;
  guestName?:string;guestGreeting:'formal'|'friendly';opening:boolean;onOpen:(skip?:boolean)=>void;
  portrait?:string;secondPhoto?:string;withMusic:boolean;photoRefresh?:boolean;
}) {
  const effect=interaction.effect;
  return <div className="invitation-gate mp-v6-gate" data-opening-style={style} data-opening-layout={layout}
    data-opening={opening?'opening':'closed'} data-signature-effect={effect} role="region" aria-label="Mở thiệp mời cưới">
    <div className="mp-v6-gate-wash" aria-hidden="true"/>
    <div className="mp-v6-gate-scene">
      <div className="mp-v6-gate-visual" aria-hidden="true">
        <i className="mp-v6-gate-layer mp-v6-gate-layer--a"/><i className="mp-v6-gate-layer mp-v6-gate-layer--b"/>
        {effect==='paper-feed'&&<ReceiptPrinter/>}
        <div className="mp-v6-gate-object">
          <RasterArtwork layout={layout} className="mp-v6-gate-art" eager/>
          {effect==='locket-hinge'&&portrait&&<img className="mp-v6-locket-picture" src={portrait} alt="" decoding="async"/>}
          {effect==='sticker-stack'&&portrait&&<img className="mp-v6-stack-photo mp-v6-stack-photo--a" src={portrait} alt="" decoding="async"/>}
          {effect==='sticker-stack'&&secondPhoto&&<img className="mp-v6-stack-photo mp-v6-stack-photo--b" src={secondPhoto} alt="" decoding="async"/>}
          {effect==='record-cue'&&<i className="mp-v6-record-needle"/>}
          {effect==='constellation'&&<span className="mp-v6-star-line"><i/><i/><i/></span>}
          {(effect==='trail-draw'||effect==='scene-cut'||effect==='film-pass')&&<span className="mp-v6-effect-meter"><i/><i/><i/><i/><i/><i/></span>}
        </div>
      </div>
      <div className="mp-v6-gate-copy">
        <p className="invitation-gate__caption">{photoRefresh?'Thiệp mời cưới':interaction.title}</p>
        <p className="invitation-gate__names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
        <time dateTime={date}>{dateLabel}</time>
        <p className="invitation-gate__guest">{guestGreeting==='friendly'?'Thân mời':'Trân trọng kính mời'} <strong>{guestName||'bạn và người thương'}</strong></p>
        <div className="mp-v6-gate-actions">
          {photoRefresh?<OpeningTouch style={style} effect={effect} opening={opening} withMusic={withMusic} onOpen={()=>onOpen()}/>:<>
          <button className="invitation-gate__open" type="button" disabled={opening} data-v6-start-music={withMusic?true:undefined} onClick={()=>onOpen()}>
            {opening?(effect==='paper-feed'?'Đang in thiệp…':'Đang mở thiệp…'):interaction.action}{withMusic?<Volume2 aria-hidden="true"/>:<ArrowRight aria-hidden="true"/>}
          </button>
          <button className="invitation-gate__skip" type="button" disabled={opening} onClick={()=>onOpen(true)}>Xem ngay nội dung thiệp{withMusic?' (không nhạc)':''}</button></>}
        </div>
      </div>
    </div>
  </div>;
}
