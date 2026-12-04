import { Camera, Download, ImagePlus, RefreshCcw, ScanLine, Sparkles, Sun, SwitchCamera } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { boothPreviewFilter } from './boothNaturalFilter';
import { createBoothFaceSession } from './boothFace';
import { BoothFramePreview, BoothFrameSetPicker } from './BoothFramePreview';
import { boothDimensions, boothFrameFor, boothLayouts, boothThumbnail, createBoothPhoto, takeSnapshot, withPhotoFile, type BoothFrameSet, type BoothLayout } from './boothFrames';
import { GiftQr } from './GiftQr';
import { MemoryShareForm } from './MemoryShareForm';
import { GiftRequestError, giftError, requestGift } from './giftClient';
import { uploadMemory, type BoothTake, type MemoriesInfo } from './memoriesClient';

const filename = 'wedding-photobooth.jpg';
const qrTimeout = 35_000;
type Result = { blob: Blob; url: string };

function deviceKey(slug: string) {
  const key = 'mp-wedding-booth:' + slug;
  const create = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
  try {
    const saved = sessionStorage.getItem(key);
    if (saved && /^[a-f0-9]{64}$/.test(saved)) return saved;
    const next = create();
    sessionStorage.setItem(key, next);
    return next;
  } catch { return create(); }
}

