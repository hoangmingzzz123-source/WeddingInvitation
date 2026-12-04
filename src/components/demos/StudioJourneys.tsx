import { ArrowDownRight, ArrowUpRight, MapPin } from 'lucide-react';
import { optimizedImageSrcSet } from '../../data/optimizedImages';
import type { StudioJourneyId } from '../../data/presentationVersions';
import type { AlbumPhoto } from '../../utils/invitationMedia';
import type { InvitationFamilies, InvitationSideDetails } from '../../utils/invitationSide';
import { WeddingCalendarActions } from './WeddingGuestDetails';

interface JourneyEvent {
  title: string;
  date?: string;
  time?: string;
  address?: string;
}

interface GardenStop {
  time?: string;
  label: string;
}

interface Keepsake {
  date?: string;
  title?: string;
  text?: string;
}

const sampleKeepsakes: Keepsake[] = [
  { date: 'Mùa thu 2022', title: 'Lần đầu gặp nhau', text: 'Một chiều Hà Nội, chúng mình gặp nhau qua một người bạn. Câu chuyện bên tách cà phê kéo dài đến lúc quán lên đèn.' },
  { date: 'Mùa hè 2025', title: 'Một lời hẹn', text: 'Chúng mình chọn quay lại góc phố cũ. Lần này, một lời hẹn được viết vào mặt sau tấm ảnh.' },
  { date: 'Tháng 11 · 2027', title: 'Ngày có bạn', text: 'Những người từng nghe chúng mình kể về nhau giờ sẽ cùng có mặt trong tấm ảnh của ngày cưới.' },
];

export function keepsakeStory(story: string, useSample: boolean): { note: string; moments: Keepsake[] } {
  if (useSample) return { note: '', moments: sampleKeepsakes };
  const note: string[] = [];
  const moments: Keepsake[] = [];
  for (const line of story.trim().split(/\r?\n/)) {
    const [date, title, ...text] = line.split('|').map(part => part.trim());
    if (date && title && text.length && moments.length < 3) {
      moments.push({ date, title, text: text.join(' | ') });
    } else {
      note.push(line);
    }
  }
  return { note: note.join('\n').trim(), moments };
}

export function gardenStops(schedule: string | undefined): GardenStop[] {
  return (schedule?.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean) ?? []).slice(0, 12).map(line => {
    const parts = /^([01]\d|2[0-3]):([0-5]\d)\s*[|–-]\s*(.+)$/.exec(line);
    return parts ? { time: `${parts[1]}:${parts[2]}`, label: parts[3] } : { label: line };
  });
}

function dateDots(date?: string) {
  const iso = date?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return iso ? [iso[3], iso[2], iso[1]].join(' · ') : date;
}

