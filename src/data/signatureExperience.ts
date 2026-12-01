import type { TemplateDesign } from './templateDesigns';
import type { TemplateTier } from './templates';

export const signatureV6Layouts = [
  'vellum-pearl', 'embossed-atelier', 'vietnamese-silk-brocade', 'our-place',
  'moonlit-chrome', 'pressed-flower-diary', 'love-in-six-scenes', 'the-love-trail',
] as const;
export type SignatureV6Layout = typeof signatureV6Layouts[number];
export type SignatureEffect = 'house-lights'|'film-pass'|'magazine-turn'|'wax-release'|'sticker-stack'|'locket-hinge'|'petal-bloom'|'paper-feed'|'record-cue'|'constellation'|'newspaper-fold'|'pop-up-stage'|'vellum-slide'|'cotton-press'|'brocade-part'|'watercolor-wash'|'chrome-sweep'|'pressed-page'|'scene-cut'|'trail-draw';
type ExperienceTrack = 'piano'|'acoustic'|'jazz'|'heritage'|'cinematic';
export interface SignatureInteraction {
  effect: SignatureEffect;
  title: string;
  action: string;
  duration: number;
  track: ExperienceTrack;
}
interface SignatureConcept {
  name: string; style: string; description: string; tier: TemplateTier;
  features: readonly string[]; featured: boolean;
  design: TemplateDesign;
  art: { src: string; thumbnail: string; width: number; height: number };
  interaction: SignatureInteraction;
}
const interaction = (effect:SignatureEffect,title:string,action:string,duration:number,track:ExperienceTrack):SignatureInteraction => ({effect,title,action,duration,track});
const makeConcept = (
  id:SignatureV6Layout, name:string, style:string, description:string, tier:TemplateTier, featured:boolean,
  layout:Pick<TemplateDesign,'family'|'palette'|'typeface'|'motion'|'gallery'|'photoTheme'|'photoOffset'|'motif'|'storyTitle'|'storySubtitle'|'cover'>,
  artWidth:number, artHeight:number, features:readonly string[], effect:SignatureInteraction,
):SignatureConcept => ({
  name,style,description,tier,featured,features,design:{...layout,layout:id,isNew:true},
  art:{src:'/images/releases/signature-v6/'+id+'.webp',thumbnail:'/images/releases/signature-v6/thumb-'+id+'.webp',width:artWidth,height:artHeight},interaction:effect,
});
export const signatureV6Concepts = {
  'vellum-pearl':makeConcept('vellum-pearl','Vellum & Pearl','Giấy mờ & ngọc trai','Một lớp giấy mờ trượt đi để lộ ảnh cưới và lời mời trên tông kem ngọc trai.','199k',true,
    {family:'romantic',palette:['#f8f4eb','#383c31','#766444','#655e4e','#dfdfd2'],typeface:'italic',motion:'unfold',gallery:'portrait',photoTheme:'hanoiStudio',photoOffset:1,motif:'◌',storyTitle:'Một lời mời dịu dàng',storySubtitle:'Từng lớp giấy, từng điều thương.'},
    342,307,['Trượt giấy mờ','Ngọc trai','Ảnh chân dung','RSVP'],interaction('vellum-slide','Một lời mời dưới lớp giấy mờ','Trượt lớp giấy',750,'piano')),
  'embossed-atelier':makeConcept('embossed-atelier','The Embossed Atelier','Giấy cotton dập nổi','Bố cục tối giản theo tinh thần atelier, với tên cô dâu chú rể mô phỏng ép nổi trên giấy cotton.','159k',true,
    {family:'editorial',palette:['#f7f1e4','#3c3025','#836947','#675342','#e8dac3'],typeface:'classic',motion:'shimmer',gallery:'diptych',photoTheme:'hanoiStudio',photoOffset:2,motif:'◇',storyTitle:'Dấu ấn của hai người',storySubtitle:'Một lời hứa được lưu trên giấy.'},
    262,342,['Ép nổi monogram','Giấy cotton','Editorial','RSVP'],interaction('cotton-press','Bản in giới hạn dành cho bạn','Mở bản in dập nổi',680,'piano')),
  'vietnamese-silk-brocade':makeConcept('vietnamese-silk-brocade','Vietnamese Silk Brocade','Gấm Việt đương đại','Gấm đỏ và sen vàng khai mở như hai vạt lụa. Phù hợp lễ gia tiên và thiệp hai họ.','199k',true,
    {family:'heritage',palette:['#641c25','#fff3d7','#e9c17b','#f2d7b4','#872e38'],typeface:'classic',motion:'ribbon',gallery:'diptych',photoTheme:'giaTien',photoOffset:0,motif:'囍',storyTitle:'Gấm thêu lời hẹn',storySubtitle:'Hai nhà sum họp, một nhà thêm vui.'},
    337,342,['Hai vạt gấm','Nét sen thêu','Lễ gia tiên','Lời chúc'],interaction('brocade-part','Lời mời trân trọng từ hai gia đình','Vén đôi vạt lụa',840,'heritage')),
  'our-place':makeConcept('our-place','Our Place','Lễ đường màu nước','Minh họa màu nước khơi mở câu chuyện về nơi gặp gỡ; ảnh thật và chỉ đường vẫn được trình bày riêng.','199k',true,
    {family:'botanical',palette:['#fbf5e9','#344737','#986147','#655646','#e0e4d0'],typeface:'serif',motion:'drift',gallery:'postcards',photoTheme:'garden',photoOffset:2,motif:'✧',storyTitle:'Nơi chúng mình chọn bên nhau',storySubtitle:'Một ngày đáng nhớ ở một nơi thật thương.'},
    342,304,['Lễ đường màu nước','Ảnh bưu thiếp','Thông tin địa điểm','RSVP'],interaction('watercolor-wash','Một nơi để gặp nhau','Mở tranh màu nước',820,'acoustic')),
  'moonlit-chrome':makeConcept('moonlit-chrome','Moonlit Chrome','Ánh bạc & đêm xanh','Bề mặt bạc phản sáng, nền xanh đêm và ảnh cưới đặt như một tác phẩm trong gallery.','199k',false,
    {family:'modern',palette:['#151d32','#f0f3fb','#9db7e5','#c0cce1','#2b3859'],typeface:'sans',motion:'shimmer',gallery:'wide',photoTheme:'modernCeremony',photoOffset:1,motif:'☾',storyTitle:'Under a silver moon',storySubtitle:'Một đêm dành riêng cho đôi mình.'},
    342,314,['Ánh chrome quét','Bố cục gallery','Ảnh rộng','Video cưới'],interaction('chrome-sweep','Đêm bạc sẽ mở màn','Đón ánh trăng',720,'cinematic')),
  'pressed-flower-diary':makeConcept('pressed-flower-diary','Pressed Flower Diary','Nhật ký hoa ép','Hoa ép trên giấy thủ công, ảnh kỷ niệm xen giữa các trang nhật ký.','159k',false,
    {family:'botanical',palette:['#f3ebef','#43394c','#7c627b','#655669','#decedc'],typeface:'italic',motion:'unfold',gallery:'polaroid',photoTheme:'garden',photoOffset:4,motif:'✿',storyTitle:'Một trang dành cho chúng mình',storySubtitle:'Giữ lại những điều bình dị.'},
    342,286,['Lật nhật ký','Hoa ép thủ công','Album polaroid','RSVP'],interaction('pressed-page','Kỷ niệm cất trong từng trang','Mở trang nhật ký',820,'acoustic')),
  'love-in-six-scenes':makeConcept('love-in-six-scenes','Love in Six Scenes','Phim dọc sáu cảnh','Bố cục khung dọc và các điểm đến theo chương; xem như phim ngắn nhưng vẫn đọc và cuộn tự do.','199k',false,
    {family:'cinema',palette:['#211a19','#fcf2df','#dfaf70','#ddc8ad','#4c3430'],typeface:'mono',motion:'film',gallery:'strip',photoTheme:'modernCeremony',photoOffset:4,motif:'▶',storyTitle:'Love, in six scenes',storySubtitle:'Những khoảnh khắc làm nên câu chuyện.'},
    342,341,['Khung phim dọc','Thanh chuyển cảnh','Xem tự do','Video cưới'],interaction('scene-cut','Cuộn phim của hai chúng mình','Bắt đầu cảnh đầu tiên',740,'cinematic')),
  'the-love-trail':makeConcept('the-love-trail','The Love Trail','Bản đồ hành trình','Bưu thiếp bản đồ kể chuyện theo điểm dừng; bản đồ chỉ đường thực tế được đặt ở phần địa điểm.','199k',false,
    {family:'destination',palette:['#f8eddd','#3f3d31','#9b5438','#6a5142','#dcdcc9'],typeface:'serif',motion:'reveal',gallery:'postcards',photoTheme:'coastal',photoOffset:2,motif:'↗',storyTitle:'Hành trình dẫn đến ngày vui',storySubtitle:'Từ điểm hẹn đầu đến một lời hẹn dài lâu.'},
    342,303,['Đường hành trình','Bưu thiếp minh họa','Điểm dừng theo chương','Chỉ đường'],interaction('trail-draw','Một tấm bản đồ, nhiều kỷ niệm','Mở bản đồ hành trình',820,'acoustic')),
} satisfies Record<SignatureV6Layout,SignatureConcept>;

