import { getStudioEdition } from '../../data/studioEditions';
import {getSignatureEntrance} from '../../data/signatureEntrance';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Heart,
  MapPin,
  MessageCircleHeart,
  Play,
  X,
} from 'lucide-react';
import { StudioJourney, gardenStops, keepsakeStory, sampleInvitationFamilies } from './StudioJourneys';
import { CollectionCover } from './CollectionCover';
import { InvitationPresentation } from './InvitationPresentation';
import { InvitationChapterOrder, RefinedChapterKicker, RefinedFooterArt } from './RefinedChapters';
import { SignatureChapterMark } from './SignatureArtwork';
import { getInvitationArt } from '../../data/invitationArtDirection';
import { getSignatureInteraction } from '../../data/signatureExperience';
import { presentationStylesHref } from '../../data/presentationStyles';
import { GuestQuickInfo } from './GuestQuickInfo';
import { ConceptChapterArt, ConceptIllustration, hasIllustratedTheme } from './InvitationIllustrations';
import { signaturePhotoStory } from '../../data/signaturePhotoStories';
import { hasArtDirection, hasIllustratedPresentation, hasRasterPresentation, hasRefinedPresentation, hasExperiencePresentation, hasPhotoPresentation, ENTRANCE_PRESENTATION, STATIONERY_ENTRANCE_PRESENTATION, hasTouchPresentation, LEGACY_PRESENTATION, STUDIO_JOURNEY_PRESENTATION, presentationForTemplate, studioJourneyId, releasedTemplateProfile, type PresentationVersion } from '../../data/presentationVersions';
import { DoodlePaperBorder } from './InvitationMotifs';
import { InvitationOpening } from './InvitationOpening';
import { startInvitationMotion } from './invitationMotion';
import { startInvitationClickFeedback } from './invitationClickFeedback';
import { uniqueAlbumPhotos } from '../../utils/invitationMedia';
import { WeddingDateCalendar } from './WeddingDateCalendar';
import { WeddingCalendarActions, WeddingGuestDetails, hasWeddingGuestDetails, type GuestDetails } from './WeddingGuestDetails';
import { getTemplateDesign } from '../../data/templateDesigns';
import { InvitationMusic } from './InvitationMusic';
import { InvitationAlbum, InvitationFilm, InvitationGifts, InvitationWishes, InvitationRsvp, SectionIntro } from './InvitationSections';
import { weddingMusicTracks, allWeddingMusicTracks, isSupportedWeddingMusicUrl } from '../../data/weddingMusic';
import { weddingTemplates, type TemplateTier } from '../../data/templates';
import type { InvitationHiddenSection } from '../../types/admin';
import { isGroomInvitationSide, orderedInvitationNames, currentInvitationSide, type InvitationFamilies } from '../../utils/invitationSide';
import { weddingQrAccountHasDetails, type WeddingQrAccount, type WeddingQrAccounts } from '../../data/vietQr';
import {
  VIETNAM_WEDDING_THEMES,
  type VietnamWeddingTheme,
} from '../../data/vietnamWeddingPhotos';

export type SignatureDemoId = string;
export type SignatureTheme = 'template' | 'champagne' | 'blush' | 'emerald';
export type SignatureFont = 'template' | 'editorial' | 'modern' | 'classic';
export type SignatureRsvpQuestion = 'transport' | 'meal';

export interface SignatureDemoCustomization extends GuestDetails {
  tier?: TemplateTier;
  families?: InvitationFamilies;
  bride?: string;
  groom?: string;
  date?: string;
  dateLabel?: string;
  ceremonyDateLabel?: string;
  receptionDateLabel?: string;
  time?: string;
  ceremonyTime?: string;
  receptionTime?: string;
  hiddenSections?: InvitationHiddenSection[];
  ceremonyAddress?: string;
  receptionAddress?: string;
  venue?: string;
  address?: string;
  city?: string;
  headerMonogramText?: string;
  story?: string;
  ceremonyTitle?: string;
  receptionTitle?: string;
  heroKicker?: string;
  albumTitle?: string;
  timeLabel?: string;
  venueLabel?: string;
  signatureText?: string;
  theme?: SignatureTheme;
  fontStyle?: SignatureFont;
  musicUrl?: string;
  videoLink?: string;
  qrSeparateSides?: boolean;
  qrAccounts?: WeddingQrAccounts;
  hero?: string;
  heroPosition?: string;
  mainPhoto?: string;
  mainPhotoPosition?: string;
  videoBackground?: string;
  videoBackgroundPosition?: string;
  gallery?: string[];
  galleryPositions?: string[];
}

export interface SignatureRsvpPayload {
  name: string;
  attending: 'yes' | 'no';
  guestCount: number;
  answers: Partial<Record<SignatureRsvpQuestion, string>>;
  email?: string;
  message?: string;
  side?: 'groom' | 'bride' | null;
}

export interface SignatureWishPayload {
  name: string;
  message: string;
  side?: 'groom' | 'bride' | null;
}

export interface SignatureWishEntry extends SignatureWishPayload {
  id: string;
  submittedAt: string;
}

interface SignatureDemoProps {
  id: SignatureDemoId;
  customization?: SignatureDemoCustomization;
  embedded?: boolean;
  showMusicPlayer?: boolean;
  showPhotoDisclaimer?: boolean;
  startMusicOnFirstInteraction?: boolean;
  previewEntrance?:boolean;
  staticExport?: boolean;
  official?: boolean;
  presentationVersion?: PresentationVersion;
  editableRsvp?: boolean;
  sideOverride?: 'groom' | 'bride' | '';
  guestName?: string;
  guestGreeting?: 'formal' | 'friendly';
  rsvpQuestions?: SignatureRsvpQuestion[];
  existingSubmitted?: boolean;
  initialWishes?: SignatureWishEntry[];
  onRsvpSubmit?: (payload: SignatureRsvpPayload) => void | Promise<void>;
  onWishSubmit?: (payload: SignatureWishPayload) => void | Promise<void>;
}

interface SignatureDemoContent {
  id: SignatureDemoId;
  visualStyle?: string;
  tier: TemplateTier;
  label: string;
  bride: string;
  groom: string;
  date: string;
  dateLabel: string;
  time: string;
  venue: string;
  address: string;
  city: string;
  story: string;
  hero: string;
  gallery: string[];
}

const photoStory = (theme: VietnamWeddingTheme, offset = 0) => {
  const collection = VIETNAM_WEDDING_THEMES[theme];
  const photos = collection.map((_, index) => collection[(index + offset) % collection.length]);
  const [hero, ...gallery] = photos;
  return { hero, gallery };
};

