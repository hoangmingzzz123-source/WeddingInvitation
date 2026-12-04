import { studioEditions } from './studioEditions';
import { signatureV6Layouts, signatureV6Concepts, getSignatureV6Concept, getSignatureInteraction, paletteGroup } from './signatureExperience';
import { getInvitationArt, ART_MOTION_LABELS } from './invitationArtDirection';
import { getTemplateDesign, DESIGN_MOTION_LABELS, type DesignFamily } from './templateDesigns';

export type TemplateTier = '109k' | '159k' | '199k';

export const REAL_WEDDING_TEMPLATE_ID = 'ha-phuong-hoang-minh-2026';
export const REAL_WEDDING_URL = 'https://mp-wedding-2026.vercel.app/';

export interface WeddingTemplate {
  id: string;
  name: string;
  style: string;
  description: string;
  thumbnail: string;
  thumbnailSrcSet?: string;
  tier: TemplateTier;
  features: string[];
  route?: string;
  externalUrl?: string;
  featured?: boolean;
  homepageFeatured?: boolean;
  realWedding?: boolean;
  recommended?: boolean;
  recommendRank?: number;
  isNew?: boolean;
  designFamily?: DesignFamily;
  motionEffect?: string;
  motionGroup?: import('./templateDesigns').DesignMotion;
  paletteGroup?: import('./signatureExperience').V6Color;
}

type TemplateDetails = Omit<WeddingTemplate, 'thumbnail' | 'thumbnailSrcSet'> & {
  thumbnailId?: string;
};

