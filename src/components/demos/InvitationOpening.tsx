import { getStudioEdition } from '../../data/studioEditions';
import { StudioEditionCover } from './StudioEditionCover';
import { ArrowRight, Flower2 } from 'lucide-react';
import { useInvitationPresentation } from './InvitationPresentation';
import { hasReceiptPrintPresentation, hasUnifiedEntrancePresentation, hasRefinedEntrancePresentation, hasEntrancePresentation, hasArtDirection, hasIllustratedPresentation, hasRasterPresentation, hasExperiencePresentation, hasPhotoPresentation } from '../../data/presentationVersions';
import { ConceptIllustration, hasIllustratedTheme, RasterArtwork } from './InvitationIllustrations';
import { SignatureArtmark } from './SignatureArtwork';
import { getInvitationArt } from '../../data/invitationArtDirection';
import { ConceptFrame, ReceiptPrinter } from './InvitationMotifs';
import { getSignatureInteraction } from '../../data/signatureExperience';
import { OpeningTouch } from './OpeningTouch';
import { SignatureEntrance } from './SignatureEntrance';
import { ReceiptPrintEntrance } from './ReceiptPrintEntrance';
import { getSignatureEntrance } from '../../data/signatureEntrance';
import { SignatureExperienceGate } from './SignatureExperienceGate';
import type { DesignLayout, TemplateDesign } from '../../data/templateDesigns';

export type OpeningStyle = 'envelope' | 'ceremonial' | 'scroll' | 'ribbon' | 'book' | 'cinema' | 'scrapbook' | 'postcard' | 'botanical' | 'celestial' | 'type' | 'vinyl' | 'newsprint' | 'popup' | 'doodle' | 'locket' | 'receipt' | 'ballroom';

// Each cover explicitly chooses a matching entrance; new layouts must declare one.
export const openingStyles: Record<DesignLayout, OpeningStyle> = {
  arch: 'botanical', letterbox: 'cinema', scroll: 'scroll', postcard: 'postcard',
  bleed: 'botanical', collage: 'scrapbook', filmstrip: 'cinema', frame: 'envelope',
  poster: 'cinema', split: 'botanical', watercolor: 'ribbon', seal: 'ceremonial',
  passport: 'postcard', garden: 'botanical', ticket: 'postcard', crystal: 'celestial',
  orb: 'celestial', grid: 'type', type: 'type', folded: 'envelope', slide: 'type',
  sunset: 'postcard', classic: 'envelope', ribbon: 'ribbon', diptych: 'ribbon',
  lacquer: 'ceremonial', polaroid: 'scrapbook', leaf: 'botanical', crest: 'ceremonial',
  storybook: 'book', porcelain: 'scroll', screen: 'cinema', monogram: 'envelope',
  lace: 'ribbon', kinetic: 'type', vinyl: 'vinyl', celestial: 'celestial',
  magazine: 'book', 'cover-issue': 'book', 'wax-letter': 'envelope',
  'memory-journal': 'scrapbook', premiere: 'cinema', newsprint:'newsprint', 'popup-theatre':'popup',
  'doodle-card':'doodle', 'velvet-locket':'locket', 'receipt-roll':'receipt', 'garden-ballroom':'ballroom',
  'vuon-olive':'botanical', 'lua-son':'ceremonial', 'thu-gui-ngay-xua':'scrapbook', 'anh-trang-lam':'cinema',
  'vellum-pearl':'envelope', 'embossed-atelier':'type', 'vietnamese-silk-brocade':'ceremonial', 'our-place':'botanical',
  'moonlit-chrome':'celestial', 'pressed-flower-diary':'book', 'love-in-six-scenes':'cinema', 'the-love-trail':'postcard',
};