const demos: Record<string, SignatureDemoContent> = {
  'little-big-day': {
    id:'little-big-day', tier:'199k', label:'TIN VUI · LITTLE BIG DAY', bride:'An Nhiên', groom:'Minh Khang',
    date:'2027-12-05', dateLabel:'05 · 12 · 2027', time:'17:00', venue:'The Little House', address:'Địa điểm minh họa · thay đổi trong Studio', city:'Hà Nội',
    story:'Có những niềm vui nhỏ xíu nhưng làm cả ngày bỗng thật đẹp. Hai chúng mình đã gom những khoảnh khắc ấy thành một lời mời và mong được cùng bạn cười thật nhiều trong ngày đặc biệt.',
    ...photoStory('giaTien',2),
  },
  'velvet-nocturne': {
    id:'velvet-nocturne', tier:'199k', label:'VELVET NOCTURNE · THE KEEPSAKE', bride:'Phương Linh', groom:'Hoàng Bách',
    date:'2027-11-28', dateLabel:'28 · 11 · 2027', time:'18:00', venue:'The Grand Hall', address:'Địa điểm minh họa · thay đổi trong Studio', city:'Hà Nội',
    story:'Trong những điều đẹp nhất của thời gian, có một điều chúng mình muốn giữ lại mãi: cảm giác được yêu thương. Xin mời bạn đến cùng chứng kiến chương mới của hai đứa.',
    ...photoStory('modernCeremony',3),
  },
  'love-on-a-roll': {
    id:'love-on-a-roll', tier:'159k', label:'LOVE NO. 01 · HAPPINESS RECEIPT', bride:'Tuệ An', groom:'Khải Nguyên',
    date:'2027-12-18', dateLabel:'18 · 12 · 2027', time:'17:30', venue:'The Love Station', address:'Địa điểm minh họa · thay đổi trong Studio', city:'Hà Nội',
    story:'Đơn hàng đặc biệt nhất của đời mình: một người để thương, vô vàn điều để nhớ. Cảm ơn bạn đã có mặt trên hành trình này. Hẹn gặp bạn để nhận thật nhiều niềm vui nhé!',
    ...photoStory('giaTien',1),
  },
  'garden-ballad': {
    id:'garden-ballad', tier:'199k', label:'GARDEN BALLAD · IN BLOOM', bride:'Mai Vy', groom:'Minh Triết',
    date:'2027-12-12', dateLabel:'12 · 12 · 2027', time:'16:30', venue:'The Bloom Garden', address:'Địa điểm minh họa · thay đổi trong Studio', city:'Đà Lạt',
    story:'Tình yêu lớn lên như những nhành hoa, qua những mùa dịu dàng và cả những mùa mưa. Chúng mình muốn dành ngày hôm ấy cho những người thân yêu, cùng nhau tạo thêm một ký ức thật đẹp.',
    ...photoStory('garden',2),
  },
  'sen-ngoc': {
    id: 'sen-ngoc', tier: '159k', label: 'SEN NGỌC · THANH ÂM HẠNH PHÚC',
    bride: 'An Nhiên', groom: 'Minh Khôi', date: '2027-11-20', dateLabel: '20 · 11 · 2027', time: '17:30',
    venue: 'Nhà vườn An Hiên', address: 'Địa điểm minh họa · vui lòng thay khi tạo thiệp', city: 'Huế',
    story: 'Từ một lời chào thân quen, chúng mình đã cùng đi qua những mùa thương nhớ. Nay xin gửi thiệp hồng, kính mời gia đình và bạn bè cùng nâng chén trà, chia sẻ niềm vui trong ngày hai nhà sum họp.',
    ...photoStory('heritage'),
  },
  'hy-su-do-son': {
    id: 'hy-su-do-son', tier: '159k', label: 'HỶ SỰ · TRĂM NĂM GIAI LÃO',
    bride: 'Thanh Trúc', groom: 'Đức Anh', date: '2027-11-20', dateLabel: '20 · 11 · 2027', time: '17:30',
    venue: 'Không gian tiệc Hỷ Viên', address: 'Địa điểm minh họa · vui lòng thay khi tạo thiệp', city: 'Hà Nội',
    story: 'Từ một lời chào thân quen, chúng mình đã cùng đi qua những mùa thương nhớ. Nay xin gửi thiệp hồng, kính mời gia đình và bạn bè cùng nâng chén trà, chia sẻ niềm vui trong ngày hai nhà sum họp.',
    ...photoStory('songHy'),
  },
  'pho-hoi': {
    id: 'pho-hoi', tier: '159k', label: 'PHỐ HỘI · MÌNH VỀ CHUNG NHÀ',
    bride: 'Hoài An', groom: 'Tuấn Kiệt', date: '2027-11-20', dateLabel: '20 · 11 · 2027', time: '17:30',
    venue: 'Vườn Nhà Hội', address: 'Địa điểm minh họa · vui lòng thay khi tạo thiệp', city: 'Hội An',
    story: 'Từ một lời chào thân quen, chúng mình đã cùng đi qua những mùa thương nhớ. Nay xin gửi thiệp hồng, kính mời gia đình và bạn bè cùng nâng chén trà, chia sẻ niềm vui trong ngày hai nhà sum họp.',
    ...photoStory('hoiAn'),
  },
  'verdant-veil': {
    id: 'verdant-veil', visualStyle: 'verdant-veil', tier: '199k', label: 'VERDANT VEIL · OUR MEMORIES',
    bride: 'Minh Thư', groom: 'Quang Anh', date: '2027-12-20', dateLabel: '20 · 12 · 2027', time: '17:30',
    venue: 'Verdant Garden', address: '12 Đặng Thai Mai, Tây Hồ', city: 'Hà Nội',
    story: 'Từ một lời chào rất khẽ, chúng mình đã đi cùng nhau qua nhiều mùa. Giữa khu vườn xanh và những người thân yêu, chúng mình muốn bắt đầu một chương mới thật bình yên.',
    ...photoStory('garden', 1),
  },
  'tui-minh-cuoi-roi': {
    id: 'tui-minh-cuoi-roi', visualStyle: 'playful-handdrawn', tier: '199k', label: 'TIN VUI NÈ · TỤI MÌNH CƯỚI RỒI!',
    bride: 'Ngọc Diệp', groom: 'Gia Huy', date: '2027-12-11', dateLabel: '11 · 12 · 2027', time: '18:00',
    venue: 'JW Marriott Hanoi', address: '8 Đỗ Đức Dục, Nam Từ Liêm', city: 'Hà Nội',
    story: 'Tụi mình đã cùng ăn thật nhiều món ngon, đi thật nhiều nơi và cười qua vô số chuyện nhỏ. Giờ thì tụi mình cưới nhau rồi — rất mong bạn đến quẩy và nâng ly cùng tụi mình!',
    ...photoStory('hanoiStudio', 1),
  },

  'art-deco-royal-basic': {
    id: 'art-deco-royal-basic', tier: '159k', label: 'ART NOUVEAU · THE CREST',
    bride: 'Ngọc Hà', groom: 'Bảo Long', date: '2027-03-13', dateLabel: '13 · 03 · 2027', time: '18:00',
    venue: 'The Garden Pavilion', address: '24 Quảng An, Tây Hồ', city: 'Hà Nội',
    story: 'Chúng mình gặp nhau trong một buổi chiều đầy nắng, rồi cùng vun đắp những ngày bình dị thành điều đẹp đẽ. Mong bạn có mặt để mở đầu chương mới ấy cùng chúng mình.',
    ...photoStory('garden'),
  },
  'art-deco-royal': {
    id: 'art-deco-royal', visualStyle: 'art-deco-royal-basic', tier: '199k', label: 'THE OLIVE GARDEN',
    bride: 'Ngọc Hà', groom: 'Bảo Long', date: '2027-03-13', dateLabel: '13 · 03 · 2027', time: '18:00',
    venue: 'The Garden Pavilion', address: '24 Quảng An, Tây Hồ', city: 'Hà Nội',
    story: 'Chúng mình gặp nhau trong một buổi chiều đầy nắng, rồi cùng vun đắp những ngày bình dị thành điều đẹp đẽ. Mong bạn có mặt để mở đầu chương mới ấy cùng chúng mình.',
    ...photoStory('garden', 2),
  },
  'luxury-gold-cinematic': {
    id: 'luxury-gold-cinematic', tier: '159k', label: 'A NIGHT TO REMEMBER',
    bride: 'Minh Anh', groom: 'Quang Huy', date: '2027-11-12', dateLabel: '12 · 11 · 2027', time: '18:30',
    venue: 'The Imperial Palace', address: '12 Nguyễn Huệ, Quận 1', city: 'TP. Hồ Chí Minh',
    story: 'Có những cuộc gặp khiến mọi khung hình sau đó đều trở nên đáng nhớ. Câu chuyện của chúng mình bắt đầu bằng một buổi chiều nhiều nắng và sẽ tiếp tục vào ngày hạnh phúc này.',
    ...photoStory('modernCeremony'),
  },
  'luxury-gold-frame': {
    id: 'luxury-gold-frame', tier: '159k', label: 'A CELEBRATION OF LOVE',
    bride: 'Khánh Linh', groom: 'Tuấn Anh', date: '2027-10-18', dateLabel: '18 · 10 · 2027', time: '17:30',
    venue: 'Riverside Palace', address: '360D Bến Vân Đồn, Quận 4', city: 'TP. Hồ Chí Minh',
    story: 'Một tình yêu bình yên, bền bỉ và luôn có chỗ cho tiếng cười. Sau những chuyến đi cùng nhau, chúng mình muốn bắt đầu chặng đường tiếp theo bên những người thân yêu nhất.',
    ...photoStory('hanoiStudio'),
  },
  'bloom-crystal-3d': {
    id: 'bloom-crystal-3d', tier: '199k', label: 'A LITTLE MORE MAGIC',
    bride: 'Mai Chi', groom: 'Đức Anh', date: '2027-12-18', dateLabel: '18 · 12 · 2027', time: '16:00',
    venue: 'The Glass Garden', address: '88 Nguyễn Du, Hai Bà Trưng', city: 'Hà Nội',
    story: 'Chúng mình tin những điều đẹp nhất thường lớn lên từ sự dịu dàng. Cảm ơn bạn đã là một phần trong câu chuyện; hãy cùng chúng mình viết chương mới dưới ánh đèn và những đóa hoa.',
    ...photoStory('hanoiStudio', 2),
  },
  'modern-dark-blue': {
    id: 'modern-dark-blue', tier: '109k', label: 'SAVE OUR DATE',
    bride: 'Lan Anh', groom: 'Minh Quân', date: '2027-09-06', dateLabel: '06 · 09 · 2027', time: '17:00',
    venue: 'Grand Convention Center', address: '15 Lê Duẩn, Quận 1', city: 'TP. Hồ Chí Minh',
    story: 'Một ngày thật đẹp đang đến gần. Chúng mình đã sẵn sàng cho lời hứa mới và sẽ vui hơn thật nhiều nếu có bạn cùng chung vui.',
    ...photoStory('modernCeremony', 2),
  },
  'minimal-elegant': {
    id: 'minimal-elegant', tier: '199k', label: 'TOGETHER, IN EVERY SEASON',
    bride: 'Thảo Vy', groom: 'Gia Bảo', date: '2027-05-22', dateLabel: '22 · 05 · 2027', time: '17:30',
    venue: 'The Atelier Garden', address: '27 Xuân Diệu, Tây Hồ', city: 'Hà Nội',
    story: 'Không cần điều gì quá lớn lao. Chỉ cần một mái nhà, những bữa cơm dài và người mình muốn kể nghe mọi chuyện. Chúng mình rất mong được gặp bạn trong ngày vui.',
    ...photoStory('hanoiStudio', 3),
  },
  'song-hy-contemporary': {
    id: 'song-hy-contemporary', tier: '159k', label: 'THIỆP HỒNG · SONG HỶ',
    bride: 'Minh Châu', groom: 'Đình Phúc', date: '2027-10-24', dateLabel: '24 · 10 · 2027', time: '17:30',
    venue: 'Gốm Sứ Palace', address: '45 Hàng Bông, Hoàn Kiếm', city: 'Hà Nội',
    story: 'Từ những lần trò chuyện bên tách trà đến một lời hẹn trăm năm, chúng mình đã cùng nhau đi qua nhiều mùa đáng nhớ. Ngày vui sẽ đẹp hơn khi có gia đình và bạn bè cùng chứng kiến.',
    ...photoStory('songHy', 2),
  },
  'riviera-blue': {
    id: 'riviera-blue', tier: '109k', label: 'A LITTLE LOVE BY THE SEA',
    bride: 'Hải Yến', groom: 'Trọng Nhân', date: '2027-06-19', dateLabel: '19 · 06 · 2027', time: '16:30',
    venue: 'La Mer Garden', address: '12 Võ Nguyên Giáp, Sơn Trà', city: 'Đà Nẵng',
    story: 'Chúng mình gặp nhau trong một chuyến đi và từ đó đã cùng nhau góp nhặt những ngày nhiều nắng. Hẹn gặp bạn bên biển để cùng nâng ly chúc mừng khởi đầu mới.',
    ...photoStory('coastal'),
  },
  'hoa-moc-editorial': {
    id: 'hoa-moc-editorial', tier: '159k', label: 'A GARDEN GATHERING',
    bride: 'Thùy Dương', groom: 'Hoàng Nam', date: '2027-04-10', dateLabel: '10 · 04 · 2027', time: '17:00',
    venue: 'Mộc Garden House', address: '18 Ngõ 36 Đào Tấn, Ba Đình', city: 'Hà Nội',
    story: 'Chúng mình yêu những điều mộc mạc: một khu vườn sau mưa, bữa tối kéo dài và câu chuyện chẳng cần vội kết thúc. Thật vui nếu bạn dành buổi chiều này để ở bên chúng mình.',
    ...photoStory('garden', 3),
  },
  'summer-postcard': {
    id: 'summer-postcard', tier: '199k', label: 'GREETINGS FROM OUR WEDDING',
    bride: 'Ngọc Mai', groom: 'Anh Khoa', date: '2027-08-08', dateLabel: '08 · 08 · 2027', time: '17:00',
    venue: 'The Coast Retreat', address: '24 Trần Phú, Nha Trang', city: 'Khánh Hòa',
    story: 'Chúng mình muốn ngày cưới giống như một chuyến đi mùa hè: đầy nắng, nhiều tiếng cười và có những người mình thương ở bên. Tấm thiệp này là lời nhắn nhỏ, mong bạn nhận lời ghé chơi.',
    ...photoStory('coastal', 2),
  },
};