const templateDetails: TemplateDetails[] = [
  { id: 'sen-ngoc', name: 'Sen Ngọc', style: 'Vietnamese Lotus', description: 'Sắc ngọc bích, nét sen thanh nhã và ảnh cưới áo dài trên nền giấy ngà.', route: '/demo/sen-ngoc', thumbnailId: 'sen-ngoc', tier: '159k', features: ['Ảnh cưới Việt Nam', 'Câu chuyện', 'Album', 'RSVP'], featured: true },
  { id: 'hy-su-do-son', name: 'Hỷ Sự Đỏ Son', style: 'Vietnamese Ceremony', description: 'Thiệp hồng đỏ son, khung thiếp truyền thống và lời mời hai nhà sum họp.', route: '/demo/hy-su-do-son', thumbnailId: 'hy-su-do-son', tier: '159k', features: ['Ảnh cưới Việt Nam', 'Câu chuyện', 'Album', 'RSVP'], featured: true },
  { id: 'pho-hoi', name: 'Thương Nhau Phố Hội', style: 'Hoi An Nostalgia', description: 'Sắc vàng phố cổ, ảnh cưới hoài niệm và bố cục bưu thiếp thân tình.', route: '/demo/pho-hoi', thumbnailId: 'pho-hoi', tier: '159k', features: ['Ảnh cưới Việt Nam', 'Câu chuyện', 'Album', 'RSVP'], featured: true },

  {
    id: 'verdant-veil',
    name: 'Verdant Veil',
    style: 'Verdant Veil Editorial',
    description: 'Màn xanh điện ảnh và typography thanh lịch cho một buổi hẹn giữa khu vườn. Mẫu demo riêng có thể cá nhân hóa trong Studio.',
    route: '/demo/verdant-veil',
    tier: '199k',
    features: ['Mở thiệp điện ảnh', 'Album', 'RSVP nâng cao', 'Âm nhạc'],
    featured: true,
  },
  {
    id: 'tui-minh-cuoi-roi',
    name: 'Tụi Mình Cưới Rồi!',
    style: 'Playful Hand-drawn',
    description: 'Thiệp vẽ tay trẻ trung với timeline buổi tiệc, dress code, thực đơn và hồi âm vui nhộn.',
    route: '/demo/tui-minh-cuoi-roi',
    tier: '199k',
    features: ['Minh họa vẽ tay', 'Timeline', 'Dress code', 'RSVP nâng cao'],
    featured: true,
    homepageFeatured: true,
  },
  {
    id: 'luxury-gold-cinematic',
    name: 'Luxury Gold Cinematic',
    style: 'Cinematic Luxury',
    route: '/demo/luxury-gold-cinematic',
    tier: '159k',
    features: ['Câu chuyện', 'Album', 'Bản đồ', 'RSVP'],
    description: 'Bố cục điện ảnh trên nền tối, điểm ánh vàng và hình ảnh giàu cảm xúc.',
    featured: true,
  },
  {
    id: 'luxury-gold-frame',
    name: 'Luxury Gold Frame',
    style: 'Editorial Luxury',
    route: '/demo/luxury-gold-frame',
    tier: '159k',
    features: ['Timeline', 'Album', 'Bản đồ', 'RSVP'],
    description: 'Bố cục tạp chí cùng khung viền vàng sang trọng.',
    featured: true,
  },
  {
    id: 'vintage-film',
    name: 'Vintage Film Cinematic',
    style: 'Vintage Film',
    route: '/demo/vintage-film',
    tier: '159k',
    features: ['Film grain', 'Typewriter', 'Album', 'Âm nhạc'],
    description: 'Không khí phim hoài niệm dành cho một câu chuyện tình yêu có chiều sâu.',
    featured: true,
    homepageFeatured: true,
  },
  {
    id: 'art-deco-royal',
    name: 'Olive Garden Editorial',
    style: 'Botanical Editorial',
    route: '/demo/art-deco-royal',
    tier: '199k',
    features: ['Ảnh cưới làm trọng tâm', 'Câu chuyện', 'Video & lưu bút', 'RSVP'],
    description: 'Chủ đề vườn olive với ảnh vòm, bảng màu ivory–sage và tiện ích Diamond.',
    featured: true,
    homepageFeatured: true,
  },
  {
    id: 'romantic-watercolor',
    name: 'Romantic Watercolor',
    style: 'Vietnamese Watercolor',
    route: '/demo/romantic-watercolor',
    tier: '159k',
    features: ['Màu nước', 'Truyền thống', 'Album'],
    description: 'Chất liệu màu nước dịu dàng hòa cùng tinh thần cưới Việt.',
    featured: true,
    homepageFeatured: true,
  },
  {
    id: 'cinematic-love-story',
    name: 'Cinematic Love Story',
    style: 'Cinematic Film',
    route: '/demo/cinematic-love-story',
    tier: '199k',
    features: ['Love story', 'Scroll animation', 'Video'],
    description: 'Kể chuyện tình yêu theo từng chương với hiệu ứng điện ảnh.',
    featured: true,
  },
  {
    id: 'song-hy-contemporary',
    name: 'Song Hỷ Đương Đại',
    style: 'Vietnamese Contemporary',
    route: '/demo/song-hy-contemporary',
    tier: '159k',
    features: ['Dấu ấn Song Hỷ', 'Câu chuyện', 'Album', 'RSVP nâng cao'],
    description: 'Giấy ngà, sắc đỏ son và biểu tượng Song Hỷ được tiết chế theo phong cách hiện đại.',
    featured: true,
    homepageFeatured: true,
  },
  {
    id: 'riviera-blue',
    name: 'Riviera Blue',
    style: 'Mediterranean Editorial',
    route: '/demo/riviera-blue',
    tier: '109k',
    features: ['Xanh Riviera', 'Thông tin lễ cưới', 'Album cơ bản', 'RSVP'],
    description: 'Thiệp xanh biển thanh thoát, gợi không khí tiệc cưới bên bờ Địa Trung Hải.',
    featured: true,
  },
  {
    id: 'hoa-moc-editorial',
    name: 'Hoa Mộc Editorial',
    style: 'Soft Botanical',
    route: '/demo/hoa-moc-editorial',
    tier: '159k',
    features: ['Hoa lá tối giản', 'Câu chuyện', 'Album', 'RSVP nâng cao'],
    description: 'Sắc đào phấn và xanh lá dịu, kết hợp bố cục tạp chí dành cho tiệc cưới sân vườn.',
    featured: true,
  },
  {
    id: 'summer-postcard',
    name: 'Summer Postcard',
    style: 'Destination Postcard',
    route: '/demo/summer-postcard',
    tier: '199k',
    features: ['Thiệp phong cách postcard', 'Album & video', 'Mừng cưới demo', 'Sổ lưu bút'],
    description: 'Một tấm bưu thiếp mùa hè kể chuyện ngày cưới bằng ảnh, video và lời chúc.',
    featured: true,
  },
  {
    id: 'bloom-crystal-3d',
    name: 'Bloom Crystal 3D',
    style: '3D Crystal',
    route: '/demo/bloom-crystal-3d',
    tier: '199k',
    features: ['Album', 'Video cưới', 'Mừng cưới demo', 'Sổ lưu bút'],
    description: 'Khung ảnh vòm, sắc tím pha lê và các tiện ích tương tác của gói Diamond.',
  },
  {
    id: 'bloom-crystal-3d-basic',
    name: 'Soft Orbit 3D',
    style: 'Orbital Minimalism',
    route: '/demo/bloom-crystal-3d-basic',
    tier: '159k',
    features: ['3D', 'Album'],
    description: 'Vòng ảnh tròn kiểu quỹ đạo, màu tím xanh nhẹ và hiệu ứng chuyển động quanh tâm ảnh.',
  },
  {
    id: 'modern-dark-blue',
    name: 'Modern Dark Blue',
    style: 'Modern Dark',
    route: '/demo/modern-dark-blue',
    tier: '109k',
    features: ['Navy', 'Album cơ bản', 'Bản đồ', 'RSVP'],
    description: 'Tông xanh navy hiện đại, mạnh mẽ nhưng vẫn thanh lịch.',
  },
  {
    id: 'minimal-elegant',
    name: 'Minimal Elegant',
    style: 'Luxury Minimal',
    route: '/demo/minimal-elegant',
    tier: '199k',
    features: ['Tối giản', 'Video cưới', 'Album', 'Sổ lưu bút'],
    description: 'Khoảng trắng rộng, typography editorial và trải nghiệm Diamond đầy đủ.',
  },
  {
    id: 'minimal-elegant-basic',
    name: 'Paper Fold',
    style: 'Folded Stationery',
    route: '/demo/minimal-elegant-basic',
    tier: '159k',
    features: ['Tối giản', 'Album'],
    description: 'Gấp giấy thủ công, ảnh in nghiêng và typography giản dị trên giấy kem.',
  },
  {
    id: 'minimal-slide-clean',
    name: 'Minimal Slide Clean',
    style: 'Modern Clean',
    route: '/demo/minimal-slide-clean',
    tier: '109k',
    features: ['Slide', 'Clean UI', 'Tải nhanh'],
    description: 'Trải nghiệm dạng slide gọn gàng, trực quan trên điện thoại.',
  },
  {
    id: 'tropical-sunset',
    name: 'Tropical Sunset',
    style: 'Tropical',
    route: '/demo/tropical-sunset',
    tier: '199k',
    features: ['Nhiệt đới', 'Sắc màu', 'Tương tác'],
    description: 'Bảng màu hoàng hôn rực rỡ cho lễ cưới trẻ trung và phóng khoáng.',
  },
  {
    id: 'classic-minimalist',
    name: 'Classic Minimalist',
    style: 'Classic Minimal',
    route: '/demo/classic-minimalist',
    tier: '109k',
    features: ['Cổ điển', 'Đơn giản', 'Responsive'],
    description: 'Bố cục cổ điển, tối giản và bền vững theo thời gian.',
  },
  {
    id: 'blush-floral',
    name: 'Blush Floral',
    style: 'Floral Pastel',
    route: '/demo/blush-floral',
    tier: '109k',
    features: ['Hoa lá', 'Pastel', 'Album'],
    description: 'Hoa văn mềm mại với sắc hồng pastel lãng mạn.',
  },
  {
    id: 'soft-fade-floral',
    name: 'Soft Fade Floral',
    style: 'Soft Watercolor',
    route: '/demo/soft-fade-floral',
    tier: '109k',
    features: ['Fade', 'Hoa lá', 'Âm nhạc'],
    description: 'Bố cục diptych hai ảnh so le, sắc xanh sương mai và chuyển động reveal tinh tế.',
  },
  {
    id: 'vietnamese-traditional',
    name: 'Vietnamese Traditional',
    style: 'Traditional Luxury',
    route: '/demo/vietnamese-traditional',
    tier: '199k',
    features: ['Song Hỷ', 'Gia đình hai bên', 'Đỏ vàng'],
    description: 'Tinh thần truyền thống Việt được thể hiện theo ngôn ngữ hiện đại.',
  },
  {
    id: 'vintage-grain',
    name: 'Sepia Polaroid',
    style: 'Retro Polaroid',
    route: '/demo/vintage-grain',
    tier: '109k',
    features: ['Vintage', 'Film grain', 'Retro'],
    description: 'Khung Polaroid nghiêng, bảng màu sepia và ảnh nổi như album kỷ niệm.',
  },
  {
    id: 'green-elegance',
    name: 'Green Elegance',
    style: 'Botanical',
    route: '/demo/green-elegance',
    tier: '109k',
    features: ['Xanh lá', 'Thiên nhiên', 'Tối giản'],
    description: 'Sắc xanh tự nhiên dành cho tiệc cưới sân vườn thanh lịch.',
  },
  {
    id: 'art-deco-royal-basic',
    name: 'Art Nouveau Crest',
    style: 'Art Nouveau Crest',
    route: '/demo/art-deco-royal-basic',
    tier: '159k',
    features: ['Ảnh cưới làm trọng tâm', 'Câu chuyện', 'Album', 'RSVP nâng cao'],
    description: 'Dấu ấn crest cổ điển, ảnh oval và bảng màu tím nâu – vàng đồng mang nét Art Nouveau.',
  },
  {
    id: 'rose-storybook-219k',
    name: 'Rose Storybook',
    style: 'Romantic Rose',
    route: '/demo/rose-storybook-219k',
    thumbnailId: 'blush-floral',
    tier: '199k',
    features: ['Câu chuyện tình yêu', 'Album', 'Video cưới', 'RSVP'],
    description: 'Thiệp tông hồng kể câu chuyện tình yêu qua album, video và lời mời dự tiệc.',
  },
  {
    id: 'vietnamese-traditional-219k',
    name: 'Nét Việt Lam Sứ',
    style: 'Blue Porcelain Heritage',
    route: '/demo/vietnamese-traditional-219k',
    thumbnailId: 'vietnamese-traditional',
    tier: '199k',
    features: ['Song Hỷ', 'Bản đồ', 'Mừng cưới QR', 'Lời chúc'],
    description: 'Hoa văn lam sứ, giấy ngà và viền xanh gốm, giữ nghi thức cưới Việt cùng tiện ích khách mời.',
  },
  {
    id: 'burgundy-cinema-219k',
    name: 'Burgundy Cinema',
    style: 'Cinematic Romance',
    route: '/demo/burgundy-cinema-219k',
    thumbnailId: 'luxury-gold-cinematic',
    tier: '199k',
    features: ['Mở thiệp điện ảnh', 'Album & video', 'Guestbook', 'RSVP'],
    description: 'Trải nghiệm màu đỏ burgundy như một thước phim, với album, guestbook và RSVP.',
  },
  { id: 'letterpress-atelier', name: 'Letterpress Atelier', style: 'Quiet Luxury Monogram', description: 'Thiệp giấy ngà mô phỏng dập nổi, monogram riêng và phong thư mở bằng thao tác chạm.', route: '/demo/letterpress-atelier', tier: '159k', features: ["Mở phong thư", "Monogram", "Album vòm", "RSVP"] },
  { id: 'ribbon-reverie', name: 'Ribbon Reverie', style: 'Lace & Ribbon', description: 'Phong cách ren và nơ lụa tinh tế, ảnh chân dung đóng khung cùng hiệu ứng mở thiệp.', route: '/demo/ribbon-reverie', tier: '199k', features: ["Mở thư", "Ren & nơ", "Album", "Lưu bút"] },
  { id: 'cobalt-type-club', name: 'Blue Hour Editorial', style: 'Blue & Ivory Editorial', description: 'Xanh cobalt trầm và trắng ngà, ảnh cưới nguyên màu, typography thanh lịch theo tinh thần editorial.', route: '/demo/cobalt-type-club', tier: '109k', features: ["Typography reveal", "Editorial", "Album", "RSVP"] },
  { id: 'cherry-disco', name: 'Cherry Disco', style: 'Retro Vinyl Party', description: 'Nền hồng đào, đỏ cherry và bìa đĩa vinyl xoay — một lời mời vui nhộn cho tiệc tối.', route: '/demo/cherry-disco', tier: '199k', features: ["Vinyl xoay", "Polaroid", "Video", "Lời chúc"] },
  { id: 'lunar-promise', name: 'Lunar Promise', style: 'Celestial Romance', description: 'Vòm trời xanh đêm, ánh sao nhẹ và khung ảnh điện ảnh với bố cục lãng mạn.', route: '/demo/lunar-promise', tier: '199k', features: ["Chòm sao", "Hiệu ứng quỹ đạo", "Album", "RSVP"] },
  { id: 'silk-noir-editorial', name: 'Silk Noir Editorial', style: 'Monochrome Fashion', description: 'Ảnh đen trắng, chữ thanh mảnh và bố cục tạp chí thời trang. Quiet luxury đương đại.', route: '/demo/silk-noir-editorial', tier: '159k', features: ["Reveal ảnh", "Editorial", "Album đôi", "RSVP"] },
  { id: 'the-wedding-journal', name: 'The Wedding Journal', style: 'Modern Wedding Magazine', description: 'Trang bìa tạp chí với masthead, số phát hành, bố cục ảnh editorial và chương chuyện tình yêu.', route: '/demo/the-wedding-journal', tier: '159k', features: ['Bìa tạp chí','Typography reveal','Album editorial','RSVP'] },
  { id: 'sealed-with-love', name: 'Sealed with Love', style: 'Interactive Wax Envelope', description: 'Phong thư giấy ngà và con dấu sáp, chạm để mở nắp thư rồi đọc lời mời cá nhân.', route: '/demo/sealed-with-love', tier: '159k', features: ['Chạm mở dấu sáp','Phong thư tương tác','Album','RSVP'] },
  { id: 'little-memories', name: 'Little Memories', style: 'Handmade Scrapbook', description: 'Nhật ký ảnh dán giấy, băng keo, số trang và ảnh polaroid như cuốn album làm tay.', route: '/demo/little-memories', tier: '199k', features: ['Ảnh polaroid','Băng keo giấy','Video','Lưu bút'] },
  { id: 'afterglow-premiere', name: 'Afterglow Premiere', style: 'Cinematic Wedding Premiere', description: 'Mở đầu điện ảnh toàn màn hình, khung letterbox, bảng cảnh và album filmstrip.', route: '/demo/afterglow-premiere', tier: '199k', features: ['Cinematic reveal','Filmstrip','Video cưới','QR & lưu bút'] },

  { id: 'the-love-gazette', name: 'The Love Gazette', style: 'Wedding Newspaper', description: 'Bản tin ngày cưới kiểu báo giấy với masthead lớn, ảnh đơn sắc, cột nội dung và thao tác mở tờ báo.', route: '/demo/the-love-gazette', tier: '159k', features: ['Mở báo giấy','Typography báo chí','Album editorial','RSVP'] },
  { id: 'paper-garden-popup', name: 'Paper Garden Pop-up', style: 'Paper Theatre · 3D Pop-up', description: 'Khung giấy gấp nhiều lớp mô phỏng sân khấu pop-up, ảnh vòm nổi và chuyển động mở thiệp theo chiều sâu.', route: '/demo/paper-garden-popup', tier: '199k', features: ['Pop-up gấp giấy','Khung ảnh nhiều lớp','Video & lưu bút','QR & RSVP'] },

  { id: 'little-big-day', name: 'Little Big Day', style: 'Hand-drawn Love Notes', description: 'Thiệp kể chuyện bằng nét vẽ tay, khung giấy vui nhộn, ảnh dạng sticker, timeline có minh họa và hồi đáp.', route: '/demo/little-big-day', tier: '199k', features: ['Khung doodle','Ảnh sticker','Timeline','RSVP & lưu bút'] },
  { id: 'velvet-nocturne', name: 'Velvet Nocturne', style: 'Vintage Velvet Romance', description: 'Sắc rượu vang và ánh kim cổ điển, mở hai lớp nhung bộc lộ mặt dây kỷ niệm, ảnh cameo và album sang trọng.', route: '/demo/velvet-nocturne', tier: '199k', features: ['Màn nhung tương tác','Mặt dây ảnh cameo','Album','RSVP & QR'] },
  { id: 'love-on-a-roll', name: 'Love on a Roll', style: 'Interactive Wedding Receipt', description: 'Thiệp được in ra như một hóa đơn hạnh phúc, bố cục giấy nhiệt, typography mono và đường răng cưa cá tính.', route: '/demo/love-on-a-roll', tier: '159k', features: ['Máy in thiệp','Giấy receipt','Album filmstrip','RSVP'] },
  { id: 'garden-ballad', name: 'Garden Ballad', style: 'Illustrated Garden Ballroom', description: 'Vườn hoa sắc kem và hồng berry, mở màn sân khấu thanh thoát, ảnh vòm cùng lịch trình và dress code dạng minh họa.', route: '/demo/garden-ballad', tier: '199k', features: ['Rèm sân khấu','Minh họa cành hoa','Timeline & Dress code','Album & RSVP'] },

];

