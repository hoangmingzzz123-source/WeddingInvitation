import { createHash } from 'node:crypto';
export const officialFixture={
  bride:'Minh Anh',groom:'Gia Huy',date:'2027-11-20',dateLabel:'20 · 11 · 2027',time:'17:30',
  venue:'Địa điểm kiểm thử',address:'Địa chỉ kiểm thử',city:'Hà Nội',story:'Câu chuyện kiểm thử.',
  hero:'/test/cover.webp',mainPhoto:'/test/main.webp',gallery:['/test/gallery-a.webp','/test/gallery-b.webp'],
  familyNote:'Hai gia đình',scheduleNote:'17:30 | Đón khách\n18:00 | Làm lễ',dressCode:'Kem và hồng',
};
export function withFrozenDate(render) {
  const ActualDate=globalThis.Date; const timestamp=ActualDate.parse('2026-12-01T00:00:00Z');
  globalThis.Date=class extends ActualDate {constructor(...args){super(...(args.length?args:[timestamp]));}static now(){return timestamp;}};
  try{return render();}finally{globalThis.Date=ActualDate;}
}
export function legacyRenderHash(html) {
  return createHash('sha256').update(html.replace(/ data-presentation-version="signature-v1"/g,'')).digest('hex');
}
