import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, Maximize, Minimize, Pause, Play } from 'lucide-react';
import { GiftQr } from './GiftQr';
import { GiftRequestError, requestGift, weddingDateText } from './giftClient';
import { memoriesCapturePath, type MemoriesInfo, type MemoryPhoto, type PhotoPage } from './memoriesClient';

export function MemoryWallBoard({ slug, info }: { slug: string; info: MemoriesInfo }) {
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [firstId, setFirstId] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [columns, setColumns] = useState(1);
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  const [displayNote, setDisplayNote] = useState('');
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = photos.find(photo => photo.id === selectedId);
  const start = Math.max(0, photos.findIndex(photo => photo.id === firstId));
  const onScreen = Array.from({ length: Math.min(photos.length, columns) }, (_, i) => photos[(start + i) % photos.length]);
  const canRotate = photos.length > columns;
  const cameraUrl = new URL(memoriesCapturePath(slug), window.location.origin).href;

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1060px)');
    const medium = window.matchMedia('(min-width: 670px)');
    const adjustView = () => setColumns(wide.matches ? 3 : medium.matches ? 2 : 1);
    adjustView();
    wide.addEventListener('change', adjustView);
    medium.addEventListener('change', adjustView);
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    return () => {
      wide.removeEventListener('change', adjustView);
      medium.removeEventListener('change', adjustView);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let request: AbortController | undefined;
    let poll: number | undefined;
    async function refresh() {
      request = new AbortController();
      const deadline = window.setTimeout(() => request?.abort(), 12_000);
      try {
        const { photos: latest } = await requestGift<PhotoPage>('memories-board', { slug }, { signal: request.signal });
        if (!active) return;
        setPhotos(previous => previous.length === latest.length && previous.every((photo, index) => photo.id === latest[index].id)
          ? previous : latest);
        setNotice('');
      } catch (reason) {
        if (!active) return;
        if (reason instanceof GiftRequestError && [400, 403, 404, 410].includes(reason.status)) {
          setPhotos([]);
          setNotice(reason.message);
          return;
        }
        setNotice('Chưa thể làm mới ảnh. Đang thử kết nối lại…');
      } finally {
        window.clearTimeout(deadline);
        if (active) setLoading(false);
      }
      poll = window.setTimeout(refresh, document.hidden ? 30_000 : 13_000);
    }
    void refresh();
    return () => {
      active = false;
      request?.abort();
      window.clearTimeout(poll);
    };
  }, [slug]);

  function move(direction: number) {
    if (!canRotate) return;
    const next = (start + direction * columns + photos.length) % photos.length;
    setFirstId(photos[next].id);
  }

  useEffect(() => {
    if (!canRotate || paused || selected) return;
    const timer = window.setTimeout(() => move(1), 6500);
    return () => window.clearTimeout(timer);
  }, [start, canRotate, paused, selected, photos, columns]);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setDisplayNote('Trình duyệt này hỗ trợ trình chiếu vừa cửa sổ.');
    } catch {
      setDisplayNote('Có thể tiếp tục trình chiếu vừa cửa sổ trên trình duyệt này.');
    }
  }

  return <section ref={root} className="wg-board wm-wallboard" aria-labelledby="wm-wallboard-title">
    {info.cover && <img className="wg-board__background" src={info.cover} alt=""/>}
    <div className="wg-board__wash" aria-hidden="true"/>
    <header className="wg-board__title">
      <p><Images size={17} aria-hidden="true"/> Tường ảnh ngày cưới</p>
      <h2 id="wm-wallboard-title">{info.names.join(' & ') || 'Wedding Memories'}</h2>
      {info.date && <time>{weddingDateText(info.date)}</time>}
    </header>
    <div className="wm-wallboard__stage">
      {onScreen.length ? <div className="wm-wallboard__photos" data-count={onScreen.length}>
        {onScreen.map(photo => <figure className="wm-wallboard__photo" key={photo.id}>
          <button type="button" onClick={() => setSelectedId(photo.id)} aria-label={`Mở ảnh của ${photo.name}`}>
            <img src={photo.url} alt={photo.caption || `Ảnh của ${photo.name}`} decoding="async"/>
          </button>
          <figcaption><strong>{photo.name}</strong>{photo.caption && <p>{photo.caption}</p>}</figcaption>
        </figure>)}
      </div> : <p className="wm-wallboard__empty" role="status">{loading ? 'Đang mở Tường ảnh…' : notice || 'Ảnh đã duyệt sẽ xuất hiện ở đây.'}</p>}
    </div>
    <footer className="wg-board__foot wm-wallboard__foot">
      <a className="wg-board__qr" href={cameraUrl} target="_blank" rel="noreferrer">
        <GiftQr url={cameraUrl} label="Mã QR mở trang chụp và chia sẻ ảnh"/>
        <span>{info.photoBooth ? 'Quét để chụp và gửi ảnh' : 'Quét để gửi ảnh'}</span>
      </a>
      <div className="wm-wallboard__actions">
        {(displayNote || (notice && onScreen.length > 0)) && <p role="status">{displayNote || notice}</p>}
        <div className="wg-board__controls">
          {canRotate && <>
            <button type="button" onClick={() => move(-1)} aria-label="Ảnh trước"><ChevronLeft size={17} aria-hidden="true"/></button>
            <button type="button" onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}{paused ? 'Tiếp tục' : 'Tạm dừng'}
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Ảnh tiếp theo"><ChevronRight size={17} aria-hidden="true"/></button>
          </>}
          <button type="button" onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={16} aria-hidden="true"/> : <Maximize size={16} aria-hidden="true"/>} {fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>
        </div>
      </div>
    </footer>
    <dialog className="wm-lightbox" ref={dialog} aria-label="Ảnh kỷ niệm" onClose={() => setSelectedId('')}>
      {selected && <>
        <form method="dialog"><button type="submit" className="wg-secondary">Đóng</button></form>
        <img src={selected.url} alt={selected.caption || `Ảnh của ${selected.name}`}/>
        <p><strong>{selected.name}</strong> {selected.caption}</p>
      </>}
    </dialog>
  </section>;
}