const styles: Record<OpeningStyle, { caption: string; button: string }> = {
  envelope: { caption: 'Một lá thư gửi riêng bạn', button: 'Mở phong thư' },
  ceremonial: { caption: 'Lời mời trân quý từ hai gia đình', button: 'Mở thiếp hồng' },
  scroll: { caption: 'Ngày lành · Duyên đẹp', button: 'Mở cuộn thiệp' },
  ribbon: { caption: 'Một lời hẹn thật dịu dàng', button: 'Tháo dải lụa' },
  book: { caption: 'Chương mới của hai chúng mình', button: 'Lật trang đầu' },
  cinema: { caption: 'A wedding premiere', button: 'Bắt đầu thước phim' },
  scrapbook: { caption: 'Một kỷ niệm dành cho bạn', button: 'Mở trang kỷ niệm' },
  postcard: { caption: 'Bưu thiếp từ hành trình yêu', button: 'Khám phá bưu thiếp' },
  botanical: { caption: 'Một lời mời, một mùa yêu', button: 'Khám phá thiệp' },
  celestial: { caption: 'Một ngày được viết trên những vì sao', button: 'Chạm để mở' },
  type: { caption: 'The wedding edition', button: 'Mở lời mời' },
  vinyl: { caption: 'Our favourite love song', button: 'Bật bản tình ca' },
  newsprint: {caption:'Tin đặc biệt · Chúng mình sắp cưới',button:'Mở bản tin ngày cưới'},
  popup: {caption:'Một khu vườn nở hoa vì bạn',button:'Mở thiệp pop-up'},
  doodle: {caption:'Lời mời nhỏ cho ngày rất lớn',button:'Mở tấm thiệp vẽ tay'},
  locket: {caption:'A keepsake for a lifetime',button:'Mở mặt dây kỷ niệm'},
  receipt: {caption:'Một hóa đơn hạnh phúc',button:'In lời mời của bạn'},
  ballroom: {caption:'Một khu vườn, một bản tình ca',button:'Mở màn sân khấu'},
};

