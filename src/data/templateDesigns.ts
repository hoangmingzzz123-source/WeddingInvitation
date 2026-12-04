import { signatureV6Concepts, signatureV6Layouts, type SignatureV6Layout } from './signatureExperience.js';
import type { StudioEditionId } from './studioEditions';
import type { VietnamWeddingTheme } from './vietnamWeddingPhotos';

export type ClassicDesignLayout =
  | 'arch' | 'letterbox' | 'scroll' | 'postcard' | 'bleed' | 'collage' | 'filmstrip'
  | 'frame' | 'poster' | 'split' | 'watercolor' | 'seal' | 'passport'
  | 'garden' | 'ticket' | 'crystal' | 'orb' | 'grid' | 'type' | 'folded'
  | 'slide' | 'sunset' | 'classic' | 'ribbon' | 'diptych' | 'lacquer'
  | 'polaroid' | 'leaf' | 'crest' | 'storybook' | 'porcelain' | 'screen'
  | 'monogram' | 'lace' | 'kinetic' | 'vinyl' | 'celestial' | 'magazine'
  | 'cover-issue' | 'wax-letter' | 'memory-journal' | 'premiere' | 'newsprint' | 'popup-theatre'
  | 'doodle-card' | 'velvet-locket' | 'receipt-roll' | 'garden-ballroom';
export type DesignLayout = ClassicDesignLayout | SignatureV6Layout | StudioEditionId;
export type DesignFamily = 'editorial' | 'heritage' | 'botanical' | 'cinema' | 'modern' | 'romantic' | 'playful' | 'destination';
export type DesignMotion = 'unfold' | 'reveal' | 'drift' | 'shimmer' | 'film' | 'float' | 'orbit' | 'type' | 'spin' | 'ribbon';
export type GalleryLayout = 'mosaic' | 'strip' | 'portrait' | 'postcards' | 'wide' | 'polaroid' | 'diptych';
type Typeface = 'serif' | 'sans' | 'classic' | 'italic' | 'mono';
export interface TemplateDesign {
  layout: DesignLayout;
  family: DesignFamily;
  palette: readonly [paper: string, ink: string, accent: string, muted: string, support: string];
  typeface: Typeface;
  motion: DesignMotion;
  gallery: GalleryLayout;
  motif: string;
  storyTitle: string;
  storySubtitle: string;
  photoTheme: VietnamWeddingTheme;
  photoOffset: number;
  cover?: string;
  recommendRank?: number;
  isNew?: boolean;
}

const design = (
  layout: DesignLayout, family: DesignFamily, palette: TemplateDesign['palette'],
  typeface: Typeface, motion: DesignMotion, gallery: GalleryLayout, motif: string,
  storyTitle: string, storySubtitle: string, photoTheme: VietnamWeddingTheme,
  photoOffset: number, extras: Partial<TemplateDesign> = {},
): TemplateDesign => ({ layout, family, palette, typeface, motion, gallery, motif,
  storyTitle, storySubtitle, photoTheme, photoOffset, ...extras });

export const DESIGN_FAMILY_LABELS: Record<DesignFamily, string> = {
  editorial: 'Editorial', heritage: 'Truyền thống Việt', botanical: 'Thiên nhiên',
  cinema: 'Điện ảnh', modern: 'Hiện đại', romantic: 'Lãng mạn', playful: 'Vui tươi', destination: 'Du lịch',
};

export const DESIGN_MOTION_LABELS: Record<DesignMotion, string> = {
  unfold: 'Mở thư', reveal: 'Reveal lớp ảnh', drift: 'Ảnh trôi nhẹ', shimmer: 'Ánh sáng chuyển động',
  film: 'Màn phim', float: 'Lớp ảnh nổi', orbit: 'Quỹ đạo', type: 'Typography động',
  spin: 'Đĩa vinyl xoay', ribbon: 'Dải lụa chuyển động',
};