function fallbackTheme(id: string): VietnamWeddingTheme {
  if (/(traditional|song-hy|hy-su|sen-ngoc|pho-hoi)/.test(id)) return 'songHy';
  if (/(riviera|summer|tropical)/.test(id)) return 'coastal';
  if (/(cinema|cinematic|dark|gold|vintage)/.test(id)) return 'modernCeremony';
  return 'hanoiStudio';
}

function fallbackStyle(id: string) {
  if (/verdant/.test(id)) return 'verdant-veil';
  if (/tui-minh|handdrawn|playful/.test(id)) return 'playful-handdrawn';
  if (/(traditional|song-hy|hy-su|sen-ngoc)/.test(id)) return 'song-hy-contemporary';
  if (/tropical/.test(id)) return 'tropical-sunset';
  if (/riviera/.test(id)) return 'riviera-blue';
  if (/bloom|crystal/.test(id)) return 'bloom-crystal-3d';
  if (/minimal-slide/.test(id)) return 'minimal-slide-clean';
  if (/minimal|classic/.test(id)) return 'minimal-elegant';
  if (/(watercolor|soft-fade|rose-storybook|blush)/.test(id)) return 'romantic-watercolor';
  if (/vintage/.test(id)) return 'vintage-film';
  if (/(floral|green)/.test(id)) return 'hoa-moc-editorial';
  if (/postcard/.test(id)) return 'summer-postcard';
  if (/(cinema|cinematic|dark|gold)/.test(id)) return 'luxury-gold-cinematic';
  return 'art-deco-royal-basic';
}

