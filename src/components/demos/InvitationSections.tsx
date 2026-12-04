import {optimizedImageSrcSet} from '../../data/optimizedImages.js';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDown, ArrowRight, Check, ChevronLeft, ChevronRight, Clipboard, Film, Gift, Heart, Image, Mail, MessageCircleHeart, Minus, Pause, Play, Plus, Send, UserRound, Users, X, ZoomIn } from 'lucide-react';
import { buildVietQrUrl, isValidWeddingQrAccount, type WeddingQrAccount } from '../../data/vietQr';
import { currentInvitationSide } from '../../utils/invitationSide';
import { uniqueAlbumPhotos, distinctWishes, type AlbumPhoto } from '../../utils/invitationMedia';
import { useInvitationPresentation } from './InvitationPresentation';
import { hasIllustratedPresentation, hasRefinedPresentation, hasExperiencePresentation } from '../../data/presentationVersions';
import { ConceptChapterArt } from './InvitationIllustrations';
import { RefinedChapterKicker } from './RefinedChapters';
import type { TemplateDesign } from '../../data/templateDesigns';
import type { SignatureRsvpPayload, SignatureRsvpQuestion, SignatureWishEntry, SignatureWishPayload } from './SignatureDemos';

export function SectionIntro({ id, kicker, title, subtitle, design }: {
  id: string; kicker: string; title: string; subtitle?: string; design: TemplateDesign;
}) {
  const release=useInvitationPresentation();
  const revised=hasIllustratedPresentation(release);
  if(hasRefinedPresentation(release)) return <header className="experience-heading mp-v5-section-heading" data-heading-chapter={id}>
    <RefinedChapterKicker chapter={id} label={kicker} design={design} section/>
    <h2 id={id}>{id==='signature-rsvp-title'?'Bạn có thể đến chung vui không?':title}</h2>
    {subtitle && <p className="experience-heading__subtitle">{subtitle}</p>}
  </header>;
  return <header className="experience-heading">
    {revised&&<ConceptChapterArt layout={design.layout} family={design.family} chapter={id}/>}
    <span className="experience-heading__motif" aria-hidden="true">{design.motif}</span>
    <p className="experience-kicker">{kicker}</p>
    <h2 id={id}>{title}</h2>
    {subtitle && <p className="experience-heading__subtitle">{subtitle}</p>}
    <span className="experience-heading__rule" aria-hidden="true"><i/><i/><i/></span>
  </header>;
}