function saveToDevice(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

export function PhotoBooth({ slug, info }: { slug: string; info: MemoriesInfo }) {
  const [naturalFilter, setNaturalFilter] = useState(true);
  const [bright, setBright] = useState(false);
  const [layout, setLayout] = useState<BoothLayout>('single');
  const [frameSet, setFrameSet] = useState<BoothFrameSet>('signature');
  const frame = useMemo(() => boothFrameFor(info.templateId, layout, frameSet, info.boothCopy), [info.templateId, info.boothCopy, layout, frameSet]);
  const [previews, setPreviews] = useState<string[]>([]);
  const photos = useRef<HTMLCanvasElement[]>([]);
  const required = boothLayouts[layout].count;
  const [result, setResult] = useState<Result>();
  const [take, setTake] = useState<BoothTake>();
  const [camera, setCamera] = useState<MediaStream | null>(null);
  const [waitingCamera, setWaitingCamera] = useState(false);
  const [ready, setReady] = useState(false);
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const mirrored = (camera?.getVideoTracks()[0]?.getSettings().facingMode || facing) === 'user';
  const [countdown, setCountdown] = useState<number>();
  const [working, setWorking] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState('');
  const [qrError, setQrError] = useState('');
  const device = useRef<string | undefined>(undefined);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream>(null);
  const cameraGeneration = useRef(0);
  const clock = useRef<number | undefined>(undefined);
  const objectUrl = useRef<string | undefined>(undefined);
  const mounted = useRef(false);
  const locked = useRef(false);
  const faceSession = useRef<ReturnType<typeof createBoothFaceSession> | null>(null);

  function warmBeautyFilter() {
    if (!naturalFilter || !window.Worker || !window.OffscreenCanvas) return;
    try { faceSession.current ??= createBoothFaceSession(); }
    catch { /* The color filter remains available without a worker. */ }
  }

  async function capturePhoto(source: HTMLVideoElement | HTMLImageElement, mirror = false) {
    const snapshot = takeSnapshot(source, mirror, naturalFilter, bright);
    if (naturalFilter) {
      warmBeautyFilter();
      await faceSession.current?.retouch(snapshot);
    }
    return snapshot;
  }

  function stopCamera() {
    cameraGeneration.current++;
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }

  useEffect(() => {
    mounted.current = true;
    device.current = deviceKey(slug);
    return () => {
      mounted.current = false;
      stopCamera();
      faceSession.current?.close();
      faceSession.current = null;
      window.clearTimeout(clock.current);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, [slug]);

  useEffect(() => {
    if (!camera || !video.current) return;
    video.current.srcObject = camera;
    void video.current.play().catch(() => undefined);
  }, [camera, previews.length]);

  useEffect(() => {
    if (!take) return;
    const expiresIn = Math.max(0, Date.parse(take.expiresAt) - Date.now());
    const timer = window.setTimeout(() => {
      setTake(undefined);
      setQrError('QR đã hết hạn. Bạn có thể tạo mã mới cho ảnh này.');
    }, expiresIn);
    return () => window.clearTimeout(timer);
  }, [take]);

  async function openCamera(direction = facing) {
    setError('');
    setReady(false);
    setWaitingCamera(true);
    stopCamera();
    setCamera(null);
    const generation = cameraGeneration.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable');
      const next = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: { ideal: direction }, width: { ideal: 1600 }, height: { ideal: 1600 } },
      });
      if (generation !== cameraGeneration.current) { next.getTracks().forEach(track => track.stop()); return; }
      stream.current = next;
      setFacing(direction);
      setCamera(next);
      warmBeautyFilter();
    } catch {
      if (generation !== cameraGeneration.current) return;
      setError('Chưa mở được camera. Hãy cấp quyền camera hoặc chọn ảnh từ thiết bị.');
    } finally {
      if (generation === cameraGeneration.current) setWaitingCamera(false);
    }
  }

  async function createTake(photo: Blob) {
    setQrError('');
    setTake(undefined);
    try {
      const qr = await uploadMemory<BoothTake>(
        'take', photo, { slug, device: device.current ??= deviceKey(slug) }, AbortSignal.timeout?.(qrTimeout),
      );
      if (mounted.current) setTake(qr);
    } catch (reason) {
      if (mounted.current) setQrError(reason instanceof GiftRequestError
        ? reason.message : 'Chưa tạo được QR. Ảnh vẫn có thể lưu về thiết bị.');
    }
  }

  async function collectPhotos(read: () => Promise<HTMLCanvasElement[]>) {
    if (locked.current) return;
    locked.current = true;
    setWorking(true);
    setError('');
    try {
      const next = [...photos.current, ...await read()];
      if (!mounted.current) return;
      if (next.length < required) {
        photos.current = next;
        setReady(false);
        setPreviews(next.map(boothThumbnail));
        return;
      }
      const blob = await createBoothPhoto(next, frame, info.names, info.date);
      if (!mounted.current) return;
      photos.current = [];
      setPreviews([]);
      stopCamera();
      setCamera(null);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      const url = URL.createObjectURL(blob);
      objectUrl.current = url;
      setResult({ blob, url });
      saveToDevice(url);
      await createTake(blob);
    } catch (reason) { if (mounted.current) setError(giftError(reason)); }
    finally { locked.current = false; if (mounted.current) setWorking(false); }
  }

  function shutter() {
    if (!video.current || !ready || working || countdown !== undefined) return;
    const step = (left: number) => {
      if (left > 0) {
        setCountdown(left);
        clock.current = window.setTimeout(() => step(left - 1), 1000);
        return;
      }
      setCountdown(undefined);
      const current = video.current;
      if (current) void collectPhotos(async () => [await capturePhoto(current, mirrored)]);
    };
    step(3);
  }

  function selectedFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []).slice(0, required - photos.current.length);
    event.currentTarget.value = '';
    if (files.length) void collectPhotos(async () => {
      const snapshots = [];
      for (const file of files) snapshots.push(await withPhotoFile(file, image => capturePhoto(image)));
      return snapshots;
    });
  }

  function changeLayout(value: BoothLayout) {
    if (value === layout) return;
    photos.current = [];
    setPreviews([]);
    setLayout(value);
    setError('');
  }

  async function retake() {
    setWorking(true);
    setError('');
    try {
      if (take && Date.parse(take.expiresAt) > Date.now()) {
        await requestGift('memories-clear', { slug, device: device.current ??= deviceKey(slug) }, {
          signal: AbortSignal.timeout?.(qrTimeout),
        });
      }
      if (!mounted.current) return;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = undefined;
      setResult(undefined);
      setTake(undefined);
      setQrError('');
      void openCamera();
    } catch {
      if (mounted.current) setError('Chưa thu hồi được QR cũ. Kiểm tra kết nối rồi bấm Chụp lại.');
    }
    finally { if (mounted.current) setWorking(false); }
  }

  async function saveAgain() {
    if (!result) return;
    const file = new File([result.blob], filename, { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; }
      catch (reason) { if (reason instanceof DOMException && reason.name === 'AbortError') return; }
    }
    saveToDevice(result.url);
  }

  const busy = working || waitingCamera || countdown !== undefined;
  return <section className="wm-booth" aria-labelledby="wm-booth-title">
    <div className="wm-booth__stage">
      <h2 id="wm-booth-title">Photo Booth</h2>
      {!result && <>
        <BoothFrameSetPicker selected={frameSet} onChange={setFrameSet} disabled={busy || previews.length > 0}/>
        <div className="wg-actions wm-layouts" role="group" aria-label="Bố cục ảnh">
          {(Object.keys(boothLayouts) as BoothLayout[]).map(key =>
            <button type="button" key={key} aria-pressed={layout === key} disabled={busy || previews.length > 0} onClick={() => changeLayout(key)}>{boothLayouts[key].label}</button>
          )}
        </div>
      </>}
      <div className="wm-booth__view">
        {result ? <img className="wm-booth__result" data-layout={layout} src={result.url} alt="Ảnh đã ghép khung cưới" {...boothDimensions(layout)}/> :
          <BoothFramePreview frame={frame} names={info.names} date={info.date} renderSlot={index =>
            previews[index] ? <img src={previews[index]} alt={`Ảnh ${index + 1} đã chụp`}/> : <>
              {camera && index === previews.length
                ? <video ref={video} className={mirrored ? 'wm-camera--mirror' : ''}
                    style={{ filter: boothPreviewFilter(naturalFilter, bright) }} muted playsInline autoPlay onCanPlay={() => setReady(true)} aria-label="Xem trước từ camera"/>
                : <div className="wm-camera-placeholder"><Camera aria-hidden="true"/><span>{required === 1 ? 'Camera sẽ hiển thị tại đây' : `Ảnh ${index + 1}`}</span></div>}
              {index === previews.length && countdown !== undefined && <span className="wm-countdown" role="status" aria-label={`Chụp sau ${countdown} giây`}>{countdown}</span>}
            </>
          }/>}
      </div>
      {!result && <div className="wm-booth__adjustments" role="group" aria-label="Chỉnh ảnh">
        <button className="wm-booth__filter" type="button" role="switch" aria-checked={naturalFilter}
          aria-label="Bộ lọc Tự nhiên" disabled={busy || previews.length > 0}
          title="Chỉnh tông khi xem trước. Làm mịn da và làm hồng nhẹ môi trên ảnh đã chụp."
          onClick={() => {
            if (naturalFilter) {
              faceSession.current?.close();
              faceSession.current = null;
            }
            setNaturalFilter(!naturalFilter);
          }}>
          <Sparkles size={16} aria-hidden="true"/><span>Tự nhiên</span>
          <span aria-hidden="true" className="wm-booth__filter-status">{naturalFilter ? 'Bật' : 'Tắt'}</span>
        </button>
        <button className="wm-booth__filter" type="button" aria-pressed={bright} disabled={busy || previews.length > 0}
          onClick={() => setBright(value => !value)}>
          <Sun size={16} aria-hidden="true"/> Sáng hơn
        </button>
      </div>}
      {!result ? <div className="wg-actions wm-booth__capture">
        {camera ? <>
          <button type="button" className="wg-primary" disabled={busy || !ready} onClick={shutter}><Camera size={18} aria-hidden="true"/> Chụp ảnh{required > 1 && ` ${previews.length + 1}`}</button>
          <button type="button" disabled={busy} onClick={() => void openCamera(facing === 'user' ? 'environment' : 'user')}><SwitchCamera size={18} aria-hidden="true"/> Đổi camera</button>
        </> : <button type="button" className="wg-primary" disabled={busy} onClick={() => void openCamera()}><Camera size={18} aria-hidden="true"/> Mở camera</button>}
        <label className="wg-secondary wm-file"><ImagePlus size={18} aria-hidden="true"/> Chọn ảnh<input type="file" accept="image/*" multiple={required - previews.length > 1} disabled={busy} onChange={selectedFiles}/></label>
      </div> : <div className="wg-actions wm-booth__capture">
        <button className="wg-primary" type="button" onClick={() => void saveAgain()}><Download size={18} aria-hidden="true"/> Lưu ảnh</button>
        <button type="button" disabled={working || sharing} onClick={() => void retake()}><RefreshCcw size={17} aria-hidden="true"/> Chụp lại</button>
      </div>}
      {info.memoryWall && result && <MemoryShareForm slug={slug} capture photo={result.blob} onBusyChange={setSharing}/>}
      {error && <p className="wg-error" role="alert">{error}</p>}
      {working && <p role="status">Đang xử lý ảnh…</p>}
      {!result && required > 1 && <p className="wm-photo-note" role="status">Đã có {previews.length}/{required} ảnh</p>}
      {!result && previews.length > 0 && <div className="wg-actions"><button type="button" disabled={busy} onClick={() => {
        photos.current = [];
        setReady(false);
        setPreviews([]);
        setError('');
      }}>Làm lại lượt này</button></div>}
    </div>
    {result && <div className="wm-booth__tools">
        {qrError && <div className="wg-error" role="alert">{qrError} <button type="button" disabled={working} onClick={async () => {
          setWorking(true); await createTake(result.blob); if (mounted.current) setWorking(false);
        }}>Thử tạo lại QR</button></div>}
        {take && <div className="wm-download">
          <GiftQr url={new URL(take.download, window.location.origin).href} label="Mã QR tải ảnh Photo Booth"/>
          <div><strong><ScanLine size={17} aria-hidden="true"/> Quét để tải ảnh</strong><p>QR có hạn 30 phút và hết hiệu lực khi chụp lại.</p>
          <a href={take.download} className="wg-secondary"><Download size={17} aria-hidden="true"/> Tải JPG</a></div>
        </div>}
    </div>}
  </section>;
}
