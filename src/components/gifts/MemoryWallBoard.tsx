import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Images, Maximize, Minimize, Pause, Play } from 'lucide-react';
import { GiftQr } from './GiftQr';
import { GiftRequestError, requestGift, weddingDateText } from './giftClient';
import { MemoryWallCard, MemoryWallLane, photoSize, type PhotoRatios } from './MemoryWallMarquee';
import { memoriesCapturePath, memoriesPhotoDownloadPath, type MemoriesInfo, type WallPhoto, type MemoryWallSnapshot } from './memoriesClient';

const gap = 24;
const spotlightTime = 6000;

type WallFeed = { photos: WallPhoto[]; queue: string[] };
const emptyFeed: WallFeed = { photos: [], queue: [] };

export function MemoryWallBoard({ slug, info }: { slug: string; info: MemoriesInfo }) {
  const [feed, setFeed] = useState<WallFeed>(emptyFeed);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [lastFeatured, setLastFeatured] = useState<string>();
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  const [displayNote, setDisplayNote] = useState('');
  const [ratios, setRatios] = useState<PhotoRatios>({});
  const [stageSize, setStageSize] = useState({ width: 960, height: 490 });
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const photos = feed.photos;
  const selected = photos.find(photo => photo.id === selectedId);
  const featured = paused ? undefined : photos.find(photo => photo.id === feed.queue[0]);
  const queued = useMemo(() => new Set(feed.queue), [feed.queue]);
  const available = useMemo(() => new Set(photos.map(photo => photo.id)), [photos]);
  const archive = useMemo(() => photos.filter(photo => !queued.has(photo.id)), [photos, queued]);
  const cameraUrl = new URL(memoriesCapturePath(slug), window.location.origin).href;
  const rememberRatio = useCallback((id: string, ratio: number) =>
    setRatios(previous => previous[id] === ratio ? previous : { ...previous, [id]: ratio }), []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const preference = () => setReduced(media.matches);
    const syncVisible = () => setVisible(!document.hidden);
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === root.current);
    preference();
    syncVisible();
    const measure = () => {
      const size = stage.current?.getBoundingClientRect();
      if (!size) return;
      const { width, height } = size;
      setStageSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
    };
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    if (stage.current) observer?.observe(stage.current);
    if (!observer) window.addEventListener('resize', measure);
    measure();
    media.addEventListener('change', preference);
    document.addEventListener('visibilitychange', syncVisible);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      media.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', syncVisible);
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    let active = true;
    let stopped = false;
    let initialized = false;
    let revision: string | undefined;
    let failures = 0;
    let request: AbortController | undefined;
    let poll: number | undefined;
    setFeed(emptyFeed);
    setLoading(true);

    async function refresh() {
      if (request || document.hidden || stopped) return;
      const controller = new AbortController();
      request = controller;
      const deadline = window.setTimeout(() => controller.abort(), 10_000);
      try {
        const snapshot = await requestGift<MemoryWallSnapshot>('memories-board', { slug, revision }, { signal: controller.signal });
        if (!active || document.hidden) return;
        if (!snapshot.unchanged && snapshot.photos) {
          const firstLoad = !initialized;
          const next = snapshot.photos;
          setFeed(previous => {
            const old = new Set(previous.photos.map(photo => photo.id));
            const approved = new Set(next.map(photo => photo.id));
            const retained = previous.queue.filter(id => approved.has(id));
            const arrivals = firstLoad ? [] : next.filter(photo => !old.has(photo.id)).map(photo => photo.id);
            // Keep the photograph already on stage, then prefer the newest
            // arrivals. Excess arrivals stay in the gallery and still rotate.
            const queue = [...retained.slice(0, 1), ...arrivals, ...retained.slice(1)].slice(0, 5);
            return { photos: next, queue };
          });
        }
        revision = snapshot.revision;
        initialized = true;
        failures = 0;
        setNotice('');
      } catch (reason) {
        if (!active || document.hidden) return;
        if (reason instanceof GiftRequestError && [400, 403, 404, 410].includes(reason.status)) {
          stopped = true;
          setFeed(emptyFeed);
          setNotice(reason.message);
          return;
        }
        failures++;
        setNotice('Chưa thể làm mới ảnh. Đang thử kết nối lại…');
      } finally {
        window.clearTimeout(deadline);
        request = undefined;
        if (active) {
          setLoading(false);
          if (!document.hidden && !stopped) poll = window.setTimeout(refresh, Math.min(45_000, (7600 + Math.random() * 1600) * 2 ** failures));
        }
      }
    }
    function onVisibility() {
      window.clearTimeout(poll);
      if (document.hidden) request?.abort();
      else void refresh();
    }
    document.addEventListener('visibilitychange', onVisibility);
    void refresh();
    return () => {
      active = false;
      request?.abort();
      window.clearTimeout(poll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [slug]);

  useEffect(() => {
    if (!featured || !visible || selected) return;
    const timer = window.setTimeout(() => {
      setLastFeatured(featured.id);
      setFeed(previous => ({ ...previous, queue: previous.queue.filter(id => id !== featured.id) }));
    }, spotlightTime);
    return () => window.clearTimeout(timer);
  }, [featured?.id, visible, selected?.id]);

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

  const { width, height } = stageSize;
  const galleryWidth = Math.max(150, width - 20);
  const largeHeight = Math.max(125, height - 30);
  const widePhoto = galleryWidth * .78;
  const ratioFor = (photo: WallPhoto) => ratios[photo.id] ?? .72;
  const totalAt = (entries: WallPhoto[], targetHeight: number) =>
    entries.reduce((sum, photo) => sum + photoSize(ratioFor(photo), targetHeight, widePhoto).width, 0)
      + Math.max(0, entries.length - 1) * gap;
  const moving = !reduced && archive.length > 3 && totalAt(archive.slice(0, 10), largeHeight) > galleryWidth;
  const rowHeight = Math.max(125, (height - 60) / 2);
  const dual = moving && archive.length >= 10 && width >= 760 && height >= 380
    && [0, 1].every(lane => totalAt(archive.filter((_, index) => (archive.length - 1 - index) % 2 === lane).slice(0, 6), rowHeight) >= galleryWidth * .86);
  const stillLimit = reduced ? 3 : 10;
  const first = archive.length ? (pageIndex % archive.length + archive.length) % archive.length : 0;
  const still = [...archive.slice(first), ...archive.slice(0, first)].slice(0, stillLimit);
  const staticHeight = Math.min(largeHeight, largeHeight * Math.max(.12,
    (galleryWidth - (still.length - 1) * gap) / Math.max(1, totalAt(still, largeHeight) - (still.length - 1) * gap)));
  const spotlightSize = featured ? photoSize(ratioFor(featured), Math.min(680, largeHeight * .98), galleryWidth * .82) : undefined;
  const showGallery = archive.length > 0;
  const downloadPath = selected && memoriesPhotoDownloadPath(slug, selected.id);

  return <section ref={root} className="wg-board wm-wallboard" data-wall-theme={info.templateId} data-wall-paused={paused || !visible || undefined} aria-labelledby="wm-wallboard-title">
    {info.cover && <img className="wg-board__background" src={info.cover} alt=""/>}
    <div className="wg-board__wash" aria-hidden="true"/>
    <div className="wm-wallboard__ornaments" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
    <header className="wg-board__title">
      <p><Images size={17} aria-hidden="true"/> Tường ảnh ngày cưới</p>
      <h2 id="wm-wallboard-title">{info.names.join(' & ') || 'Wedding Memories'}</h2>
      {info.date && <time>{weddingDateText(info.date)}</time>}
    </header>
    <div className="wm-wallboard__stage" ref={stage}>
      {showGallery && (moving ? <div className="wm-wallboard__lanes">
        {Array.from({ length: dual ? 2 : 1 }, (_, lane) => <MemoryWallLane
          key={`${dual ? 'dual' : 'single'}-${lane}-${pageIndex}`}
          photos={dual ? archive.filter((_, index) => (archive.length - 1 - index) % 2 === lane) : archive}
          available={available} ratios={ratios} width={galleryWidth} height={dual ? rowHeight : largeHeight}
          cap={dual ? 6 : 12} gap={gap} reverse={lane === 1} priorityId={lastFeatured}
          paused={paused || !visible || Boolean(selected) || Boolean(featured)}
          onOpen={setSelectedId} onRatio={rememberRatio}/>)}
      </div> : <div className="wm-wallboard__still">
        {still.map((photo, index) => <MemoryWallCard key={photo.id} photo={photo} size={photoSize(ratioFor(photo), staticHeight, widePhoto)}
          order={index} eager={index < 3} onOpen={setSelectedId} onRatio={rememberRatio}/>)}
      </div>)}
      {!photos.length && <p className="wm-wallboard__empty" role="status">{loading ? 'Đang mở Tường ảnh…' : notice || 'Ảnh đã duyệt sẽ xuất hiện ở đây.'}</p>}
      {featured && spotlightSize && <div className="wm-wallboard__spotlight" key={featured.id}>
        <span className="wm-wallboard__spotlight-label">Khoảnh khắc mới</span>
        <MemoryWallCard photo={featured} size={spotlightSize} order={0} spotlight eager onOpen={setSelectedId} onRatio={rememberRatio}/>
      </div>}
    </div>
    <footer className="wg-board__foot wm-wallboard__foot">
      <a className="wg-board__qr" href={cameraUrl} target="_blank" rel="noreferrer">
        <GiftQr url={cameraUrl} label="Mã QR mở trang chụp và chia sẻ ảnh"/>
        <span>{info.photoBooth ? 'Quét để chụp và gửi ảnh' : 'Quét để gửi ảnh'}</span>
      </a>
      <div className="wm-wallboard__actions">
        {(displayNote || (notice && photos.length > 0)) && <p role="status">{displayNote || notice}</p>}
        <div className="wg-board__controls">
          {reduced && archive.length > stillLimit && <>
            <button type="button" onClick={() => setPageIndex(index => index - stillLimit)} aria-label="Ảnh trước"><ChevronLeft size={17} aria-hidden="true"/></button>
            <button type="button" onClick={() => setPageIndex(index => index + stillLimit)} aria-label="Ảnh tiếp theo"><ChevronRight size={17} aria-hidden="true"/></button>
          </>}
          {(moving || paused) && <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
            {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}{paused ? 'Tiếp tục' : 'Tạm dừng'}
          </button>}
          <button type="button" onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={16} aria-hidden="true"/> : <Maximize size={16} aria-hidden="true"/>} {fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>
        </div>
      </div>
    </footer>
    <dialog className="wm-lightbox" ref={dialog} aria-label="Ảnh kỷ niệm" onClose={() => setSelectedId('')}>
      {selected && downloadPath && <>
        <form method="dialog"><button type="submit" className="wg-secondary">Đóng</button></form>
        <img src={selected.url} alt="Ảnh kỷ niệm ngày cưới"/>
        <div className="wm-lightbox__download">
          <GiftQr url={new URL(downloadPath, window.location.origin).href} label="Mã QR tải ảnh này"/>
          <div><strong>Quét QR để tải ảnh này</strong>
            <a href={downloadPath} className="wg-secondary"><Download size={16} aria-hidden="true"/> Tải JPG</a>
          </div>
        </div>
      </>}
    </dialog>
  </section>;
}
