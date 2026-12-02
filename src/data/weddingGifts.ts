export const giftGuidePath = '/huong-dan/qua-cuoi';

export const weddingGiftGroups = [
  { code: 'LIVE_BOARD', name: 'Live Board', description: 'Những lời yêu thương hiện diện trong ngày trọng đại.', features: ['live_board'] },
  { code: 'WEDDING_MEMORIES', name: 'Wedding Memories', description: 'Ngắm ngày cưới qua góc nhìn của khách mời.', features: ['memory_wall', 'photo_booth'] },
  { code: 'WEDDING_GUESTBOOK', name: 'Wedding Guestbook', description: 'Giữ lại những lời chúc của ngày vui.', features: ['guestbook', 'wish_book'] },
] as const;

export const defaultGiftLetter = 'Chúc hai bạn luôn tìm thấy niềm vui trong những điều giản dị khi ở bên nhau. Cảm ơn hai bạn đã để chúng mình góp một phần nhỏ vào ngày trọng đại.';

export interface GiftInvitation {
  slug: string;
  couple: string;
  date: string;
  cover: string | null;
}

export interface LiveGiftSettings {
  enabled: boolean;
  expiresAt: string | null;
  maxVisible: number;
  intervalSeconds: number;
  letter: string;
  linkActive: boolean;
  autoApprove: boolean;
  autoApproveAvailable: boolean;
}

export interface GiftWish {
  id: string;
  name: string;
  message: string;
  submittedAt: string;
}

export interface ReviewableGiftWish extends GiftWish {
  consent: boolean | null;
  state: 'pending' | 'approved' | 'hidden';
}

export interface LiveGiftSnapshot {
  invitation?: GiftInvitation;
  maxVisible?: number;
  intervalSeconds?: number;
  revision: string;
  wishes?: GiftWish[];
  next?: string | null;
  unchanged?: boolean;
  reset?: boolean;
}
