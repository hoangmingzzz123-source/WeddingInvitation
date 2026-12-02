import { ArrowLeft, BookOpen, Camera, ImagePlus, Images } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { giftGuidePath } from '../../data/weddingGifts';
import { giftError, requestGift } from './giftClient';
import { wallUploadImage } from './boothFrames';
import { PhotoBooth } from './PhotoBooth';
import { uploadMemory, type MemoriesInfo, type MemoryPhoto, type PhotoPage } from './memoriesClient';
import './weddingGifts.css';
import './weddingMemories.css';

export function WeddingMemoriesPage({ slug }: { slug: string }) {
  const [info, setInfo] = useState<MemoriesInfo>();
  const [tab, setTab] = useState<'booth' | 'wall'>('booth');
  const [sharedPhoto, setSharedPhoto] = useState<Blob>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    requestGift<MemoriesInfo>('memories-info', { slug }, { signal: controller.signal }).then(value => {
      setInfo(value);
      if (!value.photoBooth) setTab('wall');
    }).catch(reason => { if (!controller.signal.aborted) setError(giftError(reason)); });
    return () => controller.abort();
  }, [slug]);

  if (!info) return <main className="wg-state"><Images aria-hidden="true"/><h1 role={error ? 'alert' : 'status'}>{error || 'Đang mở Wedding Memories…'}</h1>
    {error && <a className="wg-secondary" href={giftGuidePath + '#photo-booth'}>Hướng dẫn Wedding Memories</a>}
  </main>;
  return <main className="wm-page">
    <header className="wm-page__head">
      <div className="wg-actions wm-page__links">
        <a href={`/invite/${slug}`} className="wg-secondary"><ArrowLeft size={17} aria-hidden="true"/> Về thiệp cưới</a>
        <a href={giftGuidePath + (tab === 'wall' ? '#tuong-anh' : '#photo-booth')} className="wg-secondary" target="_blank" rel="noreferrer"
          aria-label={tab === 'wall' ? 'Hướng dẫn Tường ảnh (mở tab mới)' : 'Hướng dẫn Photo Booth (mở tab mới)'}><BookOpen size={17} aria-hidden="true"/> Hướng dẫn</a>
      </div>
      <p>Wedding Memories</p>
      <h1>{info.names.join(' & ') || 'Kỷ niệm ngày cưới'}</h1>
      {info.photoBooth && info.memoryWall && <div className="wg-actions wm-tabs" aria-label="Chọn hoạt động">
        <button type="button" aria-pressed={tab === 'booth'} onClick={() => setTab('booth')}><Camera size={18} aria-hidden="true"/> Photo Booth</button>
        <button type="button" aria-pressed={tab === 'wall'} onClick={() => { setSharedPhoto(undefined); setTab('wall'); }}><Images size={18} aria-hidden="true"/> Tường ảnh</button>
      </div>}
    </header>
    {tab === 'booth' && info.photoBooth && <PhotoBooth slug={slug} info={info} sharePhoto={info.memoryWall ? photo => {
      setSharedPhoto(photo); setTab('wall');
    } : undefined}/>}
    {tab === 'wall' && info.memoryWall && <MemoryWall slug={slug} sharedPhoto={sharedPhoto} clearShared={() => setSharedPhoto(undefined)}/>}
  </main>;
}

