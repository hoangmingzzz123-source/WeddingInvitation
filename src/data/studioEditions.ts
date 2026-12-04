export const studioEditions = {
  'vuon-olive': {
    name: 'Vườn Ô Liu', style: 'Botanical · Olive & Ivory', action: 'Mở cổng vườn',
    note: 'Một ngày xanh cho lời hẹn trăm năm.',
    description: 'Khung vòm xanh ô liu mở ra khu vườn cưới. Giấy ngà, chân dung vòm và album tối giản dành cho tiệc ngoài trời.',
    tier: '159k', features: ['Cổng vườn mở', 'Chân dung vòm', 'Album', 'RSVP'],
  },
  'lua-son': {
    name: 'Lụa Son', style: 'Vietnamese Heritage · Lacquer Red', action: 'Mở cánh son',
    note: 'Hai nhà sum họp, một lời hẹn dài lâu.',
    description: 'Hai cánh cửa màu sơn son mở giữa khung bình phong, dẫn vào thiệp ảnh áo dài với chữ Hỷ và viền ánh đồng.',
    tier: '199k', features: ['Mở bình phong', 'Ảnh áo dài', 'Lịch lễ', 'Lời chúc'],
  },
  'thu-gui-ngay-xua': {
    name: 'Thư Gửi Ngày Xưa', style: 'Analog Keepsake · Warm Sepia', action: 'Rút tấm ảnh',
    note: 'Giữ lại một ngày trong những tấm ảnh nhỏ.',
    description: 'Rút ảnh từ túi giấy nâu để xem tấm thiệp kiểu album phim. Nét chữ nghiêng, ảnh viền trắng và sắc vàng nắng.',
    tier: '159k', features: ['Rút ảnh từ túi giấy', 'Ảnh phim', 'Album Polaroid', 'RSVP'],
  },
  'anh-trang-lam': {
    name: 'Ánh Trăng Lam', style: 'Blue Hour · Wedding Cinema', action: 'Mở khung phim',
    note: 'Một buổi tối dành cho những người thương.',
    description: 'Dải sáng quét qua chân dung xanh đêm, mở màn cho thiệp sắc lam bạc với album chân dung và lịch trình tiệc.',
    tier: '199k', features: ['Dải sáng điện ảnh', 'Chân dung xanh đêm', 'Album', 'Lời chúc'],
  },
} as const;

export type StudioEditionId = keyof typeof studioEditions;

export function getStudioEdition(id: string) {
  return Object.hasOwn(studioEditions, id) ? studioEditions[id as StudioEditionId] : undefined;
}