function fallbackDemo(id: string): SignatureDemoContent {
  const template = weddingTemplates.find((item) => item.id === id);
  const names = [
    ['Khánh An', 'Minh Quân'],
    ['Ngọc Mai', 'Đức Anh'],
    ['Thảo Nhi', 'Hoàng Nam'],
    ['Hải Yến', 'Gia Huy'],
  ];
  const identitySeed = Math.abs([...id].reduce((total, character) => total + character.charCodeAt(0), 0));
  const namePair = names[identitySeed % names.length];
  return {
    id,
    visualStyle: fallbackStyle(id),
    tier: template?.tier ?? '159k',
    label: template?.style.toLocaleUpperCase('vi') ?? 'A VIETNAMESE LOVE STORY',
    bride: namePair[0],
    groom: namePair[1],
    date: '2027-11-20',
    dateLabel: '20 · 11 · 2027',
    time: '17:30',
    venue: 'The Atelier Wedding Hall',
    address: 'Địa điểm minh họa · thay đổi trong Studio',
    city: fallbackTheme(id) === 'coastal' ? 'Đà Nẵng' : 'Việt Nam',
    story: 'Từ những ngày bình dị, chúng mình đã cùng vun đắp một hành trình nhiều yêu thương. Thật hạnh phúc khi được chia sẻ ngày khởi đầu mới với gia đình và những người bạn thân quý.',
    ...photoStory(fallbackTheme(id), identitySeed % 4),
  };
}

function SmallLabel({ children }: { children: string }) {
  return <p className="signature-eyebrow">{children}</p>;
}

function replyDeadline(dateValue: string) {
  const deadline = new Date(`${dateValue}T00:00:00`);
  deadline.setDate(deadline.getDate() - 14);
  return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(deadline);
}

