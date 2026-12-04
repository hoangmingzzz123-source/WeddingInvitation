import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ImagePlus, Share2 } from 'lucide-react';
import { wallUploadImage } from './boothFrames';
import { giftError } from './giftClient';
import { uploadMemory, type MemoryShare } from './memoriesClient';

export function MemoryShareForm({ slug, capture = false, photo, onBusyChange }: {
  slug: string;
  capture?: boolean;
  photo?: Blob;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const request = useRef<AbortController>(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (capture && !photo) {
      setConsent(false);
      setSent(false);
      setNotice('');
      setError('');
      setCaption('');
    }
  }, [capture, photo]);

  async function share(accepted: boolean) {
    if (request.current || !accepted || sent || (capture ? !photo : !files.length)) return;
    const selected = photo ? [photo] : files;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    onBusyChange?.(true);
    setError('');
    setNotice('');
    let finished = 0;
    let approved = 0;
    try {
      for (const item of selected) {
        if (controller.signal.aborted) return;
        const image = item instanceof File ? await wallUploadImage(item) : item;
        if (controller.signal.aborted) return;
        const response = await uploadMemory<MemoryShare>('share', image, {
          slug, ...(capture ? {} : { name: name.trim(), caption: caption.trim() }), consent: 'true',
        }, controller.signal);
        finished++;
        if (response.state === 'approved') approved++;
      }
      if (controller.signal.aborted) return;
      if (capture) setSent(true);
      setConsent(false);
      setCaption('');
      const pending = finished - approved;
      setNotice(approved && pending ? `Đã đăng ${approved} ảnh và gửi ${pending} ảnh chờ duyệt.`
        : approved ? `Đã đăng ${approved} ảnh lên Tường ảnh.` : `Đã gửi ${finished} ảnh. Ảnh sẽ xuất hiện sau khi được duyệt.`);
    } catch (reason) {
      if (controller.signal.aborted) return;
      if (finished) setNotice(`Đã gửi ${finished}/${selected.length} ảnh. Bạn có thể gửi lại các ảnh còn lại.`);
      if (capture) setConsent(false);
      setError(giftError(reason));
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        if (!capture && finished) setFiles(items => items.slice(finished));
        setBusy(false);
        onBusyChange?.(false);
      }
    }
  }

  if (sent) return <p className="wg-notice wm-share__result" role="status">{notice}</p>;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!capture) void share(consent);
  }
  return <form className={`wg-fields wm-share-form${capture ? ' wm-share-form--capture' : ' wg-center__box'}`}
    aria-label="Chia sẻ ảnh lên Tường ảnh" onSubmit={submit}>
    {!capture && <>
      <div className="wm-share__picker">
        <label className="wg-secondary wm-file">
          <span><ImagePlus size={18} aria-hidden="true"/> Chọn ảnh</span>
          <input type="file" aria-label="Chọn ảnh gửi lên Tường ảnh" accept="image/*" multiple disabled={busy} onChange={event => {
          const incoming = Array.from(event.currentTarget.files ?? []);
          setError(incoming.length > 5 ? 'Chỉ chọn 5 ảnh mỗi lượt.' : '');
          setFiles(incoming.slice(0, 5));
          event.currentTarget.value = '';
        }}/>
        </label>
        <small aria-live="polite">{files.length ? `Đã chọn ${files.length}/5 ảnh` : 'Tối đa 5 ảnh mỗi lượt'}</small>
      </div>
    </>}
    <label className="wg-checkbox wm-share__consent">
      <input type="checkbox" checked={consent} disabled={busy || (capture && !photo)} required
        onChange={event => {
          const checked = event.target.checked;
          setConsent(checked);
          if (capture && checked) void share(true);
        }}/>
      <span>{capture ? 'Đồng ý và gửi ảnh này lên Tường ảnh ngày cưới' : 'Đồng ý chia sẻ ảnh lên Tường ảnh ngày cưới'}</span>
    </label>
    {capture && busy && <p role="status">Đang gửi ảnh…</p>}
    {!capture && <>
      <details className="wm-share__extras">
        <summary>Thêm tên hoặc ghi chú <small>Tùy chọn</small></summary>
        <div className="wm-share__fields">
          <label>Tên của bạn<input autoComplete="name" value={name} onChange={event => setName(event.target.value)} maxLength={60} disabled={busy}/></label>
          <label>Ghi chú<input value={caption} onChange={event => setCaption(event.target.value)} maxLength={140} disabled={busy}/></label>
        </div>
      </details>
      <button className="wg-primary" type="submit" disabled={busy || !consent || (!capture && !files.length)}>
        <Share2 size={17} aria-hidden="true"/>{busy ? 'Đang gửi ảnh…' : 'Chia sẻ lên Tường ảnh'}
      </button>
    </>}
    {notice && <p className="wg-notice" role="status">{notice}</p>}
    {error && <p className="wg-error" role="alert">{error}</p>}
  </form>;
}