export type { AlbumPhoto } from '../../utils/invitationMedia';
export function InvitationAlbum({ photos: sourcePhotos, couple, title, design, staticExport, slideshow = false, responsiveSamples=false, sectionId = 'album' }: {
  photos: AlbumPhoto[]; couple: string; title?: string; design: TemplateDesign; staticExport: boolean;
  slideshow?: boolean; responsiveSamples?:boolean; sectionId?: string;
}) {
  const photos = uniqueAlbumPhotos(sourcePhotos);
  const [selected, setSelected] = useState<number | null>(null);
  const [expanded,setExpanded] = useState(false);
  const [running,setRunning] = useState(false);
  const reduced = useReducedMotion();
  const opener = useRef<HTMLElement | null>(null);
  const touch = useRef<number | null>(null);
  const shown = expanded || staticExport ? photos : photos.slice(0, 6);
  const canSlideshow = slideshow && photos.length > 1;
  const step = (direction: number) => setSelected(index => index === null || !photos.length ? null : (index + direction + photos.length) % photos.length);
  const close = () => { setSelected(null); setRunning(false); };
  const openPhoto = (index:number, element:HTMLElement, autoplay=false) => {
    opener.current=element; setSelected(index); setRunning(autoplay&&!reduced);
  };
  useEffect(() => {
    if(selected!==null && selected>=photos.length) close();
  },[selected,photos.length]);
  useEffect(() => {
    if (selected === null || photos.length < 2) return;
    const listener = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1); }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [selected, photos.length]);
  useEffect(()=>{
    if (selected===null || !running || reduced || photos.length<2) return;
    const timer=window.setInterval(()=>step(1),3500);
    return()=>window.clearInterval(timer);
  },[selected===null,running,reduced,photos.length]);
  const current = selected===null ? undefined : photos[selected];
  if (!photos.length) return null;
  return <section className="signature-gallery experience-section experience-album" id={sectionId} aria-labelledby="signature-gallery-title">
    <SectionIntro id="signature-gallery-title" kicker="THE ALBUM / 03" title={title || 'Những khoảnh khắc thương'} subtitle="Chọn một khung hình để xem ảnh trọn vẹn." design={design} />
    <div className="experience-album__meta">
      <span><Image aria-hidden="true" /> {photos.length} {photos.length===1?'bức ảnh':'khoảnh khắc'}</span>
      <div className="experience-album__tools">
        {canSlideshow && <button type="button" className="experience-album__slideshow" data-export-slideshow={staticExport ? 'true' : undefined} onClick={event=>openPhoto(0,event.currentTarget,true)}><Play size={16} fill="currentColor"/> Trình chiếu ảnh</button>}
        <span className="experience-album__hint">Chọn ảnh để phóng to <ZoomIn aria-hidden="true" /></span>
      </div>
    </div>
    <div className="experience-album__grid" data-count={shown.length} data-album-style={design.gallery}>
      {shown.map((photo, index) => <button key={photo.src} type="button" data-photo-index={index} onClick={event => openPhoto(index,event.currentTarget)} aria-label={`Phóng to ảnh ${index + 1}`}>
        <div className="experience-album__image"><img src={photo.src} srcSet={responsiveSamples?optimizedImageSrcSet(photo.src):undefined} sizes={responsiveSamples&&optimizedImageSrcSet(photo.src)?'(max-width: 700px) 45vw, 400px':undefined} alt={`Khoảnh khắc ${index + 1} của ${couple}`} loading="lazy" decoding="async" fetchPriority="low" style={photo.position ? { objectPosition: photo.position } : undefined} /></div>
        <span className="experience-album__index">{String(index + 1).padStart(2, '0')} <ZoomIn aria-hidden="true" /></span>
      </button>)}
    </div>
    {photos.length > 6 && !staticExport && <button type="button" className="experience-button experience-button--outline experience-album__more" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? 'Thu gọn album' : `Xem tất cả ${photos.length} ảnh`} {expanded ? <Minus/> : <Plus/>}</button>}
    <Dialog.Root open={selected !== null} onOpenChange={open => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="experience-lightbox__overlay" />
        <Dialog.Content className="experience-lightbox" onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({preventScroll:true}); }}>
          <div className="experience-lightbox__top"><Dialog.Title>{couple} · {running?'Trình chiếu album':'Album ảnh'}</Dialog.Title><Dialog.Close asChild><button type="button" aria-label="Đóng ảnh"><X/></button></Dialog.Close></div>
          <Dialog.Description className="visually-hidden">Dùng phím mũi tên hoặc vuốt để chuyển ảnh. Ảnh được hiển thị nguyên tỷ lệ.</Dialog.Description>
          {current && <div className="experience-lightbox__stage" onTouchStart={e => {touch.current=e.touches[0].clientX}} onTouchEnd={e => {
            if(touch.current === null)return;const delta=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(delta)>50)step(delta<0?1:-1);
          }}>
            <AnimatePresence mode="wait" initial={false}><motion.img key={current.src} src={current.src} alt={`Ảnh ${(selected??0)+1}`} initial={reduced?false:{opacity:0,scale:.99}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:reduced?0:.22}} /></AnimatePresence>
            {photos.length>1&&<><button className="experience-lightbox__prev" type="button" aria-label="Ảnh trước" onClick={()=>step(-1)}><ChevronLeft/></button>
            <button className="experience-lightbox__next" type="button" aria-label="Ảnh tiếp theo" onClick={()=>step(1)}><ChevronRight/></button></>}
          </div>}
          <div className="experience-lightbox__footer"><p className="experience-lightbox__count" aria-live={running?'off':'polite'}>{selected === null ? '' : selected+1} / {photos.length}</p>
            {canSlideshow&&!reduced&&<button type="button" aria-label={running?'Tạm dừng trình chiếu':'Phát trình chiếu'} aria-pressed={running} onClick={()=>setRunning(v=>!v)}>{running?<Pause/>:<Play/>}</button>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </section>;
}

