import { isValidWeddingQrAccount, weddingQrAccountHasDetails } from '../data/vietQr';
import { isSupportedWeddingMusicUrl } from '../data/weddingMusic';
import { resolveInvitationSide } from './invitationSide';
import type { InvitationPayload } from '../types/admin';

export type HandoverSeverity='ok'|'required'|'review';
export interface HandoverCheck {id:string;label:string;severity:HandoverSeverity;detail?:string}
const isoDate=(value:string|undefined)=>{
  if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const time=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value;
};
const timeOk=(value:string|undefined)=>/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value??'');
const https=(value:string)=>{try{const url=new URL(value.trim());return url.protocol==='https:'&&!url.username&&!url.password}catch{return false;}};
export function getHandoverChecks(payload:InvitationPayload,options:{confirmed?:boolean;published?:boolean;pinned?:boolean}={}):HandoverCheck[]{
  const items:HandoverCheck[]=[];
  const studio=payload.studio,hidden=new Set(studio?.hiddenSections??[]);
  const add=(id:string,label:string,ok:boolean,severity:'required'|'review',detail?:string)=>{
    items.push({id,label,severity:ok?'ok':severity,detail:ok?undefined:detail});
  };
  const names=[payload.brideName,payload.groomName].map(name=>name?.trim()??'');
  add('names','Tên đầy đủ của hai bạn',names.every(Boolean),'required','Điền cả tên cô dâu và chú rể.');
  add('name-length','Tên vừa khung thiệp',names.every(name=>Array.from(name).length<=36),'review','Tên dài trên 36 ký tự: kiểm tra ở khung 360 px.');
  const sides=(['groom','bride'] as const).filter(side=>Boolean(studio?.[side==='groom'?'groomVenue':'brideVenue']?.trim()||
    studio?.[side==='groom'?'groomWeddingDate':'brideWeddingDate']||studio?.[side==='groom'?'groomAddress':'brideAddress']?.trim()));
  const checkSide=(side:'groom'|'bride'|'common')=>{
    const info=side==='common'?null:resolveInvitationSide(studio,side);
    const label=side==='common'?'dùng chung':side==='groom'?'nhà trai':'nhà gái';
    const date=info?.weddingDate||payload.weddingDate;
    add(side+'-date','Ngày cưới '+label,isoDate(date),'required','Chọn ngày hợp lệ trước khi bàn giao.');
    if(!hidden.has('events')) add(side+'-time','Giờ đón khách '+label,timeOk(info?.receptionTime||studio?.receptionTime||payload.weddingTime),'review','Thêm giờ cụ thể để khách không cần hỏi lại.');
    if(!hidden.has('venue')) add(side+'-venue','Địa điểm và địa chỉ '+label,Boolean((info?.venue||payload.venue)?.trim()&&(info?.receptionAddress||payload.address)?.trim()),'required','Kiểm tra tên nơi tổ chức, số nhà/đường và tỉnh thành.');
  };
  checkSide('common');
  sides.forEach(checkSide);
  if(!hidden.has('album')) add('gallery','Kiểm tra ảnh bìa và album',Boolean(payload.photos?.length||payload.coverUrl?.trim()),'review','Chưa có ảnh đã chọn; xác nhận khách muốn dùng thiệp không ảnh.');
  add('long-note','Độ dài lời mời / địa chỉ',Array.from(payload.message??'').length<=650&&Array.from(payload.address??'').length<=170,'review','Nội dung dài: xem lại ngắt dòng và bố cục trên điện thoại nhỏ.');
  if(studio?.packageTier==='199k'&&!hidden.has('qr')){
    const accounts=studio.qrSeparateSides?[studio.qrAccounts?.groom,studio.qrAccounts?.bride]:[studio.qrAccounts?.shared];
    const valid=accounts.every(account=>!!account&&weddingQrAccountHasDetails(account)&&isValidWeddingQrAccount(account));
    add('qr','QR mừng cưới',valid,'review','Chưa đủ thông tin để tạo QR thật; nhập tài khoản hoặc ẩn section trước khi gửi.');
  }
  if(studio?.packageTier==='199k'&&!hidden.has('video')&&studio.videoLink) add('video','Link video HTTPS',https(studio.videoLink),'review','Link video không hợp lệ; kiểm tra lại nguồn.');
  if(studio?.musicTrack==='custom') add('audio','Nhạc nền tùy chỉnh',isSupportedWeddingMusicUrl(studio.customMusicUrl??''),'review','Dùng link MP3 HTTPS hoặc chọn nhạc có sẵn.');
  if(options.confirmed!==undefined) add('confirmed','Khách đã xác nhận đơn',options.confirmed,'required');
  if(options.published!==undefined) add('published','Đã có link thiệp chính thức',options.published,'review','Chỉ tạo link sau khi khách duyệt thông tin.');
  if(options.published&&options.pinned!==undefined) add('pinned','Link chính thức đã khóa phiên bản',options.pinned,'required','Kiểm tra migration khóa phiên bản trước khi thay mẫu.');
  return items;
}
