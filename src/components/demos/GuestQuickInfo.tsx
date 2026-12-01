import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, CalendarDays, Clock3, List, MapPin, X } from 'lucide-react';
import { saveWeddingDate } from './WeddingGuestDetails';

export function GuestQuickInfo({couple,date,dateLabel,time,venue,address,directionsHref,showRsvp}:{
  couple:string;date:string;dateLabel:string;time:string;venue:string;address:string;
  directionsHref?:string;showRsvp:boolean;
}) {
  const jumping=useRef(false);
  const calendar=saveWeddingDate(date,couple,venue);
  return <Dialog.Root onOpenChange={value=>{if(value)jumping.current=false}}>
    <Dialog.Trigger asChild><button type="button" className="mp-v6-quick-trigger" aria-label="Thông tin nhanh"><List size={18} aria-hidden="true"/><span>Thông tin nhanh</span></button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="mp-v6-quick-overlay"/>
      <Dialog.Content className="mp-v6-quick-dialog" onCloseAutoFocus={event=>{if(jumping.current)event.preventDefault()}}>
        <header><div><p>THÔNG TIN NGÀY CƯỚI</p><Dialog.Title>{couple}</Dialog.Title></div>
          <Dialog.Close asChild><button type="button" aria-label="Đóng thông tin nhanh"><X size={20}/></button></Dialog.Close></header>
        <Dialog.Description>Những thông tin cần thiết để đến chung vui.</Dialog.Description>
        <dl>
          <div><dt><CalendarDays aria-hidden="true"/>Ngày cưới</dt><dd><time dateTime={date}>{dateLabel}</time></dd></div>
          {time&&<div><dt><Clock3 aria-hidden="true"/>Giờ đón khách</dt><dd>{time}</dd></div>}
          {directionsHref&&<div><dt><MapPin aria-hidden="true"/>Địa điểm</dt><dd>{venue||address}{venue&&address&&address!==venue&&<small>{address}</small>}</dd></div>}
        </dl>
        <div className="mp-v6-quick-actions">
          {calendar&&<a href={calendar.ics} download="ngay-cuoi.ics">Lưu vào lịch</a>}
          {directionsHref&&<a href={directionsHref} target="_blank" rel="noopener noreferrer">Chỉ đường <ArrowUpRight size={16} aria-hidden="true"/></a>}
          {showRsvp&&<Dialog.Close asChild><a className="is-primary" href="#xac-nhan" onClick={()=>{jumping.current=true}}>Xác nhận tham dự</a></Dialog.Close>}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