/** A separate film chapter is reserved for an actual video. Photo slideshows
 * now use the album viewer so the same set of photos is not shown twice. */
export function InvitationFilm({ cover, position, videoLink, youtubeId, couple, design, onVideoActive, staticExport }: {
  cover?: string; position?: string; videoLink: string; youtubeId?: string;
  couple: string; design: TemplateDesign; onVideoActive: (active: boolean)=>void; staticExport: boolean;
}) {
  const [active, setActive] = useState(false);
  useEffect(()=>{onVideoActive(active);return()=>onVideoActive(false);},[active,onVideoActive]);
  return <section className="experience-section experience-film" id="video" aria-labelledby="film-title">
    <SectionIntro id="film-title" kicker="MOTION PICTURE / 04" title="Thước phim ngày cưới" subtitle="Cùng xem lại bộ phim của hai chúng mình." design={design}/>
    <div className="signature-video-card experience-film__screen">
      {active ? youtubeId ? <iframe className="signature-video-card__player" src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0`} title="Video cưới" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/> : <video className="signature-video-card__player" src={videoLink} controls autoPlay playsInline aria-label="Video cưới"/> :
        <>{cover ? <img src={cover} alt="Ảnh bìa video cưới" loading="lazy" decoding="async" style={{objectPosition:position}}/> : <div className="experience-film__poster" aria-hidden="true"><Film size={44}/></div>}
        <div className="experience-film__shade"/>
        <button className="experience-film__play" type="button" onClick={()=>setActive(true)} data-export-video={staticExport ? videoLink : undefined} aria-label="Phát video cưới"><Play fill="currentColor"/></button>
        <div className="experience-film__caption"><span>THE WEDDING FILM</span><strong>{couple}</strong></div></>}
      {active && <button className="experience-film__close" type="button" onClick={()=>setActive(false)} aria-label="Đóng video"><X/></button>}
    </div>
    {staticExport && <p><a href={videoLink} target="_blank" rel="noopener noreferrer">Mở video cưới</a></p>}
  </section>;
}

function GiftCard({ account, title }: { account?: WeddingQrAccount; title: string }) {
  const configured=isValidWeddingQrAccount(account);
  const [failed,setFailed] = useState(false),[copied,setCopied]=useState(false);
  const [notice,setNotice]=useState('');
  const qr=configured?buildVietQrUrl(account):'';
  useEffect(()=>{setFailed(false);setCopied(false);setNotice('')},[qr]);
  async function copy(){
    if(!configured)return;
    try{await navigator.clipboard.writeText(account.accountNumber);setCopied(true);setNotice('Đã sao chép số tài khoản.');}catch{setNotice('Hãy chọn và sao chép số tài khoản hiển thị bên dưới.')}
  }
  return <article className="experience-gift-card">
    <div className="experience-gift-card__ornament" aria-hidden="true"><Gift/></div>
    <h3>{title}</h3>
    <div className="experience-qr" aria-label={configured&&!failed?'Mã QR chuyển khoản':'Mẫu minh họa không thanh toán'}>
      {configured&&!failed?<img src={qr} loading="lazy" alt="VietQR mừng cưới" onError={()=>setFailed(true)}/>:<div className="experience-qr__placeholder"><Gift/><strong>{configured?'QR chưa tải được':'QR minh họa'}</strong><span>Không dùng để thanh toán</span></div>}
    </div>
    {configured?<><dl><div><dt>Ngân hàng</dt><dd>{account.bankName}</dd></div><div><dt>Chủ tài khoản</dt><dd>{account.accountName}</dd></div><div><dt>Số tài khoản</dt><dd className="experience-account-number">{account.accountNumber}</dd></div></dl>
      <button type="button" className="experience-button experience-button--outline" data-copy-account={account.accountNumber} onClick={copy}>{copied?<Check/>:<Clipboard/>}{copied?'Đã sao chép':'Sao chép số tài khoản'}</button>
      {notice&&<p role="status">{notice}</p>}
      <p className="experience-qr-note">Kiểm tra tên người nhận trước khi chuyển khoản.</p>
    </>:<p className="experience-qr-note">Thông tin mừng cưới sẽ được cô dâu chú rể cung cấp khi xuất bản.</p>}
  </article>
}
export function InvitationGifts({ cards, design }: { cards: Array<{key:string;title:string;account?:WeddingQrAccount}>;design:TemplateDesign }) {
  return <section className="experience-section experience-gifts" id="mung-cuoi" aria-labelledby="gift-title">
    <SectionIntro id="gift-title" kicker="WITH LOVE / 05" title="Hộp quà yêu thương" subtitle="Sự hiện diện của bạn là món quà ý nghĩa nhất. Nếu muốn gửi lời mừng từ xa, chúng mình xin trân trọng đón nhận." design={design}/>
    <div className="experience-gifts__grid" data-count={cards.length}>{cards.map(({key,...card})=><GiftCard key={key} {...card}/>)}</div>
  </section>
}

const wishIdeas=['Trăm năm hạnh phúc!','Mãi bên nhau và luôn mỉm cười nhé!','Chúc hai bạn một đời yêu thương.'];
export function InvitationWishes({ couple, design, initialWishes, onSubmit, staticExport }: {
  couple:string;design:TemplateDesign;initialWishes:SignatureWishEntry[];onSubmit?: (p:SignatureWishPayload)=>void|Promise<void>;staticExport:boolean;
}) {
  const [name,setName]=useState(''),[message,setMessage]=useState('');
  const [localNotes,setLocalNotes]=useState<SignatureWishEntry[]>([]);
  const notes=distinctWishes([...localNotes,...initialWishes]);
  const [showIdeas,setShowIdeas]=useState(false);
  const [pending,setPending]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false),[showAll,setShowAll]=useState(false);
  const submitting=useRef(false);
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(submitting.current || !name.trim() || !message.trim())return;
    const wish={name:name.trim(),message:message.trim(),side:currentInvitationSide()};
    submitting.current=true;setPending(true);setError('');setSent(false);
    if(distinctWishes([...notes,wish]).length===notes.length){setSent(true);setName('');setMessage('');submitting.current=false;setPending(false);return;}
    try{await onSubmit?.(wish);setLocalNotes(old=>[{...wish,id:crypto.randomUUID(),submittedAt:new Date().toISOString()},...old]);setName('');setMessage('');setSent(true);}
    catch{setError('Chưa gửi được lời chúc. Vui lòng thử lại.');}finally{submitting.current=false;setPending(false);}
  };
  return <section className="experience-section experience-wishes" id="loi-chuc" aria-labelledby="wish-title">
    <SectionIntro id="wish-title" kicker="WORDS OF LOVE / 06" title="Sổ lưu bút ngày vui" subtitle={`Gửi những lời chúc thật riêng đến ${couple}.`} design={design}/>
    <div className="experience-wishes__layout">
      <div className="experience-wishes__composer">
        <div className="experience-panel-heading"><MessageCircleHeart/><div><h3>Viết lời chúc</h3><p>Một lời nhắn nhỏ, một kỷ niệm lớn.</p></div></div>
        <form onSubmit={submit}>
          <label>Họ và tên<input name="wishName" value={staticExport ? undefined : name} required maxLength={80} autoComplete="name" placeholder="Tên của bạn" onChange={e=>setName(e.target.value)}/></label>
          <div className="experience-wishes__ideas">{staticExport?<span>Gợi ý lời chúc</span>:<button type="button" className="experience-wishes__ideas-toggle" aria-expanded={showIdeas} onClick={()=>setShowIdeas(v=>!v)}>Gợi ý lời chúc <ChevronRight size={15}/></button>}{(showIdeas||staticExport)&&<div>{wishIdeas.map(idea=><button type="button" key={idea} data-wish-idea={idea} onClick={()=>setMessage(idea)} aria-pressed={message===idea}><Heart aria-hidden="true"/>{idea}</button>)}</div>}</div>
          <label>Lời nhắn<textarea name="wishMessage" value={staticExport ? undefined : message} onChange={e=>setMessage(e.target.value)} required rows={5} maxLength={500} placeholder="Gửi đôi bạn những điều tốt đẹp nhất…"/></label>
          <small className="experience-character-count">{message.length}/500</small>
          <button className="experience-button" type="submit" disabled={pending}><Send/>{pending?'Đang gửi…':'Gửi lời chúc'}</button>
          {error&&<p role="alert" className="experience-error">{error}</p>}
          {sent&&<p role="status" className="experience-success"><Check/> {onSubmit?'Đã gửi lời chúc':'Đã thêm lời chúc vào bản demo'}</p>}
        </form>
      </div>
      <div className="experience-wishes__ledger">
        <div className="experience-panel-heading"><Heart/><div><h3>Những lời nhắn đã gửi</h3><p aria-live="polite">{notes.length} lời nhắn</p></div></div>
        {notes.length===0&&<p className="experience-wishes__empty">Bạn sẽ là người gửi lời chúc đầu tiên.</p>}
        <ul aria-label="Danh sách lời chúc">{(showAll?notes:notes.slice(0,5)).map((wish,index)=><motion.li key={'id' in wish?wish.id:index} initial={staticExport?false:{opacity:0,y:8}} animate={{opacity:1,y:0}}>
          <span className="experience-wish-avatar" aria-hidden="true">{wish.name.charAt(0).toLocaleUpperCase('vi')}</span><div><strong>{wish.name}</strong><p>{wish.message}</p>{wish.side&&<small>{wish.side==='groom'?'Nhà trai':'Nhà gái'}</small>}{'submittedAt' in wish&&<time>{new Date(wish.submittedAt).toLocaleDateString('vi-VN')}</time>}</div>
        </motion.li>)}</ul>
        {notes.length>5&&<button type="button" className="experience-button experience-button--outline" onClick={()=>setShowAll(v=>!v)}>{showAll?'Thu gọn':'Xem tất cả lời chúc'} <ArrowDown/></button>}
      </div>
    </div>
  </section>
}

export function InvitationRsvp({ couple, design, deadline, guestName, premium, diamond, questions, existingSubmitted, editable = false, hasGuestbook = false, onSubmit, staticExport }: {
  couple:string;design:TemplateDesign;deadline:string;guestName?:string;premium:boolean;diamond:boolean;questions:SignatureRsvpQuestion[];
  existingSubmitted:boolean;editable?:boolean;hasGuestbook?:boolean;onSubmit?: (p:SignatureRsvpPayload)=>void|Promise<void>;staticExport:boolean;
}) {
  const [attending,setAttending]=useState<'yes'|'no'>('yes'),[count,setCount]=useState(1);
  const experience=hasExperiencePresentation(useInvitationPresentation());
  const [submitted,setSubmitted]=useState(existingSubmitted),[busy,setBusy]=useState(false),[error,setError]=useState('');
  useEffect(()=>setSubmitted(existingSubmitted),[existingSubmitted]);
  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();if(busy)return;
    const data=new FormData(event.currentTarget);
    const name=guestName||String(data.get('name')||'').trim();
    if(!name){setError('Vui lòng nhập tên của bạn.');return;}
    setBusy(true);setError('');
    try{await onSubmit?.({
      name,attending,guestCount:attending==='yes'?premium?count:1:0,
      answers:attending==='yes'&&premium?{
        ...(questions.includes('transport')?{transport:String(data.get('transport')||'')}:{}),
        ...(questions.includes('meal')?{meal:String(data.get('meal')||'')}:{}),
      }:{},email:String(data.get('email')||'').trim(),message:String(data.get('message')||'').trim(),side:currentInvitationSide()
    });setSubmitted(true)}
    catch{setError('Chưa gửi được hồi đáp. Vui lòng thử lại.')}finally{setBusy(false)}
  };
  return <section className="signature-rsvp experience-section experience-rsvp" id="xac-nhan" aria-labelledby="signature-rsvp-title">
    <div className="experience-rsvp__intro">
      <SectionIntro id="signature-rsvp-title" kicker="R.S.V.P. / 07" title="Hẹn gặp bạn trong ngày vui" subtitle={deadline ? `Vui lòng hồi đáp trước ngày ${deadline} để ${couple} chuẩn bị thật chu đáo.` : `Vui lòng hồi đáp để ${couple} chuẩn bị thật chu đáo.`} design={design}/>
    </div>
    {submitted?<div className="signature-rsvp__success experience-rsvp__success" role="status"><span className="experience-rsvp__check"><Check/></span><div className="experience-celebration" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i} as React.CSSProperties}/>)}</div><h3>Cảm ơn bạn!</h3><p>{onSubmit?'Đã nhận lời hồi đáp của bạn.':'Đã ghi nhận hồi đáp trong bản demo này.'} {attending==='yes'?'Rất mong được gặp bạn!':'Cảm ơn bạn đã gửi lời chúc tới hai chúng mình.'}</p>{editable && <button type="button" className="experience-button experience-button--outline" onClick={()=>setSubmitted(false)}>Cập nhật hồi đáp</button>}{experience&&hasGuestbook&&<a className="experience-button experience-button--outline" href="#loi-chuc">Gửi lời chúc</a>}</div>:
      <form className="experience-rsvp__form" onSubmit={submit}>
        <div className="experience-rsvp__fields">
          <label className="experience-rsvp__name">Họ và tên <span aria-hidden="true">*</span><div className="experience-input-icon"><UserRound/><input name="name" required maxLength={80} autoComplete="name" defaultValue={guestName} readOnly={Boolean(guestName)} placeholder="Nhập tên của bạn"/></div></label>
          <fieldset className="experience-rsvp__choice"><legend>Bạn sẽ đến chung vui chứ?</legend><div>
            {(['yes','no'] as const).map(value=><label key={value} className={attending===value?'is-selected':''}><input type="radio" name="attending" value={value} checked={attending===value} onChange={()=>setAttending(value)}/><span className="experience-rsvp__choice-icon">{value==='yes'?<Heart/>:<Mail/>}</span><span><strong>{value==='yes'?'Mình sẽ đến!':'Rất tiếc, mình bận'}</strong><small>{value==='yes'?'Cùng chung vui với hai bạn':'Gửi lời chúc từ xa'}</small></span><i aria-hidden="true">{attending===value&&<Check/>}</i></label>)}
          </div></fieldset>
          {premium&&<label>Email <small>(không bắt buộc)</small><div className="experience-input-icon"><Mail/><input type="email" name="email" autoComplete="email" placeholder="email@example.com"/></div></label>}
          {premium&&attending==='yes'&&<div className="experience-rsvp__guests"><span><Users/> Số khách tham dự</span><div><button type="button" aria-label="Giảm số khách" data-step="-1" disabled={count<=1} onClick={()=>setCount(n=>Math.max(1,n-1))}><Minus/></button><output aria-live="polite">{count}</output><button type="button" aria-label="Tăng số khách" data-step="1" disabled={count>=4} onClick={()=>setCount(n=>Math.min(4,n+1))}><Plus/></button></div><input type="hidden" name="guests" value={count}/></div>}
          {premium&&attending==='yes'&&questions.includes('transport')&&<label>Xe đưa đón<select name="transport" defaultValue="none"><option value="none">Không cần xe</option><option value="outbound">Cần xe lượt đi</option><option value="roundtrip">Cần xe hai chiều</option></select></label>}
          {premium&&attending==='yes'&&questions.includes('meal')&&<label>Chế độ ăn<select name="meal" defaultValue="regular"><option value="regular">Thực đơn thông thường</option><option value="vegetarian">Ăn chay</option><option value="allergy">Có dị ứng thực phẩm</option></select></label>}
          {diamond&&!hasGuestbook&&<label className="experience-rsvp__message">Lời nhắn <small>(không bắt buộc)</small><textarea name="message" rows={3} maxLength={500} placeholder="Một lời chúc dành cho đôi bạn…"/></label>}
        </div>
        {error&&<p className="experience-error" role="alert">{error}</p>}
        <button className="experience-button experience-rsvp__submit" type="submit" disabled={busy}><Send/>{busy?'Đang gửi…':'Gửi lời hồi đáp'}<ArrowRight/></button>
        <p className="experience-rsvp__privacy"><Heart aria-hidden="true"/> {staticExport?'Bản xuất tĩnh: hồi đáp chưa kết nối hệ thống.':'Thông tin chỉ phục vụ việc chuẩn bị tiệc cưới.'}</p>
      </form>}
  </section>
}
