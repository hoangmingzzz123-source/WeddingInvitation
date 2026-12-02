import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Gift, HeartHandshake, MonitorPlay } from 'lucide-react';
import { weddingGiftGroups, type LiveGiftSettings, type ReviewableGiftWish } from '../../data/weddingGifts';
import { GiftQr, printableGiftQr } from './GiftQr';
import { giftError, guestGiftPath, requestGift } from './giftClient';
import './weddingGifts.css';

type Filter = 'all' | ReviewableGiftWish['state'];
const states: Record<ReviewableGiftWish['state'], string> = { pending: 'Chờ duyệt', approved: 'Đã duyệt', hidden: 'Đã ẩn' };
type OwnerGiftSettings = LiveGiftSettings & { guestSlug?: string; linkKey?: string };
type DisplayLink = { path: string; linkKey: string };

function preferredDisplayLink(key: string, linkKey: string | undefined) {
  if (!linkKey) return '';
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || 'null') as DisplayLink | null;
    return stored?.linkKey === linkKey && /^\/gifts\/live\/[0-9a-f]{64}$/.test(stored.path) ? stored.path : '';
  } catch { return ''; }
}

export function GiftCenter({ token, ownerProof }: { token: string; ownerProof: string }) {
  const [settings, setSettings] = useState<OwnerGiftSettings | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [path, setPath] = useState('');
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<{ wishes: ReviewableGiftWish[]; hasMore: boolean } | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const enabled = settings?.enabled;
  const storageKey = 'mp-gift-display:' + token;

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    requestGift<OwnerGiftSettings>('owner-state', { token, ownerProof }, { signal: controller.signal })
      .then(result => {
        if (controller.signal.aborted) return;
        setSettings(result);
        setPath(preferredDisplayLink(storageKey, result.linkKey));
      }).catch(error => { if (!controller.signal.aborted) setError(giftError(error)); });
    return () => controller.abort();
  }, [token, ownerProof, storageKey]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    requestGift<{ wishes: ReviewableGiftWish[]; hasMore: boolean }>(
      'owner-wishes', { token, ownerProof, filter, offset }, { signal: controller.signal },
    ).then(setReview).catch(error => { if (!controller.signal.aborted) setError(giftError(error)); });
    return () => controller.abort();
  }, [token, ownerProof, enabled, filter, offset, revision]);

  async function run<T>(action: string, payload: object, onSuccess: (result: T) => void) {
    if (busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try { onSuccess(await requestGift<T>(action, { token, ownerProof, ...payload })); }
    catch (error) { setError(giftError(error)); }
    finally { setBusy(false); }
  }

  function createLink() {
    if (settings?.linkActive && !window.confirm('Tạo đường dẫn mới sẽ ngắt màn hình đang dùng đường dẫn hiện tại. Tiếp tục?')) return;
    void run<DisplayLink>('owner-link', {}, result => {
      setPath(result.path);
      try { sessionStorage.setItem(storageKey, JSON.stringify(result)); } catch { /* Storage can be disabled. */ }
      setSettings(value => value && { ...value, linkActive: true, linkKey: result.linkKey });
      setNotice('Đã tạo link trình chiếu. Sao chép link để mở trên thiết bị chiếu.');
    });
  }

  function revoke() {
    if (!window.confirm('Thu hồi đường dẫn đang dùng để trình chiếu?')) return;
    void run('owner-revoke', {}, () => {
      setPath('');
      try { sessionStorage.removeItem(storageKey); } catch { /* Storage can be disabled. */ }
      setSettings(value => value && { ...value, linkActive: false, linkKey: undefined });
      setNotice('Đã thu hồi link trình chiếu.');
    });
  }

  function moderate(wish: ReviewableGiftWish, approved: boolean) {
    const legacy = approved && wish.consent === null;
    if (legacy && !window.confirm('Xác nhận khách đã đồng ý cho trình chiếu tên và lời chúc này?')) return;
    void run('owner-moderate', { wishId: wish.id, state: approved ? 'approved' : 'hidden', confirmedConsent: legacy }, () => {
      setRevision(value => value + 1);
      setNotice(approved ? 'Đã duyệt lời chúc để trình chiếu.' : 'Đã ẩn lời chúc khỏi màn chiếu.');
    });
  }

  const url = path ? new URL(path, window.location.origin).href : '';
  const group = weddingGiftGroups[0];
  const guestUrl = settings?.enabled && settings.guestSlug
    ? new URL(guestGiftPath(settings.guestSlug), window.location.origin).href : '';
  const printable = useMemo(() => guestUrl ? printableGiftQr(guestUrl) : '', [guestUrl]);
  return <section className="wg-center" id="gift-center" aria-labelledby="wg-center-title">
    <header className="wg-center__title"><Gift aria-hidden="true"/><div><h2 id="wg-center-title">Quà cưới</h2><p>Những món quà dành cho ngày vui của hai bạn.</p></div></header>
    {settings?.enabled && <details className="wg-letter">
      <summary><HeartHandshake size={18} aria-hidden="true"/> Quà từ chúng mình</summary>
      <p>{settings.letter}</p>
    </details>}
    {error && <p className="wg-error" role="alert">{error}</p>}
    {notice && <p className="wg-notice" role="status">{notice}</p>}
    {!settings && !error && <p role="status">Đang tải quà cưới…</p>}
    {settings && !settings.enabled && <p>Live Board chưa được cấp cho thiệp này hoặc đã hết hạn.</p>}
    {settings?.enabled && <div className="wg-center__box">
      <header><MonitorPlay aria-hidden="true"/><div><h3>{group.name}</h3><p>{group.description}</p></div></header>
      <div className="wg-actions">
        {url && <a className="wg-primary" href={path} target="_blank" rel="noreferrer">Mở màn chiếu <MonitorPlay size={17}/></a>}
        {url && <button type="button" onClick={() => void Promise.resolve().then(() => navigator.clipboard.writeText(url)).then(() => setNotice('Đã sao chép link.')).catch(() => setNotice('Hãy chọn và sao chép link trong ô bên dưới.'))}><Copy size={16}/> Sao chép link</button>}
        <button className={url ? '' : 'wg-primary'} type="button" onClick={createLink} disabled={busy}>{settings.linkActive ? 'Tạo link mới' : 'Tạo link trình chiếu'}</button>
        {settings.linkActive && <button type="button" disabled={busy} onClick={revoke}>Thu hồi link</button>}
      </div>
      {url && <input className="wg-link" value={url} readOnly aria-label="Đường dẫn trình chiếu" onFocus={event => event.currentTarget.select()}/>}
      {settings.linkActive && !url && <p>Link đang hoạt động. Nếu cần tạo link khác, màn chiếu dùng link cũ sẽ dừng.</p>}

      {guestUrl && <details className="wg-letter wg-guest-qr">
        <summary>Mã QR gửi lời chúc</summary>
        <div><GiftQr url={guestUrl}/><div className="wg-actions">
          <a className="wg-secondary" href={guestUrl} target="_blank" rel="noreferrer">Mở trang gửi lời chúc</a>
          <a className="wg-secondary" href={printable} download="ma-qr-loi-chuc.svg">Tải mã QR để in</a>
        </div></div>
      </details>}
      <div className="wg-review">
        <div className="wg-review__top">
          <div><h3>Duyệt lời chúc</h3><p>Chỉ lời chúc đã duyệt được đưa lên màn chiếu.</p></div>
          <div className="wg-actions"><button type="button" disabled={busy} onClick={() => { setError(''); setRevision(value => value + 1); }}>Làm mới</button>
          <select aria-label="Trạng thái lời chúc" value={filter} onChange={event => { setError(''); setReview(null); setFilter(event.target.value as Filter); setOffset(0); }}>
            <option value="all">Tất cả</option>
            {Object.entries(states).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select></div>
        </div>
        {!review && !error && <p role="status">Đang tải lời chúc…</p>}
        {review?.wishes.length === 0 && <p>Chưa có lời chúc ở trạng thái này.</p>}
        <ul className="wg-review__list">
          {review?.wishes.map(wish => <li key={wish.id}>
            <div><strong>{wish.name}</strong><p>{wish.message}</p>
              <small>{states[wish.state]} · {wish.consent === null ? 'Chưa ghi nhận đồng ý' : wish.consent ? 'Đã đồng ý trình chiếu' : 'Khách không chọn trình chiếu'}</small>
            </div>
            <div className="wg-actions">
              {wish.state !== 'approved' && wish.consent !== false && <button type="button" disabled={busy} onClick={() => moderate(wish, true)}><Check size={15}/> Duyệt</button>}
              {wish.state !== 'hidden' && <button type="button" disabled={busy} onClick={() => moderate(wish, false)}>Ẩn</button>}
            </div>
          </li>)}
        </ul>
        {(offset > 0 || review?.hasMore) && <div className="wg-actions">
          <button type="button" disabled={!offset || busy} onClick={() => { setReview(null); setOffset(value => value - 25); }}>Trang trước</button>
          <button type="button" disabled={!review?.hasMore || busy} onClick={() => { setReview(null); setOffset(value => value + 25); }}>Trang sau</button>
        </div>}
      </div>
    </div>}
  </section>;
}
