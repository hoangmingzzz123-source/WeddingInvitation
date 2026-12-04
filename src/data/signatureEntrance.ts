import type {StudioEditionId} from './studioEditions';
import type {DesignLayout, TemplateDesign} from './templateDesigns';
import { ENTRANCE_REFINEMENT_PRESENTATION, STATIONERY_ENTRANCE_PRESENTATION, hasPortraitEntrancePresentation, hasReceiptPrintPresentation, type PresentationVersion } from './presentationVersions';
export type EntranceMode='envelope'|'wax'|'doors'|'scroll'|'ribbon'|'book'|'fold'|'postcard'|'passport'|'ticket'|'trail'|'sunset'|'curtain'|'shutter'|'filmstrip'|'projector'|'stack'|'doodle'|'arch'|'petals'|'leaf'|'wash'|'split'|'crystal'|'orbit'|'stars'|'chrome'|'type'|'grid'|'press'|'slide'|'vinyl'|'locket'|'receipt'|'popup'|'vellum'|'newspaper';
type Material='ivory'|'gold'|'velvet'|'lacquer'|'linen'|'ink'|'silver'|'pastel'|'polaroid'|'kraft'|'garden'|'film'|'blue'|'brocade';
export type EntranceProfile={mode:EntranceMode;material:Material;edition:string;duration:number;format:'spread'|'portrait'|'panorama'};
const p=(mode:EntranceMode,material:Material,edition:string,duration:number,format:EntranceProfile['format']='spread'):EntranceProfile=>({mode,material,edition,duration,format});
const gardenModes = new Set<EntranceMode>(['arch','petals','leaf','wash','popup']);
const orbitModes = new Set<EntranceMode>(['crystal','orbit','stars','chrome']);

export function stationeryScene(design: TemplateDesign, mode: EntranceMode) {
  if (mode === 'envelope' || mode === 'wax') return 'envelope';
  if (mode === 'scroll' || mode === 'doodle') return mode;
  if (mode === 'curtain' || mode === 'shutter') return 'curtain';
  if (orbitModes.has(mode)) return 'orbit';
  if (gardenModes.has(mode) || design.layout === 'diptych' || (design.family === 'botanical' && mode !== 'trail')) return 'garden';
}
/** Every released design has an explicit art direction. Mechanisms may share
 * physical principles, but their material, format, edition and pacing differ. */
export const signatureEntranceProfiles={
  arch:p('arch','garden','Sen ngọc · Lời hẹn thanh nhã',1560,'portrait'),
  letterbox:p('shutter','gold','Wedding Cinema · Opening credits',1640,'panorama'),
  scroll:p('scroll','lacquer','HỶ SỰ · Ngày lành tháng tốt',1700,'portrait'),
  postcard:p('postcard','kraft','Phố Hội · Một bưu thiếp thương nhau',1550),
  bleed:p('petals','garden','Verdant Veil · Vườn xanh',1680,'portrait'),
  collage:p('stack','polaroid','TỤI MÌNH CƯỚI RỒI!',1610),
  filmstrip:p('filmstrip','film','Vintage Film · 35 mm',1730,'panorama'),
  frame:p('envelope','gold','Gold frame · Private invitation',1540,'portrait'),
  poster:p('projector','film','Cinematic Love Story',1670,'panorama'),
  split:p('split','garden','Olive Garden · The editorial',1630),
  watercolor:p('wash','pastel','A watercolor love letter',1700),
  seal:p('doors','lacquer','SONG HỶ · Lời mời hai nhà',1670,'portrait'),
  passport:p('passport','blue','Riviera · Love passport',1580),
  garden:p('petals','linen','Hoa Mộc · Fine botanical',1620),
  ticket:p('ticket','kraft','SUMMER · Wedding boarding pass',1590,'panorama'),
  crystal:p('crystal','silver','Crystal bloom · A reflection of us',1530),
  orb:p('orbit','silver','Soft Orbit · Two hearts',1490),
  grid:p('grid','blue','MODERN · EDITION 01',1450),
  type:p('type','ivory','The minimal edition',1410),
  folded:p('fold','linen','Paper Fold · A note to you',1560),
  slide:p('slide','ivory','A clean new chapter',1400,'panorama'),
  sunset:p('sunset','kraft','Tropical Sunset · A golden hour',1670,'panorama'),
  classic:p('envelope','ivory','An invitation in ivory',1510,'portrait'),
  ribbon:p('ribbon','pastel','Blush Floral · Tied with love',1660,'portrait'),
  diptych:p('split','pastel','Soft Fade · Two portraits',1520),
  lacquer:p('doors','brocade','THIỆP HỒNG · Hai họ sum vầy',1710,'portrait'),
  polaroid:p('stack','kraft','Sepia · Instant memory',1580,'portrait'),
  leaf:p('leaf','garden','Green Elegance · A little leaf',1540),
  crest:p('wax','gold','Art Nouveau · House crest',1620,'portrait'),
  storybook:p('book','pastel','Rose Storybook · Chapter one',1740,'portrait'),
  porcelain:p('scroll','blue','NÉT VIỆT · Lam sứ',1680,'portrait'),
  screen:p('curtain','velvet','Burgundy Cinema · Presenting',1710,'panorama'),
  monogram:p('press','linen','Letterpress Atelier · Imprint',1530),
  lace:p('ribbon','ivory','Ribbon Reverie · Lace & silk',1680),
  kinetic:p('type','blue','Blue Hour · Moving type',1490,'panorama'),
  vinyl:p('vinyl','velvet','CHERRY DISCO · SIDE A',1660),
  celestial:p('stars','blue','Lunar Promise · A sky for two',1740),
  magazine:p('book','ink','Silk Noir · The cover issue',1650,'portrait'),
  'cover-issue':p('book','linen','THE WEDDING JOURNAL · Vol. 01',1720,'portrait'),
  'wax-letter':p('wax','ivory','Sealed with Love · Gửi riêng bạn',1760,'portrait'),
  'memory-journal':p('stack','linen','Little Memories · Our scrapbook',1650),
  premiere:p('curtain','film','AFTERGLOW · Premiere night',1800,'panorama'),
  newsprint:p('newspaper','ink','THE LOVE GAZETTE · EXTRA',1720),
  'popup-theatre':p('popup','garden','The Paper Garden · Pop-up',1770),
  'doodle-card':p('doodle','pastel','Little Big Day · A pocket of love',1690),
  'velvet-locket':p('locket','velvet','Velvet Nocturne · Keepsake',1780),
  'receipt-roll':p('receipt','silver','LOVE RECEIPT · No. 01',1840,'portrait'),
  'garden-ballroom':p('arch','pastel','Garden Ballad · A floral stage',1760),
  'vellum-pearl':p('vellum','ivory','Vellum & Pearl · A translucent note',1680,'portrait'),
  'embossed-atelier':p('press','gold','Embossed Atelier · Blind emboss',1620,'portrait'),
  'vietnamese-silk-brocade':p('doors','brocade','GẤM LỤA · Hỷ sự',1810),
  'our-place':p('trail','garden','Our Place · Where our story began',1710),
  'moonlit-chrome':p('chrome','silver','Moonlit Chrome · Light refraction',1610,'panorama'),
  'pressed-flower-diary':p('book','garden','Pressed Flower Diary · A keepsake',1790,'portrait'),
  'love-in-six-scenes':p('filmstrip','ink','Six Scenes · A wedding film',1780,'panorama'),
  'the-love-trail':p('trail','kraft','The Love Trail · A place called us',1785),
} satisfies Record<Exclude<DesignLayout, StudioEditionId>,EntranceProfile>;