export function InvitationOpening({ design, names, date, dateLabel, guestName, guestGreeting, opening, onOpen, portrait, secondPhoto, portraitPosition, secondPosition, withMusic = false, hasOwnPortrait = false }: {
  design: TemplateDesign; names: readonly [string, string]; date: string; dateLabel: string;
  guestName?: string; guestGreeting: 'formal' | 'friendly'; opening: boolean; onOpen: (skip?: boolean) => void;
  portrait?:string;secondPhoto?:string;portraitPosition?:string;secondPosition?:string;withMusic?:boolean;hasOwnPortrait?:boolean;
}) {
  const release=useInvitationPresentation();
  const edition = getStudioEdition(design.layout);
  if (edition) return <StudioEditionCover design={design} edition={edition} names={names} date={date} dateLabel={dateLabel}
    hero={portrait} heroPosition={portraitPosition} secondary={secondPhoto}
    greeting={`${guestGreeting === 'friendly' ? 'Thân mời' : 'Trân trọng kính mời'} ${guestName || 'bạn và người thương'}`}
    gate={{ opening, onOpen, withMusic, style: openingStyles[design.layout] }}/>;

  if (hasReceiptPrintPresentation(release) && design.layout === 'receipt-roll') {
    return <ReceiptPrintEntrance names={names} date={date} dateLabel={dateLabel} guestName={guestName}
      guestGreeting={guestGreeting} unified={hasUnifiedEntrancePresentation(release)} portrait={portrait} portraitPosition={portraitPosition} withMusic={withMusic}
      duration={getSignatureEntrance(design.layout, release).duration} onReveal={() => onOpen(true)}/>;
  }
  if (hasEntrancePresentation(release)) {
    const refinedEntrance = hasRefinedEntrancePresentation(release);
    return <SignatureEntrance key={design.layout} design={design} style={openingStyles[design.layout]} names={names}
      date={date} dateLabel={dateLabel} guestName={guestName} guestGreeting={guestGreeting} opening={opening}
      onOpen={() => onOpen()} onReveal={refinedEntrance ? () => onOpen(true) : undefined}
      portrait={portrait} secondPhoto={secondPhoto} portraitPosition={portraitPosition}
      secondPosition={secondPosition} withMusic={withMusic} hasOwnPortrait={hasOwnPortrait} restoreDoodle={refinedEntrance && design.layout === 'doodle-card'}/>;
  }
  const revised=hasIllustratedPresentation(release);
  const rasterDirected=hasRasterPresentation(release);
  const identity=hasArtDirection(release)?getInvitationArt(design.layout):undefined;
  const style = openingStyles[design.layout];
  const copy = styles[style];
  const v6=hasExperiencePresentation(release);
  const photoRefresh=hasPhotoPresentation(release);
  const interaction=v6?getSignatureInteraction(design.layout):undefined;
  if (interaction) return <SignatureExperienceGate interaction={interaction} layout={design.layout} style={style}
    names={names} date={date} dateLabel={dateLabel} guestName={guestName} guestGreeting={guestGreeting}
    opening={opening} onOpen={onOpen} portrait={portrait} secondPhoto={secondPhoto} withMusic={withMusic} photoRefresh={photoRefresh}/>;
  const initials = names.map(name => name.trim().split(/\s+/).at(-1)?.charAt(0) || '').join(' & ');
  if (revised && style==='receipt') return (
    <div className="invitation-gate mp-v2-receipt-gate" data-opening-style={style} data-opening-layout={design.layout} data-opening={opening?'opening':'closed'} role="region" aria-label="Mở thiệp mời cưới">
      <div className="mp-v2-press-stage">
        <ReceiptPrinter/>
        <div className="mp-v2-feed-window">
          <div className="mp-v2-feed-paper">
            <small>MP LOVE PRESS · SERIAL 01</small><strong>LOVE RECEIPT</strong>
            <div className="mp-v2-feed-dash"/>
            {identity&&!rasterDirected?<SignatureArtmark layout={design.layout} className="mp-v3-gate-mark mp-v2-feed-art" chapter="gate"/>:<ConceptIllustration layout={design.layout} motif="rings" className="mp-v2-feed-art" eager/>}
            <p className="mp-v2-feed-names">{names[0]} <i>&amp;</i> {names[1]}</p>
            <time dateTime={date}>{dateLabel}</time>
            <p>{guestGreeting==='friendly'?'Thân mời':'Trân trọng kính mời'} {guestName||'bạn và người thương'}</p>
            <div className="mp-receipt-bars"/><small>VALID FOR A LIFETIME</small>
          </div>
        </div>
        <div className="mp-v2-press-controls">
          <button className="invitation-gate__open" disabled={opening} type="button" onClick={()=>onOpen()}>{opening?'Đang in thiệp…':identity?.button??copy.button}<ArrowRight aria-hidden="true"/></button>
          <button className="invitation-gate__skip" disabled={opening} type="button" onClick={()=>onOpen(true)}>Xem ngay nội dung thiệp</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="invitation-gate" data-opening-style={style} data-opening-layout={design.layout} data-opening={opening ? 'opening' : 'closed'} role="region" aria-label="Mở thiệp mời cưới">
      <div className="invitation-gate__ambient" aria-hidden="true" />
      <div className="invitation-gate__stage">
        <div className="invitation-gate__layer invitation-gate__layer--one" aria-hidden="true" />
        <div className="invitation-gate__layer invitation-gate__layer--two" aria-hidden="true" />
        {style==='receipt'&&<ReceiptPrinter/>}
        <div className="invitation-gate__card">
          <ConceptFrame layout={design.layout}/>
          {identity&&!hasIllustratedTheme(design.layout)&&(rasterDirected?<RasterArtwork layout={design.layout} className="mp-v4-gate-mark" eager/>:<SignatureArtmark layout={design.layout} className="mp-v3-gate-mark" chapter="gate"/>)}
          {revised&&hasIllustratedTheme(design.layout)&&<div className="mp-v2-gate-art"><ConceptIllustration layout={design.layout} motif={style==='locket'?'letter':'couple'} eager/></div>}
          {style==='newsprint'&&<div className="mp-gazette-gate-masthead" aria-hidden="true"><small>EXTRA · WEDDING EDITION</small><strong>LOVE GAZETTE</strong><span>THE GOOD NEWS</span></div>}
          {style==='popup'&&<div className="mp-popup-gate-fold" aria-hidden="true"><i/><i/><i/></div>}
          <div className="invitation-gate__signature" aria-hidden="true">{style==='popup'?<Flower2 size={27}/>:style === 'envelope' || style === 'book' || style === 'locket' ? initials : design.motif}</div>
          <p className="invitation-gate__caption">{photoRefresh?'Thiệp mời cưới':identity?.name??copy.caption}</p>
          <p className="invitation-gate__names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
          <time dateTime={date}>{dateLabel}</time>
          <p className="invitation-gate__guest">{guestGreeting === 'friendly' ? 'Thân mời' : 'Trân trọng kính mời'} <strong>{guestName || 'bạn và người thương'}</strong></p>
          {photoRefresh?<OpeningTouch style={style} opening={opening} withMusic={withMusic} onOpen={()=>onOpen()}/>:<>
          <button className="invitation-gate__open" type="button" disabled={opening} data-v6-start-music={v6&&withMusic?true:undefined} onClick={() => onOpen()}>
            {identity?.button??(design.layout === 'wax-letter' ? 'Mở dấu sáp' : copy.button)} <ArrowRight aria-hidden="true" />{v6&&withMusic?<small> · Có nhạc</small>:null}
          </button>
          <button className="invitation-gate__skip" type="button" disabled={opening} onClick={() => onOpen(true)}>Xem ngay nội dung thiệp{v6&&withMusic?' (không nhạc)':null}</button></>}
        </div>
      </div>
      <span className="invitation-gate__edition" aria-hidden="true">WEDDING INVITATION · {design.motif}</span>
    </div>
  );
}
