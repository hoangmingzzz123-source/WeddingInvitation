import { Camera, Images } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GiftQr, printableGiftQr } from './GiftQr';
import { giftError, requestGift } from './giftClient';
import { memoriesPath, type MemoryFeatures, type MemoryPhoto, type PhotoPage } from './memoriesClient';
import './weddingMemories.css';

const labels = { pending: 'Chờ duyệt', approved: 'Đã duyệt', hidden: 'Đã ẩn' };
export function MemoriesOwner({ slug, features, token, ownerProof }: {
  slug: string; features: MemoryFeatures; token: string; ownerProof: string;
}) {
  const url = new URL(memoriesPath(slug), window.location.origin).href;
  const qr = useMemo(() => printableGiftQr(url), [url]);
  const [page, setPage] = useState<PhotoPage>();
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const auth = { token, ownerProof };

  async function load(next: number) {
    setBusy(true);
    setError('');
    try {
      const value = await requestGift<PhotoPage>('memories-owner-list', { ...auth, offset: next });
      setPage(value);
      setOffset(next);
    } catch (reason) { setError(giftError(reason)); }
    finally { setBusy(false); }
  }

  async function moderate(photo: MemoryPhoto, state: 'approved' | 'hidden' | 'deleting') {
    if (state === 'deleting' && !window.confirm('Xóa ảnh này khỏi tường ảnh?')) return;
    setBusy(true);
    setError('');
    try {
      await requestGift('memories-owner-moderate', { ...auth, id: photo.id, state });
      await load(offset);
    } catch (reason) { setError(giftError(reason)); setBusy(false); }
  }

  return <div className="wg-center__box">
    <header><Camera aria-hidden="true"/><div><h3>Wedding Memories</h3><p>Mời khách chụp ảnh hoặc chia sẻ khoảnh khắc ngày cưới.</p></div></header>
    <details className="wg-letter wg-guest-qr">
      <summary>QR Wedding Memories</summary>
      <div><GiftQr url={url} label="Mã QR mở Wedding Memories"/><div className="wg-actions">
        <a className="wg-secondary" href={url} target="_blank" rel="noreferrer">Mở trang dành cho khách</a>
        <a className="wg-secondary" href={qr} download="qr-wedding-memories.svg">Tải mã QR</a>
      </div></div>
    </details>
    {features.memoryWall && <details className="wg-letter" onToggle={event => {
      if (event.currentTarget.open && !page && !busy) void load(0);
    }}>
      <summary><Images size={17} aria-hidden="true"/> Duyệt ảnh khách mời</summary>
      {error && <p className="wg-error" role="alert">{error}</p>}
      <div className="wg-actions">
        <button type="button" disabled={busy} onClick={() => void load(offset)}>Làm mới</button>
        {offset > 0 && <button type="button" disabled={busy} onClick={() => void load(Math.max(0, offset - 20))}>Trang trước</button>}
        {page && page.next !== null && <button type="button" disabled={busy} onClick={() => void load(page.next!)}>Trang tiếp</button>}
      </div>
      {busy && <p role="status">Đang xử lý ảnh…</p>}
      {!busy && page?.photos.length === 0 && <p>Chưa có ảnh.</p>}
      <div className="wm-wall__grid">
        {page?.photos.map(photo => <article className="wm-polaroid" key={photo.id}>
          {photo.url && <img src={photo.url} alt={photo.caption || 'Ảnh khách mời'} loading="lazy" decoding="async"/>}
          <strong>{photo.name}</strong><span>{photo.caption || labels[photo.state]}</span>
          {photo.caption && <small>{labels[photo.state]}</small>}
          <div className="wg-actions">
            {photo.state !== 'approved' && <button disabled={busy} type="button" onClick={() => void moderate(photo, 'approved')}>Duyệt</button>}
            {photo.state !== 'hidden' && <button disabled={busy} type="button" onClick={() => void moderate(photo, 'hidden')}>Ẩn</button>}
            <button disabled={busy} type="button" onClick={() => void moderate(photo, 'deleting')}>Xóa</button>
          </div>
        </article>)}
      </div>
    </details>}
  </div>;
}