templateDetails.push(...signatureV6Layouts.map(id => {
  const concept = signatureV6Concepts[id];
  return {
    id, name: concept.name, style: concept.style, description: concept.description, tier: concept.tier,
    features: [...concept.features], route: '/demo/' + id, isNew: true,
  };
}));

templateDetails.unshift(...Object.entries(studioEditions).map(([id, edition]) => ({
  id, name: edition.name, style: edition.style, description: edition.description, tier: edition.tier,
  features: [...edition.features], route: '/demo/' + id, isNew: true,
})));

// User-curated picks: order is deliberate and shared by homepage and catalogue.
export const CURATED_RECOMMENDED_IDS = [
  'little-big-day', 'the-wedding-journal', 'love-on-a-roll', 'sealed-with-love',
  'tui-minh-cuoi-roi', 'afterglow-premiere', 'art-deco-royal', 'summer-postcard',
  'vuon-olive', 'lua-son', 'thu-gui-ngay-xua',
] as const;
const curatedRank = new Map<string,number>(CURATED_RECOMMENDED_IDS.map((id,index)=>[id,index+1]));
const refreshedIllustrationCovers = new Set(['little-big-day','velvet-nocturne','love-on-a-roll','garden-ballad']);

export const weddingTemplates: WeddingTemplate[] = templateDetails.map((template) => {
  const { thumbnailId = template.id, ...details } = template;
  if (template.route) {
    const design = getTemplateDesign(template.id);
    const concept = getSignatureV6Concept(template.id);
    const art = getInvitationArt(design.layout);
    const rank = curatedRank.get(template.id);
    const interaction = getSignatureInteraction(design.layout);
    return {
      ...details,
      thumbnail: concept ? `/images/collection/${template.id}.webp` : ['the-love-gazette','love-on-a-roll'].includes(template.id) ? `/images/collection/v7-${template.id}.webp` : (refreshedIllustrationCovers.has(template.id) ? `/images/releases/signature-v2/cover-${template.id}.webp` : `/images/collection/${template.id}.webp`),
      recommended: rank !== undefined,
      recommendRank: rank,
      homepageFeatured: rank !== undefined,
      isNew: design.isNew,
      designFamily: design.family,
      motionGroup:design.motion,
      paletteGroup:paletteGroup(design.palette[0],design.palette[2]),
      motionEffect: interaction?.action ?? (art ? ART_MOTION_LABELS[art.motion] : DESIGN_MOTION_LABELS[design.motion]),
    };
  }
  return {
    ...details,
    thumbnail: `/images/templates/${thumbnailId}-800.webp`,
    thumbnailSrcSet: `/images/templates/${thumbnailId}-480.webp 480w, /images/templates/${thumbnailId}-800.webp 800w`,
  };
}).sort((a, b) => (a.recommendRank ?? 999) - (b.recommendRank ?? 999));

export const recommendedTemplates = weddingTemplates.filter((item) => item.recommended);

export const templateTierLabels: Record<TemplateTier, string> = {
  '109k': 'Basic',
  '159k': 'Premium',
  '199k': 'Diamond',
};

export const isExternalTemplate = (template: WeddingTemplate) => Boolean(template.externalUrl);