function MemoryWall({ slug, sharedPhoto, clearShared }: { slug: string; sharedPhoto?: Blob; clearShared: () => void }) {
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');
  const [notice, setNotice] = useState('');
  const [uploading, setUploading] = useState(false);
  const [listing, setListing] = useState(true);
  const [selected, setSelected] = useState<MemoryPhoto>();
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [consent, setConsent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  async function load(offset: number, signal?: AbortSignal) {
    setListing(true);
    setListError('');
    try {
      const page = await requestGift<PhotoPage>('memories-list', { slug, offset }, { signal });
      setPhotos(list => offset ? [...list.filter(previous => !page.photos.some(photo => photo.id === previous.id)), ...page.photos] : page.photos);
      setNext(page.next);
    } catch (reason) { if (!signal?.aborted) setListError(giftError(reason)); }
    finally { if (!signal?.aborted) setListing(false); }
  }

  useEffect(() => {
    const controller = new AbortController();
    void load(0, controller.signal);
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (sharedPhoto) form.current?.scrollIntoView({ block: 'nearest' });
  }, [sharedPhoto]);

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (uploading || !consent || (!sharedPhoto && !files.length)) return;
    setUploading(true);
    setError('');
    setNotice('');
    let sent = 0;
    const total = sharedPhoto ? 1 : files.length;
    try {
      for (const item of sharedPhoto ? [sharedPhoto] : files) {
        setNotice(`Đang gửi ảnh ${sent + 1}/${total}…`);
        const photo = item instanceof File ? await wallUploadImage(item) : item;
        await uploadMemory('share', photo, { slug, name, caption, consent: 'true' });
        sent++;
      }
      clearShared();
      setConsent(false);
      setCaption('');
      setNotice(`Đã gửi ${sent} ảnh. Ảnh xuất hiện sau khi được duyệt.`);
    } catch (reason) {
      setNotice(sent ? `Đã gửi ${sent}/${total} ảnh. Các ảnh còn lại có thể gửi lại.` : '');
      setError(giftError(reason));
    } finally {
      if (sent) setFiles(items => items.slice(sent));
      setUploading(false);
    }
  }

  return <section className="wm-wall" aria-labelledby="wm-wall-title">
    <div className="wm-wall__intro">
      <div><h2 id="wm-wall-title">Tường ảnh ngày cưới</h2><p>Những khoảnh khắc do khách mời ghi lại.</p></div>
      <a className="wg-secondary" href="#wm-share"><ImagePlus size={17} aria-hidden="true"/> Gửi ảnh</a>
    </div>
    {listing && <p role="status">Đang tải tường ảnh…</p>}
    {listError && <p className="wg-error" role="alert">{listError} <button type="button" onClick={() => void load(0)}>Tải lại</button></p>}
    {!listing && !listError && !photos.length && <p className="wm-empty">Chưa có ảnh được duyệt. Hãy gửi khoảnh khắc đầu tiên.</p>}
    <div className="wm-wall__grid">
      {photos.map(photo => <button className="wm-polaroid" type="button" key={photo.id} onClick={() => setSelected(photo)}>
        <img src={photo.url} alt={photo.caption || `Ảnh do ${photo.name} chia sẻ`} loading="lazy" decoding="async"/>
        <strong>{photo.name}</strong>{photo.caption && <span>{photo.caption}</span>}
      </button>)}
    </div>
    {next !== null && <button className="wg-secondary" type="button" disabled={listing} onClick={() => void load(next)}>Xem thêm ảnh</button>}
    <dialog className="wm-lightbox" ref={dialog} onClose={() => setSelected(undefined)} aria-label="Ảnh kỷ niệm">
      {selected && <>
        <form method="dialog"><button className="wg-secondary" type="submit">Đóng</button></form>
        <img src={selected.url} alt={selected.caption || `Ảnh do ${selected.name} chia sẻ`}/>
        <p><strong>{selected.name}</strong> {selected.caption}</p>
      </>}
    </dialog>
    <form className="wg-center__box wg-fields wm-share" id="wm-share" ref={form} onSubmit={upload}>
      <h3>Chia sẻ khoảnh khắc</h3>
      {sharedPhoto ? <div className="wg-actions"><span>Ảnh vừa chụp từ Photo Booth</span><button type="button" disabled={uploading} onClick={clearShared}>Bỏ chọn</button></div>
        : <label>Chọn tối đa 5 ảnh mỗi lượt<input type="file" accept="image/*" multiple disabled={uploading} onChange={event => {
          const incoming = Array.from(event.target.files ?? []);
          setError(incoming.length > 5 ? 'Chỉ chọn 5 ảnh mỗi lượt.' : '');
          setFiles(incoming.slice(0, 5));
          event.target.value = '';
        }}/><small>{files.length ? `Đã chọn ${files.length} ảnh` : 'Chọn ảnh từ thiết bị'}</small></label>}
      <label>Tên của bạn<input autoComplete="name" value={name} onChange={event => setName(event.target.value)} maxLength={60} required disabled={uploading}/></label>
      <label>Chú thích <span>(không bắt buộc)</span><input value={caption} onChange={event => setCaption(event.target.value)} maxLength={140} disabled={uploading}/></label>
      <label className="wg-checkbox"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} disabled={uploading} required/> Tôi đồng ý để ảnh và tên của mình xuất hiện trên tường ảnh sau khi được duyệt.</label>
      {notice && <p role="status">{notice}</p>}
      {error && <p className="wg-error" role="alert">{error}</p>}
      <button className="wg-primary" type="submit" disabled={uploading || !consent || (!sharedPhoto && !files.length)}>Gửi ảnh để duyệt</button>
    </form>
  </section>;
}
