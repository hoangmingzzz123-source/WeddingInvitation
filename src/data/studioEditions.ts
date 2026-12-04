export const studioEditions = {
  'vuon-olive': {
    name: 'Vườn Ô Liu', style: 'Botanical · Olive & Ivory', action: 'Mở cổng vườn',
    note: 'Một ngày xanh cho lời hẹn trăm năm.',
    description: 'Mở cổng vườn để xem lịch tiệc, chỉ đường và gợi ý trang phục. Album nằm sau phần thông tin dành cho khách mời.',
    tier: '159k', features: ['Cổng vườn mở', 'Lịch trình tiệc', 'Chỉ đường', 'Dress code'],
  },
  'lua-son': {
    name: 'Lụa Son', style: 'Vietnamese Heritage · Lacquer Red', action: 'Mở cánh son',
    note: 'Hai nhà sum họp, một lời hẹn dài lâu.',
    description: 'Mở bình phong để đến lời mời hai nhà. Lễ Vu Quy và lễ Thành Hôn có lịch và địa chỉ riêng để khách dễ theo dõi.',
    tier: '199k', features: ['Mở bình phong', 'Lời mời hai nhà', 'Lịch lễ riêng', 'Lời chúc'],
  },
  'thu-gui-ngay-xua': {
    name: 'Thư Gửi Ngày Xưa', style: 'Analog Keepsake · Warm Sepia', action: 'Rút tấm ảnh',
    note: 'Giữ lại một ngày trong những tấm ảnh nhỏ.',
    description: 'Rút ảnh từ túi giấy để đọc câu chuyện qua ba mốc kỷ niệm. Mỗi mốc ghép ảnh phim với vài dòng kể và ngày đáng nhớ.',
    tier: '159k', features: ['Rút ảnh từ túi giấy', 'Ba mốc kỷ niệm', 'Album kể chuyện', 'RSVP'],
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
