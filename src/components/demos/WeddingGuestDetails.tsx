import { CalendarDays, Camera, Clock3, Heart, MapPin, Phone, Shirt, Users, Wine, Sparkles } from 'lucide-react';
import type { TemplateDesign } from '../../data/templateDesigns';
import { useInvitationPresentation } from './InvitationPresentation';
import { hasIllustratedPresentation } from '../../data/presentationVersions';
import { ConceptIllustration, hasDrawnCouple, type ArtMotif } from './InvitationIllustrations';
import { SectionIntro } from './InvitationSections';

export interface GuestDetails {
  familyNote?: string;
  scheduleNote?: string;
  dressCode?: string;
  guestGuide?: string;
  contactPhone?: string;
  thankYouNote?: string;
}
export function hasWeddingGuestDetails(details:GuestDetails):boolean {
  const phone=details.contactPhone?.trim();
  return Boolean([details.familyNote,details.scheduleNote,details.dressCode,details.guestGuide,details.thankYouNote].some(value=>value?.trim())
    ||(phone&&/^\+?[0-9 ()-]{7,24}$/.test(phone)&&phone.replace(/[^+0-9]/g,'')));
}
const escapeIcs = (value: string) => value.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll('\r','').replaceAll(';','\\;').replaceAll(',','\\,');
export function saveWeddingDate(date: string, couple: string, location: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = new Date(date+'T00:00:00Z');
  if(!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10)!==date)return null;
  const end = new Date(day.getTime()+86400000).toISOString().slice(0,10).replaceAll('-','');
  const start=date.replaceAll('-','');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const todayVN=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  const days=Math.round((day.getTime()-new Date(todayVN+'T00:00:00Z').getTime())/86400000);
  const uid = [...couple].reduce((h,c)=>Math.imul(h,31)+c.codePointAt(0)!,0)>>>0;
  const calendar=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding Invitation MP//Save the Date//VI','BEGIN:VEVENT',
    `UID:${start}-${uid}@wedding-mp`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${start}`,`DTEND;VALUE=DATE:${end}`,
    'SUMMARY:'+escapeIcs('Đám cưới '+couple),'LOCATION:'+escapeIcs(location),'DESCRIPTION:Kiểm tra giờ và địa điểm trong thiệp chính thức.','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n';
  const google=new URL('https://calendar.google.com/calendar/render');
  google.search=new URLSearchParams({action:'TEMPLATE',text:'Đám cưới '+couple,dates:start+'/'+end,location,details:'Kiểm tra giờ và địa điểm trong thiệp chính thức.'}).toString();
  return {days, google:google.href, ics:'data:text/calendar;charset=utf-8,'+encodeURIComponent(calendar)};
}

export function WeddingCalendarActions({date,couple,location}:{date:string;couple:string;location:string}) {
  const info=saveWeddingDate(date,couple,location);
  if(!info)return null;
  return <div className="mp-save-wedding-date">
    {info.days>=0&&<p className="mp-wedding-countdown"><Heart size={15}/>{info.days===0?'Hôm nay là ngày vui':<>Chỉ còn <strong>{info.days}</strong> ngày tới ngày cưới</>}</p>}
    <div><a href={info.google} target="_blank" rel="noopener noreferrer"><CalendarDays size={15}/> Google Calendar</a><a href={info.ics} download="ngay-cuoi.ics"><CalendarDays size={15}/> Lưu lịch (.ics)</a></div>
    <small>Lưu ngày cưới; xem giờ chính xác trên thiệp.</small>
  </div>;
}

export function WeddingGuestDetails({details,design}:{details:GuestDetails;design:TemplateDesign}) {
  const illustrated=hasIllustratedPresentation(useInvitationPresentation())&&hasDrawnCouple(design.layout);
  const timelineArt:ArtMotif[]=['ceremony','rings','reception','toast'];
  const cards=[{icon:Users,title:'Hai bên gia đình',text:details.familyNote},{icon:Shirt,title:'Dress code',text:details.dressCode},{icon:MapPin,title:'Hướng dẫn cho khách',text:details.guestGuide}].filter(c=>c.text?.trim());
  const schedule=details.scheduleNote?.trim().split(/\r?\n/).map(line=>line.trim()).filter(Boolean).slice(0,12)??[];
  const phone=details.contactPhone?.trim();
  const tel=phone&&/^\+?[0-9 ()-]{7,24}$/.test(phone)?phone.replace(/[^+0-9]/g,''):'';
  if(!cards.length&&!schedule.length&&!tel&&!details.thankYouNote?.trim())return null;
  return <section className="experience-section mp-wedding-details" id="huong-dan-khach-moi" aria-labelledby="mp-wedding-details-title">
    <SectionIntro id="mp-wedding-details-title" kicker="FOR OUR GUESTS" title="Để ngày vui thật trọn vẹn" design={design}/>
    {schedule.length>0&&<div className="mp-wedding-timeline"><h3>Lịch trình ngày vui</h3><ol>{schedule.map((line,i)=>{const parts=/^([0-2]\d:[0-5]\d)\s*[|–-]\s*(.+)$/.exec(line);const IllustratedIcon = [Camera,Heart,Wine,Sparkles][i%4];const TimelineIcon = ['doodle-card','garden-ballroom'].includes(design.layout)?IllustratedIcon:Clock3;return <li key={i}>{illustrated?<ConceptIllustration layout={design.layout} motif={timelineArt[i%4]} className="mp-v2-timeline-art"/>:<TimelineIcon size={20} aria-hidden="true"/>}<div>{parts?<><strong>{parts[1]}</strong><span>{parts[2]}</span></>:<span>{line}</span>}</div></li>})}</ol></div>}
    {(cards.length>0||tel)&&<div className="mp-wedding-details-grid">{cards.map(c=><article key={c.title}>{illustrated&&c.title==='Dress code'?<ConceptIllustration layout={design.layout} motif="outfits" className="mp-v2-dresscode-art"/>:<c.icon size={24}/>}<h3>{c.title}</h3><p>{c.text}</p></article>)}{tel&&<article><Phone size={24}/><h3>Liên hệ trong ngày cưới</h3><a href={'tel:'+tel}>{phone}</a></article>}</div>}
    {details.thankYouNote?.trim()&&<blockquote><Heart size={23}/><p>{details.thankYouNote}</p></blockquote>}
  </section>;
}
