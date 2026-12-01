import { ArrowRight, Flower2 } from 'lucide-react';
import { ConceptFrame, ReceiptPrinter } from './InvitationMotifs';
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

export function InvitationOpening({ design, names, date, dateLabel, guestName, guestGreeting, opening, onOpen }: {
  design: TemplateDesign; names: readonly [string, string]; date: string; dateLabel: string;
  guestName?: string; guestGreeting: 'formal' | 'friendly'; opening: boolean; onOpen: (skip?: boolean) => void;
}) {
  const style = openingStyles[design.layout];
  const copy = styles[style];
  const initials = names.map(name => name.trim().split(/\s+/).at(-1)?.charAt(0) || '').join(' & ');
  return (
    <div className="invitation-gate" data-opening-style={style} data-opening-layout={design.layout} data-opening={opening ? 'opening' : 'closed'} role="region" aria-label="Mở thiệp mời cưới">
      <div className="invitation-gate__ambient" aria-hidden="true" />
      <div className="invitation-gate__stage">
        <div className="invitation-gate__layer invitation-gate__layer--one" aria-hidden="true" />
        <div className="invitation-gate__layer invitation-gate__layer--two" aria-hidden="true" />
        {style==='receipt'&&<ReceiptPrinter/>}
        <div className="invitation-gate__card">
          <ConceptFrame layout={design.layout}/>
          {style==='newsprint'&&<div className="mp-gazette-gate-masthead" aria-hidden="true"><small>EXTRA · WEDDING EDITION</small><strong>LOVE GAZETTE</strong><span>THE GOOD NEWS</span></div>}
          {style==='popup'&&<div className="mp-popup-gate-fold" aria-hidden="true"><i/><i/><i/></div>}
          <div className="invitation-gate__signature" aria-hidden="true">{style==='popup'?<Flower2 size={27}/>:style === 'envelope' || style === 'book' || style === 'locket' ? initials : design.motif}</div>
          <p className="invitation-gate__caption">{copy.caption}</p>
          <p className="invitation-gate__names"><span>{names[0]}</span><i>&amp;</i><span>{names[1]}</span></p>
          <time dateTime={date}>{dateLabel}</time>
          <p className="invitation-gate__guest">{guestGreeting === 'friendly' ? 'Thân mời' : 'Trân trọng kính mời'} <strong>{guestName || 'bạn và người thương'}</strong></p>
          <button className="invitation-gate__open" type="button" disabled={opening} onClick={() => onOpen()}>
            {design.layout === 'wax-letter' ? 'Mở dấu sáp' : copy.button} <ArrowRight aria-hidden="true" />
          </button>
          <button className="invitation-gate__skip" type="button" disabled={opening} onClick={() => onOpen(true)}>Xem ngay nội dung thiệp</button>
        </div>
      </div>
      <span className="invitation-gate__edition" aria-hidden="true">WEDDING INVITATION · {design.motif}</span>
    </div>
  );
}