export function getSignatureV6Concept(id:string):SignatureConcept|undefined {
  return Object.prototype.hasOwnProperty.call(signatureV6Concepts,id) ? signatureV6Concepts[id as SignatureV6Layout] : undefined;
}
const enhancedOpenings:Partial<Record<string,SignatureInteraction>>={
  premiere:interaction('house-lights','Đêm công chiếu · Wedding Premiere','Hạ đèn, mở màn',900,'cinematic'),
  poster:interaction('film-pass','Tựa phim của đôi mình','Chạy cuộn phim',760,'cinematic'),
  'cover-issue':interaction('magazine-turn','THE WEDDING JOURNAL · Số đặc biệt','Lật bìa tạp chí',780,'jazz'),
  'wax-letter':interaction('wax-release','Một lá thư gửi riêng bạn','Chạm mở dấu sáp',780,'piano'),
  'doodle-card':interaction('sticker-stack','Little notes, big love','Mở chồng ảnh',750,'acoustic'),
  'velvet-locket':interaction('locket-hinge','Một kỷ niệm trong nhung','Mở mặt dây kỷ niệm',880,'piano'),
  'garden-ballroom':interaction('petal-bloom','Một khúc tình ca của vườn hoa','Mở màn vườn hoa',840,'acoustic'),
  'receipt-roll':interaction('paper-feed','LOVE RECEIPT · Số 01','In lời mời của bạn',950,'jazz'),
  vinyl:interaction('record-cue','Cherry Disco · Side A','Đặt kim lên đĩa',770,'jazz'),
  celestial:interaction('constellation','Một lời hẹn dưới bầu trời sao','Nối các vì sao',850,'cinematic'),
  newsprint:interaction('newspaper-fold','THE LOVE GAZETTE · Tin vui','Mở tờ báo cưới',750,'jazz'),
  'popup-theatre':interaction('pop-up-stage','THE PAPER GARDEN','Mở sân khấu giấy',850,'acoustic'),
};
export function getSignatureInteraction(layout:string):SignatureInteraction|undefined {
  return getSignatureV6Concept(layout)?.interaction ?? (Object.prototype.hasOwnProperty.call(enhancedOpenings,layout)?enhancedOpenings[layout]:undefined);
}
export const v6ColorLabels={light:'Sáng · kem & giấy',dark:'Tối · xanh đêm & đen',red:'Đỏ · burgundy',pink:'Hồng · tím',green:'Xanh lá',blue:'Xanh lam',warm:'Ấm · vàng & đất'} as const;
export type V6Color = keyof typeof v6ColorLabels;
export function paletteGroup(paper:string,accent:string):V6Color {
  const rgb = (hex:string) => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const [r,g,b]=rgb(paper);
  if (r<.5&&r>g*1.45&&r>b*1.2) return 'red';
  if (Math.max(r,g,b)<.43) return 'dark';
  const [ar,ag,ab]=rgb(accent);
  if (b>g+.07&&b>r+.03) return 'blue';
  if (r>b+.06&&r>g+.055&&ab>ag*.94) return 'pink';
  if (g>r+.03||(ag>ar*1.08&&ag>ab*1.13)) return 'green';
  if (ab>ar*1.12&&ab>ag*1.06) return 'blue';
  if (ar>ag*1.35&&ar>ab*1.35) return 'red';
  if (ar>ab*1.2&&ag>ab*1.05&&r-b>.12) return 'warm';
  return 'light';
}