// Each catalog entry has its own cover composition, palette, visual rhythm,
// photo direction and album treatment. IDs remain stable for existing drafts.
export const templateDesigns: Record<string, TemplateDesign> = {
  'sen-ngoc': design('arch','heritage',['#edf3e9','#193d37','#527e69','#536d5d','#d2e4d0'],'serif','drift','portrait','蓮','Sen nở duyên lành','Một đời bên nhau.','heritage',0,{recommendRank:14,cover:'/images/vietnam/wedding-19791963.webp'}),
  'hy-su-do-son': design('scroll','heritage',['#811e2a','#fff1d5','#e6b45f','#f4d2b8','#ad3440'],'classic','unfold','diptych','囍','Duyên lành trăm năm','Hai nhà sum họp.','songHy',1,{cover:'/images/vietnam/wedding-38776686.webp'}),
  'pho-hoi': design('postcard','destination',['#f2dfad','#573d25','#ae502c','#785b37','#eac484'],'italic','float','postcards','✦','Thương nhau phố Hội','Gửi một miền ký ức.','hoiAn',1,{cover:'/images/vietnam/wedding-36630693.webp'}),
  'verdant-veil': design('bleed','botanical',['#183b31','#fff7e8','#c9d6a7','#c3d1b8','#315745'],'italic','drift','mosaic','✧','Qua những mùa xanh','Một lời hẹn vĩnh cửu.','garden',1,{recommendRank:8,cover:'/images/vietnam/wedding-36647742.webp'}),
  'tui-minh-cuoi-roi': design('collage','playful',['#fff6e6','#472a32','#db514c','#72524f','#f9df77'],'sans','float','polaroid','♡','Chuyện tụi mình','Từ một trò đùa đến mãi mãi.','hanoiStudio',1,{recommendRank:10,cover:'/images/vietnam/wedding-9061879.webp'}),
  'luxury-gold-cinematic': design('letterbox','cinema',['#151310','#faf2dc','#d9b76c','#c0b29e','#302617'],'serif','film','strip','✦','A night to remember','Khung hình của hạnh phúc.','modernCeremony',0,{cover:'/images/vietnam-modern/city-00.webp'}),
  'luxury-gold-frame': design('frame','editorial',['#fbf8ed','#3f3323','#a98745','#756443','#e9ddbc'],'classic','shimmer','diptych','◇','Một lời hứa vàng','Thanh lịch theo năm tháng.','hanoiStudio',0,{cover:'/images/vietnam/wedding-19956238.webp'}),
  'vintage-film': design('filmstrip','cinema',['#251d18','#f7e8cc','#d8a35e','#cab79d','#473429'],'mono','film','strip','REC','Một cuộn phim','Chúng mình dưới ánh phim cũ.','modernCeremony',1,{cover:'/images/vietnam-modern/city-01.webp'}),
  'art-deco-royal': design('split','botanical',['#f2f0df','#36422a','#85783b','#667051','#d9dfc3'],'serif','reveal','portrait','❧','The olive garden','Bình yên trong khu vườn.','garden',2,{cover:'/images/vietnam/wedding-36647816.webp'}),
  'romantic-watercolor': design('watercolor','romantic',['#fdf1ed','#75465d','#b46b91','#805f70','#f5ccdb'],'italic','drift','mosaic','✿','Màu của yêu thương','Mềm mại như một nét cọ.','hanoiStudio',3,{cover:'/images/vietnam-modern/atelier-01.webp'}),
  'cinematic-love-story': design('poster','cinema',['#262d38','#f8f4ee','#ecb28d','#d1c4bd','#4e5761'],'serif','reveal','wide','01','Our love story','Tựa đề của một đời yêu.','modernCeremony',2,{cover:'/images/vietnam-modern/city-02.webp'}),
  'song-hy-contemporary': design('seal','heritage',['#fff3e5','#742631','#b63937','#8b514a','#ecd8b2'],'sans','unfold','diptych','囍','Song hỷ đương đại','Giữ nét xưa, kể tình mới.','songHy',2,{recommendRank:9,cover:'/images/vietnam/wedding-38743756.webp'}),
  'riviera-blue': design('passport','destination',['#edf7f8','#11415b','#267ea4','#4c6b83','#c4e6e2'],'classic','reveal','postcards','☀','Bên bờ Riviera','Một ngày đầy gió biển.','coastal',0,{cover:'/images/vietnam/wedding-3702868.webp'}),
  'hoa-moc-editorial': design('garden','botanical',['#eff2e5','#354a37','#b67c6f','#647560','#e1ccb7'],'serif','drift','mosaic','❋','Hoa mộc','Một hẹn ước dịu dàng.','garden',3,{cover:'/images/vietnam/wedding-36647824.webp'}),
  'summer-postcard': design('ticket','destination',['#fff1d9','#643b2a','#d76d41','#846047','#e8c67f'],'sans','float','postcards','✈','Summer, with love','Chuyến đi mang tên hạnh phúc.','coastal',2,{recommendRank:15,cover:'/images/vietnam-modern/coast-02.webp'}),
  'bloom-crystal-3d': design('crystal','modern',['#f3edfb','#3b305d','#916bd3','#665981','#d8c7fc'],'serif','shimmer','portrait','✧','Crystal bloom','Nở rộ dưới ánh pha lê.','hanoiStudio',2,{cover:'/images/vietnam-modern/atelier-02.webp'}),
  'bloom-crystal-3d-basic': design('orb','modern',['#e9e8ff','#252a57','#7778c3','#555b86','#c6c3ee'],'sans','orbit','diptych','◉','Soft orbit','Hai người trong cùng quỹ đạo.','hanoiStudio',3,{cover:'/images/vietnam-modern/atelier-03.webp'}),
  'modern-dark-blue': design('grid','modern',['#132645','#f0f6ff','#82bce6','#b6cede','#243e60'],'sans','type','mosaic','＋','Between the lines','Một nhịp sống chung.','modernCeremony',2,{cover:'/images/vietnam/wedding-13114531.webp'}),
  'minimal-elegant': design('type','editorial',['#f7f5ef','#292925','#898269','#666658','#ddd9cd'],'serif','type','wide','&','Simply us','Những điều thật giản dị.','hanoiStudio',3,{cover:'/images/vietnam/wedding-19956242.webp'}),
  'minimal-elegant-basic': design('folded','editorial',['#f2eee5','#4a4438','#9b7250','#74685a','#e7d9c6'],'classic','unfold','portrait','·','Tờ giấy nhỏ','Một lời mời chân thành.','hanoiStudio',0,{cover:'/images/vietnam/wedding-34668070.webp'}),
  'minimal-slide-clean': design('slide','modern',['#f8fafc','#1b2734','#466d8c','#52616e','#dbe7ed'],'sans','reveal','strip','→','Frame by frame','Mỗi khung là một ký ức.','hanoiStudio',1,{cover:'/images/vietnam-modern/atelier-00.webp'}),
  'tropical-sunset': design('sunset','destination',['#fff0dc','#663547','#d56748','#875d61','#f7c78b'],'italic','drift','wide','☀','Nắng cuối ngày','Một hoàng hôn riêng của hai ta.','coastal',3,{cover:'/images/vietnam/wedding-14350265.webp'}),
  'classic-minimalist': design('classic','editorial',['#fffdf7','#30302d','#817764','#69655c','#e1dace'],'classic','reveal','portrait','✦','A timeless promise','Chỉ cần tình yêu.','hanoiStudio',2,{cover:'/images/vietnam/wedding-33324146.webp'}),
  'blush-floral': design('ribbon','romantic',['#fae5e9','#663649','#ba6d83','#815866','#eac1cc'],'italic','ribbon','portrait','❀','Hồng phấn','Bản tình ca dịu ngọt.','garden',0,{cover:'/images/vietnam/wedding-33884990.webp'}),
  'soft-fade-floral': design('diptych','romantic',['#edf3f1','#3d5e60','#8fb6ab','#5f7775','#d6e7df'],'serif','reveal','diptych','✾','Sắc sương mai','Một khởi đầu thật trong.','garden',1,{cover:'/images/vietnam/wedding-7216412.webp'}),
  'vietnamese-traditional': design('lacquer','heritage',['#630f1d','#ffe8b7','#f5cb70','#f2c69b','#952d31'],'classic','shimmer','portrait','囍','Thiếp hồng','Lời kính mời của hai gia đình.','giaTien',0,{cover:'/images/vietnam/wedding-34481898.webp'}),
  'vintage-grain': design('polaroid','playful',['#eee3cf','#4f4034','#a86643','#796958','#dbbfa1'],'mono','float','polaroid','★','Những ngày cũ','Đủ bình dị để nhớ thật lâu.','modernCeremony',3,{cover:'/images/vietnam/wedding-35343290.webp'}),
  'green-elegance': design('leaf','botanical',['#edf1d8','#3f5030','#789142','#6c7952','#c7d8a0'],'serif','drift','mosaic','❧','Giữa miền xanh','Yêu thương như cỏ cây.','garden',2,{cover:'/images/vietnam/wedding-36647826.webp'}),
  'art-deco-royal-basic': design('crest','editorial',['#f4ead7','#503849','#a58a56','#826c76','#dec8ab'],'classic','shimmer','diptych','♢','The Art Nouveau edit','Nét vòm và dấu ấn riêng.','heritage',2,{cover:'/images/vietnam/wedding-34949949.webp'}),
  'rose-storybook-219k': design('storybook','romantic',['#f8e1e6','#763444','#c27388','#895563','#e8c3c5'],'italic','unfold','postcards','♥','Chương đầu tiên','Một câu chuyện viết bằng hoa.','garden',3,{cover:'/images/vietnam/wedding-33884967.webp'}),
  'vietnamese-traditional-219k': design('porcelain','heritage',['#faf4e5','#1e5370','#b98249','#5f7683','#c9dde3'],'classic','reveal','diptych','囍','Nét Việt thanh hoa','Từng nét gốm, từng lời thương.','giaTien',2,{cover:'/images/vietnam/wedding-35083788.webp'}),
  'burgundy-cinema-219k': design('screen','cinema',['#390d1e','#fff0dd','#d58e97','#e2bdc5','#601a32'],'serif','film','wide','Ⅱ','Burgundy cinema','Một đêm tình tự.','modernCeremony',3,{cover:'/images/vietnam-modern/city-03.webp'}),
  'letterpress-atelier': design('monogram','editorial',['#f4f0e5','#584733','#a58a53','#776a56','#e4d9bc'],'classic','unfold','portrait','✦','That first letter','Từ nét chữ đến một đời.','hanoiStudio',0,{isNew:true,recommendRank:16,cover:'/images/editorial/invitation-flatlay.webp'}),
  'ribbon-reverie': design('lace','romantic',['#fbf4ed','#623b50','#bd7891','#846373','#efd4dd'],'italic','ribbon','portrait','♡','Ước mơ bằng dải lụa','Mềm mại, tinh tế, lãng mạn.','garden',1,{isNew:true,recommendRank:17,cover:'/images/editorial/bride-portrait.webp'}),
  'cobalt-type-club': design('kinetic','modern',['#f5f7fa','#183550','#315c9c','#53687a','#dbe6f2'],'serif','type','diptych','✦','A day in blue','Một lời hẹn thanh lịch.','modernCeremony',1,{isNew:true,recommendRank:18,cover:'/images/wedding-hero-768.webp'}),
  'cherry-disco': design('vinyl','playful',['#fce1d5','#97253e','#e54056','#823b43','#efb788'],'sans','spin','polaroid','♪','Put our record on','Hẹn nhau trên sàn nhảy.','modernCeremony',0,{isNew:true,recommendRank:20,cover:'/images/vietnam/wedding-19476299.webp'}),
  'lunar-promise': design('celestial','modern',['#101c3b','#e9edff','#a4bee8','#b8c8ea','#2d3b6f'],'serif','orbit','wide','☾','Written in the stars','Hai vì sao, một bầu trời.','modernCeremony',2,{isNew:true,recommendRank:21,cover:'/images/vietnam/wedding-12409630.webp'}),
  'silk-noir-editorial': design('magazine','editorial',['#f0eeea','#171617','#7a746d','#57524d','#d1cdc4'],'serif','reveal','diptych','01','The wedding issue','Một tạp chí dành cho tình yêu.','hanoiStudio',2,{isNew:true,recommendRank:19,cover:'/images/editorial/groom-portrait.webp'}),
  'the-wedding-journal': design('cover-issue','editorial',['#f5eede','#252823','#897447','#655a49','#dacdb1'],'serif','type','diptych','01','THE WEDDING JOURNAL','Chuyên đề đặc biệt: ngày mình về chung một nhà.','coastal',1,{isNew:true,recommendRank:5,cover:'/images/vietnam-modern/coast-01.webp'}),
  'sealed-with-love': design('wax-letter','romantic',['#f8f0e6','#604943','#ae7d65','#796359','#e6c6b0'],'classic','unfold','portrait','♡','Một phong thư gửi riêng bạn','Mở dấu sáp, mở lời mời yêu thương.','hanoiStudio',2,{isNew:true,recommendRank:6,cover:'/images/editorial/ring-detail.webp'}),
  'little-memories': design('memory-journal','playful',['#f5ebda','#3f3a26','#a46c4c','#786c57','#e7cda2'],'italic','float','polaroid','✷','Nhật ký đôi mình','Những tấm ảnh, tấm vé và kỷ niệm thật nhỏ.','heritage',3,{isNew:true,recommendRank:7,cover:'/images/vietnam/wedding-35343297.webp'}),
  'afterglow-premiere': design('premiere','cinema',['#172223','#f4ebd6','#dcbd8d','#c0bdb0','#394b49'],'serif','film','strip','▶','AFTERGLOW · THE WEDDING FILM','Một suất chiếu đặc biệt dành cho những người thương.','coastal',0,{isNew:true,recommendRank:11,cover:'/images/vietnam-modern/coast-00.webp'}),
  'the-love-gazette': design('newsprint','editorial',['#f6f1e6','#292723','#865245','#696257','#ded7c8'],'serif','type','diptych','✦','Một tin vui đáng nhớ','Bản tin đặc biệt của hai chúng mình.','hanoiStudio',1,{isNew:true,recommendRank:12,cover:'/images/editorial/gazette-couple.webp'}),
  'paper-garden-popup': design('popup-theatre','romantic',['#f5f0e4','#354e42','#b26d55','#6c7767','#d9e0cd'],'serif','unfold','portrait','❋','Khu vườn nhỏ của chúng mình','Một ngày nở hoa trong tim.','heritage',2,{isNew:true,recommendRank:13,cover:'/images/vietnam/wedding-34668057.webp'}),

  'little-big-day': design('doodle-card','playful',['#fff9ee','#52273c','#a34054','#77515c','#f4d9ae'],'sans','float','polaroid','♡','Chuyện bé, ngày thật lớn','Cùng nhau viết một chương vui.','giaTien',2,{isNew:true,recommendRank:1,cover:'/images/vietnam/wedding-38776688.webp'}),
  'velvet-nocturne': design('velvet-locket','romantic',['#2e1424','#fff2dc','#d8b57b','#d8c0b0','#5c2941'],'italic','shimmer','diptych','✦','A love to keep','Một lời hẹn cất trong nhung.','modernCeremony',3,{isNew:true,recommendRank:2,cover:'/images/vietnam/wedding-19956232.webp'}),
  'love-on-a-roll': design('receipt-roll','modern',['#faf4e9','#302946','#5f5599','#665b76','#d8cff1'],'mono','unfold','strip','№','Receipt of happiness','Một chiếc vé, một đời yêu.','giaTien',1,{isNew:true,recommendRank:4,cover:'/images/vietnam/wedding-23369888.webp'}),
  'garden-ballad': design('garden-ballroom','botanical',['#faf6e9','#414c32','#9d4e68','#646b4f','#dbe2c6'],'italic','ribbon','postcards','❀','Khúc tình ca vườn hoa','Nở hoa vào đúng mùa yêu.','garden',2,{isNew:true,recommendRank:3,cover:'/images/vietnam/wedding-23369886.webp'}),

  'vuon-olive': design('vuon-olive','botanical',['#f3f2e5','#2f3925','#677548','#576346','#cbd2af'],'serif','drift','portrait','❧','Hẹn nhau trong vườn','Một ngày xanh cho lời hẹn trăm năm.','garden',0,{isNew:true,cover:'/images/studio-editions/vuon-olive.webp'}),
  'lua-son': design('lua-son','heritage',['#6f1728','#fff0d6','#edc88d','#f0cfd2','#90354b'],'classic','unfold','diptych','囍','Một lễ cưới, hai gia đình','Hai nhà sum họp, một lời hẹn dài lâu.','songHy',1,{isNew:true,cover:'/images/studio-editions/lua-son.webp'}),
  'thu-gui-ngay-xua': design('thu-gui-ngay-xua','romantic',['#f7edda','#482b21','#925234','#785a46','#e1ba96'],'italic','float','polaroid','♡','Những điều mình muốn giữ','Giữ lại một ngày trong những tấm ảnh nhỏ.','heritage',2,{isNew:true,cover:'/images/studio-editions/thu-gui-ngay-xua.webp'}),
  'anh-trang-lam': design('anh-trang-lam','cinema',['#141f32','#f4f2fc','#a9caff','#bac7d9','#293d58'],'serif','film','strip','✦','Hẹn nhau sau hoàng hôn','Một buổi tối dành cho những người thương.','modernCeremony',3,{isNew:true,cover:'/images/studio-editions/anh-trang-lam.webp'}),

  ...Object.fromEntries(signatureV6Layouts.map(id => [id,signatureV6Concepts[id].design])),

};

export const getTemplateDesign = (id: string): TemplateDesign => templateDesigns[id] ?? templateDesigns['classic-minimalist'];