const studioEntranceProfiles = {
  'vuon-olive': p('leaf', 'garden', 'Vườn Ô Liu', 950, 'portrait'),
  'lua-son': p('doors', 'lacquer', 'Lụa Son', 1020, 'portrait'),
  'thu-gui-ngay-xua': p('stack', 'kraft', 'Thư Gửi Ngày Xưa', 860, 'spread'),
  'anh-trang-lam': p('shutter', 'blue', 'Ánh Trăng Lam', 910, 'panorama'),
} satisfies Record<StudioEditionId,EntranceProfile>;

const allSignatureEntranceProfiles: Record<DesignLayout, EntranceProfile> = { ...signatureEntranceProfiles, ...studioEntranceProfiles };

export function getSignatureEntrance(layout: DesignLayout, release?: PresentationVersion): EntranceProfile {
  const profile = allSignatureEntranceProfiles[layout];
  if (profile.mode === 'receipt') {
    if (release && hasReceiptPrintPresentation(release)) return { ...profile, duration: 5600 };
    if (release === ENTRANCE_REFINEMENT_PRESENTATION) return { ...profile, duration: 2880 };
  }
  if (release && hasPortraitEntrancePresentation(release) && (profile.mode === 'wax' || profile.mode === 'envelope'))
    return { ...profile, duration: 2250 };
  if (release === STATIONERY_ENTRANCE_PRESENTATION && profile.mode === 'doodle')
    return { ...profile, duration: 1080 };
  return profile;
}
export const entranceModeLabels:Record<EntranceMode,string>={
  envelope:'Mở phong thư',wax:'Mở dấu sáp',doors:'Mở cánh cửa',scroll:'Trải cuộn thiệp',ribbon:'Tháo dải lụa',book:'Lật bìa thiệp',
  fold:'Bung nếp giấy',postcard:'Lật bưu thiếp',passport:'Đóng dấu hộ chiếu',ticket:'Xé cuống vé',trail:'Vẽ đường hành trình',
  sunset:'Mở màn hoàng hôn',curtain:'Mở rèm sân khấu',shutter:'Mở khung điện ảnh',filmstrip:'Chạy cuộn phim',projector:'Quét ánh sáng phim',
  stack:'Xòe chồng ảnh',doodle:'Mở album vẽ tay',arch:'Mở cổng hoa',petals:'Cánh hoa nở',leaf:'Lá mở theo chiều gió',wash:'Loang màu nước',
  split:'Tách hai khung ảnh',crystal:'Xoay pha lê',orbit:'Xoay quỹ đạo',stars:'Nối dải sao',chrome:'Quét ánh bạc',
  type:'Chuyển động chữ',grid:'Mở lưới ảnh',press:'Ép dấu nổi',slide:'Trượt thẻ',vinyl:'Đặt kim lên đĩa',
  locket:'Mở mặt dây kỷ niệm',receipt:'In giấy từ máy in',popup:'Bung thiệp pop-up',vellum:'Trượt giấy mờ',newspaper:'Mở nếp báo cưới',
};