function mapLink(location: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location)}`;
}

function familyEvents(family: InvitationSideDetails): JourneyEvent[] {
  return [
    { title: family.ceremonyTitle, date: dateDots(family.ceremonyDate), time: family.ceremonyTime, address: family.ceremonyAddress || family.venue },
    { title: family.receptionTitle, date: dateDots(family.receptionDate), time: family.receptionTime, address: family.receptionAddress || family.venue },
  ].filter(event => event.date || event.time || event.address);
}

export function sampleInvitationFamilies(date: string): InvitationFamilies {
  return {
    bride: {
      venue: 'Tư gia nhà gái', ceremonyTitle: 'Lễ Vu Quy', receptionTitle: 'Tiệc mừng nhà gái', heroKicker: '',
      ceremonyTime: '09:00', receptionTime: '11:00', weddingDate: date, ceremonyDate: date, receptionDate: date,
      ceremonyAddress: 'Tư gia nhà gái · Hà Nội', receptionAddress: 'Sảnh Hoa Sen · Hà Nội',
    },
    groom: {
      venue: 'Tư gia nhà trai', ceremonyTitle: 'Lễ Thành Hôn', receptionTitle: 'Tiệc mừng nhà trai', heroKicker: '',
      ceremonyTime: '14:30', receptionTime: '17:30', weddingDate: date, ceremonyDate: date, receptionDate: date,
      ceremonyAddress: 'Tư gia nhà trai · Hà Nội', receptionAddress: 'Sảnh Hỷ · Hà Nội',
    },
  };
}

interface JourneyProps {
  variant: StudioJourneyId;
  couple: string;
  date: string;
  dateLabel: string;
  greeting: string;
  hero: AlbumPhoto;
  story: string;
  showStory: boolean;
  showEvents: boolean;
  showVenue: boolean;
  showRsvp: boolean;
  albumTitle?: string;
  venueLabel?: string;
  venue: string;
  address: string;
  directions: string;
  dressCode?: string;
  guestGuide?: string;
  familyNote?: string;
  preferredSide: 'bride' | 'groom' | null;
  families: InvitationFamilies;
  events: JourneyEvent[];
  stops: GardenStop[];
  photos: AlbumPhoto[];
  moments: Keepsake[];
  disclaimer?: string;
  useSampleImages: boolean;
}

function JourneyActions({ showEvents, showRsvp }: { showEvents?: boolean; showRsvp: boolean }) {
  if (!showEvents && !showRsvp) return null;
  return <div className="collection-cover__actions studio-journey__actions">
    {showEvents && <a href="#su-kien">Xem ngày cưới <ArrowDownRight size={16} aria-hidden="true"/></a>}
    {showRsvp && <a href="#xac-nhan">Hồi âm tham dự <ArrowDownRight size={16} aria-hidden="true"/></a>}
  </div>;
}

function JourneyPhoto({ photo, couple, first = false, optimize }: { photo: AlbumPhoto; couple: string; first?: boolean; optimize: boolean }) {
  const srcSet = optimize ? optimizedImageSrcSet(photo.src) : undefined;
  return <img src={photo.src} srcSet={srcSet} sizes={srcSet ? '(max-width: 720px) 76vw, 440px' : undefined} alt={`Ảnh cưới của ${couple}`} style={photo.position ? { objectPosition: photo.position } : undefined}
    loading={first ? 'eager' : 'lazy'} decoding="async"/>;
}

function GardenJourney(props: JourneyProps) {
  return <>
    <div className="studio-garden__header">
      <p className="studio-journey__eyebrow">Thiệp mời tiệc vườn</p>
      <h1 tabIndex={-1}>{props.couple}</h1>
      {props.dateLabel && <p className="studio-journey__date">{props.dateLabel}</p>}
      <p>{props.greeting}</p>
    </div>
    <div className="studio-garden__body" data-has-portrait={Boolean(props.hero.src)}>
      {props.hero.src && <figure className="studio-garden__portrait"><JourneyPhoto photo={props.hero} couple={props.couple} first optimize={props.useSampleImages}/></figure>}
      <div className="studio-garden__plan">
        {props.showEvents && <div id="su-kien" role="region" aria-labelledby="studio-garden-schedule">
          <h2 id="studio-garden-schedule">Lịch trình tiệc cưới</h2>
          {props.stops.length > 0 ? <ol className="studio-garden__timeline">
            {props.stops.map((stop, index) => <li key={index}>
              {stop.time && <time dateTime={stop.time}>{stop.time}</time>}
              <span>{stop.label}</span>
            </li>)}
          </ol> : <p>Giờ tiệc sẽ được cập nhật.</p>}
          {props.date && <WeddingCalendarActions date={props.date} couple={props.couple} location={props.showVenue ? props.address || props.venue : ''}/>}
        </div>}
        {props.showVenue && <div className="studio-garden__location" id="dia-diem">
          <p className="studio-journey__eyebrow">{props.venueLabel || 'Địa điểm'}</p>
          {props.venue && <h3>{props.venue}</h3>}
          {props.address && props.address !== props.venue && <p>{props.address}</p>}
          {props.guestGuide && <p>{props.guestGuide}</p>}
          <a href={props.directions} target="_blank" rel="noreferrer"><MapPin size={16} aria-hidden="true"/> Chỉ đường <ArrowUpRight size={14} aria-hidden="true"/></a>
        </div>}
        {props.dressCode && <div className="studio-garden__attire">
          <p className="studio-journey__eyebrow">Trang phục gợi ý</p>
          <p>{props.dressCode}</p>
        </div>}
        <JourneyActions showRsvp={props.showRsvp}/>
      </div>
    </div>
  </>;
}

function FamilyJourney(props: JourneyProps) {
  const sideOrder = props.preferredSide === 'groom' ? ['groom', 'bride'] as const : ['bride', 'groom'] as const;
  const cards = sideOrder.flatMap(side => {
    const family = props.families[side];
    return family ? [{ side, title: side === 'bride' ? 'Nhà gái' : 'Nhà trai', events: familyEvents(family) }] : [];
  });
  const invitations = cards.length ? cards : [{ side: 'shared', title: 'Tiệc mừng hai nhà', events: props.events }];
  return <>
    <header className="studio-family__header">
      <span className="studio-family__seal" aria-hidden="true">囍</span>
      <p className="studio-journey__eyebrow">Hỷ sự hai nhà</p>
      <h1 tabIndex={-1}>{props.couple}</h1>
      {props.dateLabel && !props.showEvents && <p className="studio-journey__date">{props.dateLabel}</p>}
      <p>{props.greeting}</p>
      {props.familyNote && <p className="studio-family__note">{props.familyNote}</p>}
    </header>
    {props.showEvents && <div id="su-kien">
      <div className="studio-family__cards" id={props.showVenue ? 'dia-diem' : undefined} data-paired={invitations.length > 1}>
        {invitations.map(({ side, title, events }) => <article className="studio-family__card" key={side} data-invite-side={side}>
        <h2>{title}</h2>
        {events.filter(event => event.time || event.date || (props.showVenue && event.address)).map((event, index) =>
          <div className="studio-family__event" key={index}>
            <h3>{event.title}</h3>
            {(event.time || event.date) && <p className="studio-family__time">{[event.time, event.date].filter(Boolean).join(' · ')}</p>}
            {props.showVenue && event.address && <>
              <p>{event.address}</p>
              <a href={mapLink(event.address)} target="_blank" rel="noreferrer">Chỉ đường <ArrowUpRight size={14} aria-hidden="true"/></a>
            </>}
          </div>
        )}
        </article>)}
      </div>
      {props.showVenue && props.guestGuide && <p className="studio-family__location">{props.guestGuide}</p>}
    </div>}
    <JourneyActions showRsvp={props.showRsvp}/>
  </>;
}

function KeepsakeJourney(props: JourneyProps) {
  const count = Math.max(props.photos.length, props.moments.length);
  return <>
    <header className="studio-keepsake__header">
      <p className="studio-journey__eyebrow">Thư gửi ngày xưa</p>
      <h1 tabIndex={-1}>{props.couple}</h1>
      {props.dateLabel && <p className="studio-journey__date">{props.dateLabel}</p>}
      <p>{props.greeting}</p>
      <JourneyActions showEvents={props.showEvents} showRsvp={props.showRsvp}/>
    </header>
    {(props.showStory || count > 0) && <div className="studio-keepsake__spread" id={props.showStory ? 'cau-chuyen' : undefined}>
      <div id={props.photos.length ? 'album' : undefined}>
        <h2>{props.albumTitle || (props.showStory ? 'Những ngày đáng nhớ' : 'Album ảnh cưới')}</h2>
        {props.story && <p className="studio-keepsake__letter">{props.story}</p>}
        {count > 0 && <ol className="studio-keepsake__moments">
          {Array.from({ length: count }, (_, index) => {
            const photo = props.photos[index];
            const moment = props.moments[index];
            return <li key={index} data-has-photo={Boolean(photo)}>
              {photo && <figure><JourneyPhoto photo={photo} couple={props.couple} first={index === 0} optimize={props.useSampleImages}/></figure>}
              {moment && <div className="studio-keepsake__caption">
                {moment.date && <p className="studio-journey__eyebrow">{moment.date}</p>}
                {moment.title && <h3>{moment.title}</h3>}
                {moment.text && <p>{moment.text}</p>}
              </div>}
            </li>;
          })}
        </ol>}
      </div>
    </div>}
  </>;
}

export function StudioJourney(props: JourneyProps) {
  return <section id="trang-chu" className="collection-cover studio-journey" data-edition-journey={props.variant}>
    <div className="studio-journey__paper">
      {props.variant === 'vuon-olive' && <GardenJourney {...props}/>}
      {props.variant === 'lua-son' && <FamilyJourney {...props}/>}
      {props.variant === 'thu-gui-ngay-xua' && <KeepsakeJourney {...props}/>}
      {props.disclaimer && <p className="studio-journey__disclaimer">{props.disclaimer}</p>}
    </div>
  </section>;
}