function timeAfter(timeValue: string, minutes: number) {
  const [hour = 0, minute = 0] = timeValue.split(':').map(Number);
  const total = (hour * 60 + minute + minutes) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function safeHttpsUrl(value?: string) {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function youtubeVideoId(value: string) {
  try {
    const url = new URL(value);
    if (url.hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1).split('/')[0];
      return /^[\w-]{11}$/.test(videoId) ? videoId : undefined;
    }
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      const videoId = url.searchParams.get('v')
        ?? /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1];
      return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : undefined;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function SignatureDemo({
  id,
  customization,
  embedded = false,
  showMusicPlayer = false,
  showPhotoDisclaimer = true,
  startMusicOnFirstInteraction = false,
  previewEntrance = false,
  staticExport = false,
  official = false,
  presentationVersion,
  editableRsvp = false,
  sideOverride,
  guestName,
  guestGreeting = 'formal',
  rsvpQuestions = [],
  existingSubmitted = false,
  initialWishes = [],
  onRsvpSubmit,
  onWishSubmit,
}: SignatureDemoProps) {
  const release = presentationVersion ?? (official && !staticExport ? LEGACY_PRESENTATION : presentationForTemplate(id));
  const journey = release === STUDIO_JOURNEY_PRESENTATION ? studioJourneyId(id) : undefined;
  const gardenJourney = journey === 'vuon-olive';
  const familyJourney = journey === 'lua-son';
  const keepsakeJourney = journey === 'thu-gui-ngay-xua';
  const sampleJourney = !official && !customization?.bride?.trim() && !customization?.groom?.trim();
  const revised = hasIllustratedPresentation(release);
  const artDirected = hasArtDirection(release);
  const rasterDirected = hasRasterPresentation(release);
  const refined = hasRefinedPresentation(release);
  const experience = hasExperiencePresentation(release);
  const styleHref=presentationStylesHref(release);
  const profile = official || presentationVersion ? releasedTemplateProfile(id) ?? (release===LEGACY_PRESENTATION?releasedTemplateProfile('classic-minimalist'):undefined) : undefined;
  const design = profile?.design ?? getTemplateDesign(id);
  const photoRefresh = hasPhotoPresentation(release);
  const photos = photoRefresh ? signaturePhotoStory(id,design) : photoStory(design.photoTheme, design.photoOffset);
  const baseDemo = demos[id] ?? fallbackDemo(id);
  const hasOwnPhotos = photoRefresh && Boolean(customization?.hero || customization?.mainPhoto || customization?.gallery?.some(Boolean));
  const demo: SignatureDemoContent = {
    ...baseDemo,
    label: profile?.label ?? getStudioEdition(id)?.name ?? baseDemo.label,
    tier: customization?.tier ?? profile?.tier ?? baseDemo.tier,
    bride: customization?.bride?.trim() || (official ? "Cô dâu" : baseDemo.bride),
    groom: customization?.groom?.trim() || (official ? "Chú rể" : baseDemo.groom),
    date: customization?.date || (official ? '' : baseDemo.date),
    dateLabel: customization?.dateLabel || (official ? 'Ngày cưới sẽ được cập nhật' : baseDemo.dateLabel),
    time: customization?.time || (official ? '' : baseDemo.time),
    venue: customization?.venue || (official ? '' : baseDemo.venue),
    address: customization?.address || (official ? '' : baseDemo.address),
    city: customization?.city || (official ? 'Việt Nam' : baseDemo.city),
    story: customization?.story || (official ? '' : baseDemo.story),
    hero: customization?.hero || (official ? customization?.mainPhoto || customization?.gallery?.[0] || "" : (photoRefresh ? customization?.mainPhoto || customization?.gallery?.find(Boolean) || photos.hero : design.cover || photos.hero)),
    gallery: official ? (customization?.gallery ?? []).filter(Boolean).slice(0,(customization?.tier??baseDemo.tier)==='109k'?10:30) : customization?.gallery?.length ? customization.gallery.slice(0,(customization?.tier??baseDemo.tier)==='109k'?10:30) : hasOwnPhotos ? [] : photos.gallery,
  };
  const designRef = useRef<HTMLElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const identity = artDirected ? getInvitationArt(design.layout) : undefined;
  const interaction=experience?getSignatureInteraction(design.layout):undefined;
  const [visibleMap,setVisibleMap]=useState<string>();
  const replayFocus=useRef(false);
  const openingDuration = getStudioEdition(design.layout) || release === ENTRANCE_PRESENTATION ? getSignatureEntrance(design.layout).duration : interaction?.duration ?? identity?.duration ?? (revised ? ({'receipt-roll':1450,'velvet-locket':1040,'garden-ballroom':920,'doodle-card':850}[design.layout] ?? 720) : 720);
  const openingEnabled = !staticExport && (!embedded || startMusicOnFirstInteraction || previewEntrance);
  const [entrance, setEntrance] = useState<{ id: string; phase: 'closed' | 'opening' | 'open' }>(() => ({ id, phase: typeof window !== 'undefined' && window.location.hash.length > 1 && window.location.hash !== '#trang-chu' ? 'open' : 'closed' }));
  const phase = !openingEnabled ? 'open' : entrance.id === id ? entrance.phase : 'closed';
  const focusAfterOpening = useRef(false);
  function openInvitation(skip = false) {
    focusAfterOpening.current = true;
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setEntrance({ id, phase: skip || reduced ? 'open' : 'opening' });
  }
  function replayOpening(){
    replayFocus.current=true;
    setEntrance({id,phase:'closed'});
  }
  useEffect(()=>{
    if(phase!=='closed'||!replayFocus.current)return;
    replayFocus.current=false;
    designRef.current?.scrollIntoView({block:'start',behavior:'instant'});
    designRef.current?.querySelector<HTMLButtonElement>('.invitation-gate__open')?.focus({preventScroll:true});
  },[phase]);
  useEffect(() => {
    if (phase !== 'opening') return;
    const timer = window.setTimeout(() => setEntrance({ id, phase: 'open' }), openingDuration);
    return () => window.clearTimeout(timer);
  }, [id, phase, openingDuration]);
  useEffect(() => {
    if (phase !== 'open' || !focusAfterOpening.current) return;
    focusAfterOpening.current = false;
    designRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    designRef.current?.querySelector<HTMLElement>('.collection-cover h1')?.focus({ preventScroll: true });
  }, [phase]);

  const albumPhotos = uniqueAlbumPhotos(demo.gallery.map((src, index) => ({ src, position: customization?.galleryPositions?.[index] })));
  const mapAddress = customization?.receptionAddress || demo.address || demo.venue;
  const mapQuery = encodeURIComponent([mapAddress, demo.city].filter(Boolean).join(', '));
  const videoLink = safeHttpsUrl(customization?.videoLink);
  const youtubeId = videoLink ? youtubeVideoId(videoLink) : undefined;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;
  const coupleNames = orderedInvitationNames(demo.bride, demo.groom, sideOverride);
  const couple = `${coupleNames[0]} & ${coupleNames[1]}`;
  const locationLabel = demo.city.toLocaleLowerCase('vi') === 'việt nam' ? 'Việt Nam' : `${demo.city} · Việt Nam`;
  const premium = demo.tier !== '109k';
  const diamond = demo.tier === '199k';
  const isSectionVisible = (section: InvitationHiddenSection) => {
    if (customization?.hiddenSections?.includes(section)) return false;
    if (section === 'album') return albumPhotos.length > 0;
    if (section === 'video') return Boolean(videoLink);
    if (!official) return true;
    if (section === 'story') return Boolean(demo.story.trim());
    if (section === 'venue') return Boolean(mapAddress.trim());
    return true;
  };
  const illustratedJourney = revised && ['doodle-card','garden-ballroom'].includes(design.layout);
  const doodleNotes = release === STATIONERY_ENTRANCE_PRESENTATION && design.layout === 'doodle-card';
  const configuredDetails: GuestDetails | undefined = customization ??
    (!official && isSectionVisible('timeline') && ['doodle-card','garden-ballroom'].includes(design.layout) ?
      {
        scheduleNote: `${demo.time} | Đón khách & chụp ảnh\n${timeAfter(demo.time, 30)} | Trao lời hẹn ước\n${timeAfter(demo.time, 60)} | Khai tiệc\n${timeAfter(demo.time, 120)} | Nâng ly cùng nhau`,
        dressCode: design.layout==='garden-ballroom'?'Kem, xanh olive, hồng phấn hoặc nâu nhạt.':'Kem, đỏ berry hoặc sắc màu bạn yêu thích.',
        thankYouNote:'Có bạn trong ngày vui là món quà ý nghĩa nhất.',
      } : undefined);
  const closingNote = doodleNotes ? configuredDetails?.thankYouNote?.trim() || 'Cảm ơn bạn đã đến chung vui cùng tụi mình.' : '';
  const qrSide = currentInvitationSide(sideOverride);
  const giftCards: Array<{ key: 'shared' | 'groom' | 'bride'; title: string; account?: WeddingQrAccount }> =
    customization?.qrSeparateSides
      ? qrSide
        ? [{ key: qrSide, title: qrSide === 'groom' ? 'Mã mừng cưới nhà trai' : 'Mã mừng cưới nhà gái', account: customization.qrAccounts?.[qrSide] }]
        : [
          { key: 'groom', title: 'Mã mừng cưới nhà trai', account: customization.qrAccounts?.groom },
          { key: 'bride', title: 'Mã mừng cưới nhà gái', account: customization.qrAccounts?.bride },
        ]
      : [{ key: 'shared', title: 'Mã mừng cưới dùng chung', account: customization?.qrAccounts?.shared }];
  const showGifts = diamond && isSectionVisible('qr') && (!official || giftCards.some(card=>weddingQrAccountHasDetails(card.account)));
  const showStory = premium && isSectionVisible('story');
  const showEvents = isSectionVisible('events');
  const showRsvp = isSectionVisible('rsvp');
  const families = familyJourney ? customization?.families ?? (sampleJourney ? sampleInvitationFamilies(demo.date) : {}) : {};
  const familyHasVenue = Object.values(families).some(family => family.venue || family.ceremonyAddress || family.receptionAddress);
  const showVenue = familyJourney && showEvents && Object.keys(families).length
    ? familyHasVenue && !customization?.hiddenSections?.includes('venue')
    : isSectionVisible('venue');
  const guestDetails = configuredDetails && (journey || doodleNotes) ? {
    ...configuredDetails,
    ...(doodleNotes ? { thankYouNote: undefined } : {}),
    ...(gardenJourney ? { scheduleNote: undefined, dressCode: undefined, ...(showVenue ? { guestGuide: undefined } : {}) } : {}),
    ...(familyJourney ? { familyNote: undefined, ...(showVenue && showEvents ? { guestGuide: undefined } : {}) } : {}),
  } : configuredDetails;
  const guestDetailsSection = guestDetails ? <WeddingGuestDetails details={guestDetails} design={design}/> : null;
  const venueInJourney = gardenJourney || (familyJourney && showEvents);
  const showAlbum = keepsakeJourney
    ? !customization?.hiddenSections?.includes('album') && Boolean(albumPhotos.length || demo.hero || customization?.mainPhoto)
    : isSectionVisible('album');
  const keepsakePhotos = keepsakeJourney && showAlbum ? uniqueAlbumPhotos([
    { src: demo.hero, position: customization?.heroPosition },
    { src: customization?.mainPhoto || '', position: customization?.mainPhotoPosition },
    ...albumPhotos,
  ]) : [];
  const extraKeepsakePhotos = keepsakePhotos.slice(3);
  const keepsakes = keepsakeJourney && showStory ? keepsakeStory(demo.story, sampleJourney && !customization?.story) : undefined;
  const showPlayfulGuide = !official && demo.visualStyle === 'playful-handdrawn' && isSectionVisible('timeline');
  const showGuestDetails=Boolean(guestDetails&&hasWeddingGuestDetails(guestDetails));
  // Same sequence as the actual rendered chapters; no gaps for hidden,
  // unconfigured, lower-tier or guest-specific sections.
  const chapterOrder: string[] = [];
  if (showStory && (!journey || keepsakeJourney)) chapterOrder.push('story');
  if (keepsakeJourney && showAlbum) chapterOrder.push('keepsake-album');
  if (showEvents) chapterOrder.push('signature-events-title');
  if ((gardenJourney || familyJourney) && showStory) chapterOrder.push('story');
  if (showPlayfulGuide) chapterOrder.push('signature-playful-guide-title');
  if (illustratedJourney && showGuestDetails) chapterOrder.push('mp-wedding-details-title');
  if (showAlbum && (!keepsakeJourney || extraKeepsakePhotos.length > 0)) chapterOrder.push('signature-gallery-title');
  if (diamond && videoLink && isSectionVisible('video')) chapterOrder.push('film-title');
  if (showGifts) chapterOrder.push('gift-title');
  if (diamond && isSectionVisible('guestbook')) chapterOrder.push('wish-title');
  if (showVenue) chapterOrder.push('venue');
  if (!illustratedJourney && showGuestDetails) chapterOrder.push('mp-wedding-details-title');
  if (isSectionVisible('rsvp')) chapterOrder.push('signature-rsvp-title');
  const stopsByChapter: Record<string,{label:string;href:string}> = {
    story:{label:'Câu chuyện',href:'#cau-chuyen'},'signature-events-title':{label:'Ngày vui',href:'#su-kien'},
    'keepsake-album':{label:'Album',href:'#album'},'signature-gallery-title':keepsakeJourney?{label:'Thêm ảnh',href:'#album-tiep'}:{label:'Album',href:'#album'},'film-title':{label:'Thước phim',href:'#video'},
    'wish-title':{label:'Lời chúc',href:'#loi-chuc'},venue:{label:'Địa điểm',href:'#dia-diem'},
    'signature-rsvp-title':{label:'Hồi âm',href:'#xac-nhan'},
  };
  const experienceStops=experience?chapterOrder.flatMap(chapter=>stopsByChapter[chapter]?[stopsByChapter[chapter]]:[]):[];
  const firstSectionTarget = premium && isSectionVisible('story') ? '#cau-chuyen'
    : isSectionVisible('events') ? '#su-kien'
      : isSectionVisible('album') ? '#album'
        : isSectionVisible('venue') ? '#dia-diem' : isSectionVisible('rsvp') ? '#xac-nhan' : '#trang-chu';
  const ceremonyTitle = customization?.ceremonyTitle || 'Lễ thành hôn';
  const receptionTitle = customization?.receptionTitle || 'Tiệc mừng thân mật';
  const greeting = guestName
    ? `${guestGreeting === 'friendly' ? 'Thân mời' : 'Trân trọng kính mời'} ${guestName} đến chung vui`
    : 'Trân trọng kính mời bạn đến chung vui';
  const disclaimer = showPhotoDisclaimer ? (customization
    ? 'Bản thiệp cá nhân hóa · Hình ảnh có thể thay đổi trước khi xuất bản'
    : 'Ảnh minh họa · Tên và thông tin trong demo là hư cấu') : undefined;
  const journeyEvents = journey ? [
    { title: ceremonyTitle, date: customization?.ceremonyDateLabel || (demo.date ? demo.dateLabel : ''), time: customization?.ceremonyTime || demo.time, address: customization?.ceremonyAddress || mapAddress },
    { title: receptionTitle, date: customization?.receptionDateLabel || (demo.date ? demo.dateLabel : ''), time: customization?.receptionTime || demo.time, address: customization?.receptionAddress || mapAddress },
  ] : [];
  const schedule = gardenJourney && isSectionVisible('timeline')
    ? gardenStops(customization?.scheduleNote || (sampleJourney ? `${demo.time} | Đón khách và chụp ảnh
${timeAfter(demo.time, 30)} | Trao lời hẹn ước
${timeAfter(demo.time, 60)} | Khai tiệc` : undefined))
    : [];
  const gardenSchedule = schedule.length ? schedule : journeyEvents.filter(event => event.time).map(event => ({ time: event.time, label: event.title }));

  const headerMonogramText = customization?.headerMonogramText?.trim();
  const orderedHeaderMonogramText = headerMonogramText && isGroomInvitationSide(sideOverride) && headerMonogramText.includes('&')
    ? (() => {
      const [left, ...right] = headerMonogramText.split('&');
      return `${right.join('&').trim()} & ${left.trim()}`;
    })()
    : headerMonogramText;
  const [paper, ink, accent, muted, support] = design.palette;
  const typefaces = { serif: '"Wedding Serif", Georgia, serif', sans: '"Wedding Sans", system-ui, sans-serif', classic: 'Georgia, Times New Roman, serif', italic: '"Wedding Serif", Georgia, serif', mono: '"Courier New", monospace' };
  const designStyle = {
    ...(identity?{'--mp-v3-opening-duration':identity.duration+'ms','--mp-v3-chapter-duration':Math.max(680,Math.min(950,identity.duration-50))+'ms'}:{}),
    ...(!customization?.theme || customization.theme === 'template' ? {
      '--sig-paper': paper, '--sig-ink': ink, '--sig-accent': accent, '--sig-muted': muted,
      '--sig-line': 'color-mix(in srgb, var(--sig-ink) 18%, transparent)',
    } : {}),
    ...(!customization?.fontStyle || customization.fontStyle === 'template' ? { '--sig-heading-font': typefaces[design.typeface] } : {}),
    '--collection-support': support,
    ...(interaction?{'--mp-v6-duration':interaction.duration+'ms'}:{}),
  } as CSSProperties;
  const appearanceClasses = [
    `signature-demo collection-design signature-demo--${demo.id}`,
    customization?.theme && customization.theme !== 'template' ? `signature-demo--theme-${customization.theme}` : '',
    customization?.fontStyle && customization.fontStyle !== 'template' ? `signature-demo--font-${customization.fontStyle}` : '',
    embedded ? 'signature-demo--embedded' : '',
  ].filter(Boolean).join(' ');


  useLayoutEffect(() => {
    const root = designRef.current;
    if (!root || phase !== 'open' || staticExport || (embedded && !startMusicOnFirstInteraction && !previewEntrance)) return;
    return startInvitationMotion(root);
  }, [id, phase, staticExport, embedded, startMusicOnFirstInteraction, previewEntrance]);


  const defaultTrack=weddingMusicTracks[['romantic','editorial','heritage','botanical'].includes(design.family) ? 0 : 1].url;
  const track = customization?.musicUrl && premium && ((experience?allWeddingMusicTracks:weddingMusicTracks).some(item => item.url === customization.musicUrl) || isSupportedWeddingMusicUrl(customization.musicUrl))
    ? customization.musicUrl : defaultTrack;

  // One delegated interaction layer: the shared animation profile determines
  // the tactile feedback while leaving form submissions and links untouched.
  useEffect(() => {
    const root = designRef.current;
    if (!root || staticExport) return;
    if (hasTouchPresentation(release)) {
      if(embedded&&!showMusicPlayer&&!previewEntrance&&!startMusicOnFirstInteraction)return;
      return startInvitationClickFeedback(root,design);
    }
    if ((embedded && !showMusicPlayer) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>('button, .collection-cover__actions a, .signature-venue__actions a');
      if (!button || button.matches(':disabled') || !root.contains(button)) return;
      if (button.closest('.invitation-music__panel')) return;
      if (experience && !button.matches('.invitation-gate__open,.collection-cover__actions a,.signature-venue__actions a,.experience-rsvp__submit'))return;
      const rect = button.getBoundingClientRect();
      const feedback = document.createElement('span');
      feedback.className = 'invitation-click-feedback';
      feedback.setAttribute('aria-hidden', 'true');
      // position in viewport, so overflow-hidden cards never clip the accent
      feedback.style.left = `${event.clientX || rect.left + rect.width / 2}px`;
      feedback.style.top = `${event.clientY || rect.top + rect.height / 2}px`;
      feedback.style.setProperty('--feedback-color', getComputedStyle(root).getPropertyValue('--sig-accent').trim());
      feedback.dataset.motion = design.motion;
      feedback.textContent = artDirected ? design.motif : design.family === 'romantic' || design.family === 'playful' ? '♡' : design.family === 'heritage' ? '✧' : '✦';
      document.body.appendChild(feedback);
      feedback.addEventListener('animationend', () => feedback.remove(), { once: true });
      window.setTimeout(() => feedback.remove(), 1000);
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [id, staticExport, embedded, showMusicPlayer, previewEntrance, startMusicOnFirstInteraction, design, artDirected, experience, release]);

  return (<>
    {!staticExport&&typeof document!=='undefined'&&styleHref&&<link rel="stylesheet" href={styleHref} precedence="invitation-release"/>}
    <InvitationPresentation.Provider value={release}><InvitationChapterOrder.Provider value={chapterOrder}><main ref={designRef} className={appearanceClasses} style={designStyle} data-presentation-version={release} data-v3-material={identity?.material} data-v3-motion={identity?.motion} data-signature-effect={interaction?.effect} data-design={design.layout} data-family={design.family} data-gallery={design.gallery} data-typeface={design.typeface} data-entrance={design.motion} data-invitation-phase={phase} data-interactive={openingEnabled}>
      {phase !== 'open' && <InvitationOpening design={design} names={[coupleNames[0], coupleNames[1]]}
        date={demo.date} dateLabel={demo.dateLabel} guestName={guestName} guestGreeting={guestGreeting}
        opening={phase === 'opening'} onOpen={openInvitation}
        portrait={experience || getStudioEdition(design.layout) ? demo.hero : undefined} secondPhoto={experience&&demo.gallery[0]!==demo.hero?demo.gallery[0]:undefined}
        hasOwnPortrait={hasOwnPhotos}
        portraitPosition={release===ENTRANCE_PRESENTATION||release===STATIONERY_ENTRANCE_PRESENTATION||journey?(customization?.heroPosition || (!official&&!hasOwnPhotos?'center 25%':undefined)):undefined}
        secondPosition={release===ENTRANCE_PRESENTATION||release===STATIONERY_ENTRANCE_PRESENTATION||journey?customization?.galleryPositions?.[0]:undefined}
        withMusic={experience&&(!embedded||startMusicOnFirstInteraction)} />}
      {staticExport && <InvitationMusic key={id} track={track} customAllowed={premium} autoStart={false} staticExport pausedForVideo={videoPlaying} root={designRef} experience={experience} />}

      <nav className="signature-nav" aria-label="Điều hướng thiệp cưới">
        <a className="signature-nav__monogram" href="#trang-chu" aria-label={`Đầu thiệp ${orderedHeaderMonogramText || couple}`}>
          {orderedHeaderMonogramText
            ? orderedHeaderMonogramText.split(/(&)/g).map((part, index) => part === '&'
              ? <i key={`amp-${index}`}>&amp;</i>
              : <span className="signature-nav__monogram-text" key={`text-${index}`}>{part}</span>)
            : <><span className="signature-nav__monogram-text">{coupleNames[0].charAt(0)}</span><i>&amp;</i><span className="signature-nav__monogram-text">{coupleNames[1].charAt(0)}</span></>}
        </a>
        <div className="signature-nav__links">
          {showStory && <a href="#cau-chuyen">Câu chuyện</a>}
          {isSectionVisible('events') && <a href="#su-kien">Ngày vui</a>}
          {showAlbum && <a href="#album">Album</a>}
          {showVenue && <a href="#dia-diem">Địa điểm</a>}
        </div>
        {isSectionVisible('rsvp') && <a className="signature-nav__rsvp" href="#xac-nhan" aria-label="Hồi âm tham dự">Hồi âm</a>}
        {experience&&!staticExport&&<GuestQuickInfo couple={couple} date={demo.date} dateLabel={demo.dateLabel}
          time={isSectionVisible('events')?customization?.receptionTime||demo.time:''} venue={showVenue || !journey ? demo.venue : ''} address={showVenue || !journey ? mapAddress : ''}
          directionsHref={showVenue&&mapAddress?directionsLink:undefined} showRsvp={isSectionVisible('rsvp')}/>}
        {!staticExport && (!embedded || showMusicPlayer || startMusicOnFirstInteraction) && <InvitationMusic key={id} track={track}
          customAllowed={premium} autoStart={!embedded || startMusicOnFirstInteraction} staticExport={false} pausedForVideo={videoPlaying} root={designRef} experience={experience} />}
      </nav>

      {journey ? <StudioJourney variant={journey} couple={couple} date={demo.date}
        dateLabel={demo.date ? demo.dateLabel : ''} greeting={greeting} hero={{ src: demo.hero, position: customization?.heroPosition }}
        story={keepsakes?.note || ''} showStory={showStory} showEvents={showEvents} showVenue={showVenue} showRsvp={showRsvp}
        albumTitle={customization?.albumTitle} venueLabel={customization?.venueLabel} venue={demo.venue}
        address={mapAddress} directions={directionsLink} dressCode={customization?.dressCode || (sampleJourney ? 'Kem, be hoặc xanh ô liu.' : undefined)}
        guestGuide={customization?.guestGuide} familyNote={customization?.familyNote} preferredSide={qrSide}
        families={families} events={journeyEvents} stops={gardenSchedule} photos={keepsakePhotos.slice(0, 3)}
        moments={keepsakes?.moments ?? []} disclaimer={disclaimer} useSampleImages={!official && !staticExport}/>
        : <CollectionCover
        design={design}
        names={[coupleNames[0], coupleNames[1]]}
        label={customization?.heroKicker || demo.label}
        dateLabel={demo.dateLabel}
        date={demo.date}
        location={locationLabel}
        hero={demo.hero}
        secondary={demo.gallery[0]}
        heroPosition={customization?.heroPosition || (photoRefresh && !official && !hasOwnPhotos ? 'center 25%' : undefined)}
        greeting={greeting}
        firstSectionTarget={firstSectionTarget}
        showRsvp={isSectionVisible('rsvp')}
        disclaimer={disclaimer}
        optimizeImages={!staticExport}
        official={official}
        stops={experienceStops}
        illustratedDemo={revised && !photoRefresh && !official && !customization?.hero && !customization?.mainPhoto}
      />}

      {!keepsakeJourney && !premium && customization?.mainPhoto && (
        <section className="signature-main-photo" aria-label="Ảnh chính">
          <img src={customization.mainPhoto} alt={`Ảnh chính của ${couple}`} style={customization.mainPhotoPosition ? { objectPosition: customization.mainPhotoPosition } : undefined} />
        </section>
      )}

      {!keepsakeJourney && showStory && (
        <section className="signature-story" data-no-photo={official&&!customization?.mainPhoto&&!demo.gallery.length&&!demo.hero} id="cau-chuyen" aria-labelledby="signature-story-title">
          <div className="signature-story__copy">
            {refined?<RefinedChapterKicker chapter="story" label="OUR STORY" design={design}/>:<>{revised&&<ConceptChapterArt layout={design.layout} family={design.family} chapter="story"/>}<SmallLabel>OUR STORY</SmallLabel></>}
            {refined?<><h2 id="signature-story-title">{design.storyTitle}</h2><p className="mp-v5-story-subtitle">{design.storySubtitle}</p></>:<h2 id="signature-story-title">{design.storyTitle}<br /><em>{design.storySubtitle}</em></h2>}
            <p>{demo.story}</p>
          </div>
          {(!official || customization?.mainPhoto || demo.gallery.length || demo.hero) && <figure className="signature-story__photo">
            <img src={customization?.mainPhoto || demo.gallery[1] || demo.gallery[0] || demo.hero} alt={`${couple} trong buổi chụp ảnh cưới`} loading="lazy" style={customization?.mainPhotoPosition ? { objectPosition: customization.mainPhotoPosition } : customization?.galleryPositions?.[1] ? { objectPosition: customization.galleryPositions[1] } : undefined} />
            <figcaption>{coupleNames[0]} <i>&amp;</i> {coupleNames[1]}</figcaption>
          </figure>}
        </section>
      )}

      {!gardenJourney && !familyJourney && showEvents && <section className="signature-events" id="su-kien" aria-labelledby="signature-events-title">
        <SectionIntro id="signature-events-title" kicker="SAVE THE DATE / 02" title="Hẹn gặp bạn trong ngày vui" subtitle="Một ngày thật đẹp sẽ trọn vẹn hơn khi có bạn ở bên." design={design} />
        <div className="signature-save-date">
          <div className="mp-date-column"><WeddingDateCalendar date={demo.date} dateLabel={demo.dateLabel}/><WeddingCalendarActions date={demo.date} couple={couple} location={[demo.venue,mapAddress].filter(Boolean).join(", ")}/></div>
          <div className="signature-event-grid">
            <article className="signature-event-card signature-event-card--primary">
              {doodleNotes && <DoodlePaperBorder variant="note"/>}
              {artDirected&&!rasterDirected&&!hasIllustratedTheme(design.layout)?<SignatureChapterMark layout={design.layout} chapter="ceremony"/>:revised&&(!rasterDirected||hasIllustratedTheme(design.layout))&&(!refined||design.layout!=='velvet-locket')&&<ConceptIllustration layout={design.layout} motif="ceremony" className="mp-v2-event-art"/>}
              <span className="signature-event-card__number">01 / CEREMONY</span>
              <CalendarDays aria-hidden="true" />
              <h3>{ceremonyTitle}</h3>
              <p>{customization?.ceremonyDateLabel || demo.dateLabel}</p>
              <span><Clock3 aria-hidden="true" /> {customization?.timeLabel ? `${customization.timeLabel}: ` : ''}{customization?.ceremonyTime || demo.time || "Giờ sẽ cập nhật"}</span>
              <span><MapPin aria-hidden="true" /> {customization?.ceremonyAddress || demo.venue || "Địa điểm sẽ cập nhật"}</span>
            </article>
            <article className="signature-event-card">
              {doodleNotes && <DoodlePaperBorder variant="note"/>}
              {artDirected&&!rasterDirected&&!hasIllustratedTheme(design.layout)?<SignatureChapterMark layout={design.layout} chapter="reception"/>:revised&&(!rasterDirected||hasIllustratedTheme(design.layout))&&(!refined||design.layout!=='velvet-locket')&&<ConceptIllustration layout={design.layout} motif="reception" className="mp-v2-event-art"/>}
              <span className="signature-event-card__number">02 / RECEPTION</span>
              <Heart aria-hidden="true" />
              <h3>{receptionTitle}</h3>
              <p>{customization?.receptionDateLabel || demo.dateLabel}</p>
              <span><Clock3 aria-hidden="true" /> {customization?.receptionTime || demo.time || "Giờ sẽ cập nhật"} · Đón khách</span>
              <span><MapPin aria-hidden="true" /> {customization?.receptionAddress || demo.venue || "Địa điểm sẽ cập nhật"}</span>
            </article>
          </div>
        </div>
      </section>}

      {showPlayfulGuide && (
        <section className="signature-playful-guide" aria-labelledby="signature-playful-guide-title">
          <header className="signature-section-heading">
            {refined?<RefinedChapterKicker chapter="signature-playful-guide-title" label="NHỚ NHA!" design={design}/>:<SmallLabel>NHỚ NHA!</SmallLabel>}
            <h2 id="signature-playful-guide-title">Tối hôm ấy</h2>
            <p>Một chiếc lịch trình nhỏ để bạn không bỏ lỡ phần vui nhất.</p>
          </header>
          <div className="signature-playful-guide__timeline">
            {[
              [demo.time, 'Đón khách & đồ uống chào'],
              [timeAfter(demo.time, 30), 'Làm lễ'],
              [timeAfter(demo.time, 60), 'Khai tiệc & lời chúc'],
              [timeAfter(demo.time, 150), 'Điệu nhảy đầu tiên'],
            ].map(([time, label]) => (
              <div key={label}><strong>{time}</strong><span>{label}</span></div>
            ))}
          </div>
          <div className="signature-playful-guide__cards">
            <article>
              <span aria-hidden="true">◯ ◯ ●</span>
              <h3>Mặc gì?</h3>
              <p>Thoải mái là chính. Kem, hồng phấn và xanh olive sẽ lên hình rất xinh.</p>
            </article>
            <article>
              <span aria-hidden="true">🥂</span>
              <h3>Quầy đồ uống</h3>
              <p>Mojito, espresso martini, vang và những lựa chọn không cồn.</p>
            </article>
            <article>
              <span aria-hidden="true">🍽</span>
              <h3>Thực đơn</h3>
              <p>Khai vị theo mùa, món chính ấm áp và một chiếc bánh cưới thật ngon.</p>
            </article>
          </div>
        </section>
      )}

      {illustratedJourney && guestDetailsSection}
      {showAlbum && (!keepsakeJourney || extraKeepsakePhotos.length > 0) && <InvitationAlbum key={id+'-album'}
        sectionId={keepsakeJourney ? 'album-tiep' : undefined} photos={keepsakeJourney ? extraKeepsakePhotos : albumPhotos} couple={couple}
        title={keepsakeJourney ? 'Thêm ảnh kỷ niệm' : customization?.albumTitle} design={design} staticExport={staticExport} responsiveSamples={hasTouchPresentation(release) && !official && !staticExport} slideshow={diamond && !customization?.hiddenSections?.includes('video') && !videoLink} />}
      {diamond && videoLink && isSectionVisible('video') && <InvitationFilm key={id+'-film'} cover={customization?.videoBackground}
        position={customization?.videoBackgroundPosition} videoLink={videoLink} youtubeId={youtubeId} couple={couple} design={design} onVideoActive={setVideoPlaying} staticExport={staticExport} />}
      {showGifts && <InvitationGifts cards={official?giftCards.filter(c=>weddingQrAccountHasDetails(c.account)):giftCards} design={design} />}
      {diamond && isSectionVisible('guestbook') && <InvitationWishes key={id+'-wishes'} couple={couple} design={design} initialWishes={initialWishes} onSubmit={onWishSubmit} staticExport={staticExport} />}

      {!venueInJourney && showVenue && <section className="signature-venue" id="dia-diem" aria-labelledby="signature-venue-title">
        <div>
          {refined?<RefinedChapterKicker chapter="venue" label={customization?.venueLabel || 'THE PLACE'} design={design}/>:<>{revised&&<ConceptChapterArt layout={design.layout} family={design.family} chapter="venue"/>}<SmallLabel>{customization?.venueLabel || 'THE PLACE'}</SmallLabel></>}
          <h2 id="signature-venue-title">Chúng mình đợi bạn tại đây</h2>
          <h3>{demo.venue}</h3>
          <p>{customization?.receptionAddress || demo.address}{demo.city ? `, ${demo.city}` : ''}</p>
          <div className="signature-venue__actions">
            <a href={directionsLink} target="_blank" rel="noopener noreferrer">Chỉ đường <ArrowUpRight aria-hidden="true" /></a>
            <a href={mapLink} target="_blank" rel="noopener noreferrer">Mở Google Maps</a>
          </div>
        </div>
        <div className="signature-venue__map">
          {experience&&!staticExport&&visibleMap!==mapQuery?<div className="mp-v6-map-placeholder">
            <MapPin size={32} aria-hidden="true"/><strong>{demo.venue||'Địa điểm tiệc cưới'}</strong>
            <button type="button" className="experience-button" onClick={()=>setVisibleMap(mapQuery)}>Tải bản đồ trong thiệp</button>
          </div>:<iframe title={`Bản đồ đến ${mapAddress}`} src={`https://www.google.com/maps?q=${mapQuery}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
          <span><MapPin aria-hidden="true" /> {demo.city}</span>
        </div>
      </section>}

      {!illustratedJourney && guestDetailsSection}
      {isSectionVisible('rsvp') && <InvitationRsvp key={id+'-rsvp'} couple={couple} design={design} deadline={demo.date ? replyDeadline(demo.date) : ''}
        guestName={guestName} premium={premium} diamond={diamond} questions={rsvpQuestions} existingSubmitted={existingSubmitted} editable={editableRsvp} hasGuestbook={diamond && isSectionVisible('guestbook')} onSubmit={onRsvpSubmit} staticExport={staticExport} />}

      {doodleNotes && <section className="mp-doodle-thanks" aria-labelledby="mp-doodle-thanks-title">
        <div className="mp-doodle-thanks__note">
          <DoodlePaperBorder variant="note"/>
          <ConceptIllustration layout={design.layout} motif="toast" className="mp-doodle-thanks__art"/>
          <h2 id="mp-doodle-thanks-title">Cảm ơn bạn!</h2>
          <p>{closingNote}</p>
        </div>
      </section>}
      <footer className="signature-footer">
        {refined?<div className="mp-v5-footer-identity"><RefinedFooterArt design={design}/><span>{coupleNames[0]} <i>&amp;</i> {coupleNames[1]}</span></div>:<>{revised&&<ConceptChapterArt layout={design.layout} family={design.family} chapter="end"/>}<span>{coupleNames[0]} <i>&amp;</i> {coupleNames[1]}</span></>}
        <p>{customization?.signatureText || `Made with love · ${demo.dateLabel}`}</p>
        {experience&&openingEnabled?<div className="mp-v6-footer-actions"><a href="#trang-chu">Về đầu thiệp</a><button type="button" onClick={replayOpening}>Xem lại mở thiệp</button></div>:<a href="#trang-chu">Về đầu thiệp</a>}
      </footer>


    </main></InvitationChapterOrder.Provider></InvitationPresentation.Provider>
  </>);
}
