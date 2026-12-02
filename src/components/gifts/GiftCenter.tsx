import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Copy, Gift, HeartHandshake, MonitorPlay } from 'lucide-react';
import { giftGuidePath, weddingGiftGroups, type LiveGiftSettings, type ReviewableGiftWish } from '../../data/weddingGifts';
import { MemoriesOwner } from './MemoriesOwner';
import type { MemoryFeatures } from './memoriesClient';
import { GiftQr, printableGiftQr } from './GiftQr';
import { giftError, guestGiftPath, requestGift } from './giftClient';
import './weddingGifts.css';

type Filter = 'all' | ReviewableGiftWish['state'];
const states: Record<ReviewableGiftWish['state'], string> = { pending: 'Chờ duyệt', approved: 'Đã duyệt', hidden: 'Đã ẩn' };
type OwnerGiftSettings = LiveGiftSettings & { guestSlug?: string; linkKey?: string; memories?: MemoryFeatures; memoriesSlug?: string };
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
  const [selected, setSelected] = useState<string[]>([]);
  const selectAll = useRef<HTMLInputElement>(null);
  const visibleWishes = review?.wishes ?? [];
  const selectedWishes = visibleWishes.filter(wish => selected.includes(wish.id));
  const allSelected = visibleWishes.length > 0 && selectedWishes.length === visibleWishes.length;

  useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = selectedWishes.length > 0 && !allSelected;
  }, [selectedWishes.length, allSelected]);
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

  function setAutoApprove(value: boolean) {
    void run<{ autoApprove: boolean }>('owner-auto-approve', { enabled: value }, result => {
      setSettings(current => current && { ...current, autoApprove: result.autoApprove });
      setNotice(result.autoApprove ? 'Đã bật tự động duyệt lời chúc mới gửi qua QR.' : 'Đã tắt tự động duyệt.');
    });
  }

  function moderate(wishes: ReviewableGiftWish[], approve: boolean) {
    const eligible = wishes.filter(wish => approve
      ? wish.state !== 'approved' && wish.consent !== false : wish.state !== 'hidden');
    if (!eligible.length) return;
    void run<{ updated: number; skipped: number }>('owner-moderate', {
      wishIds: eligible.map(wish => wish.id), state: approve ? 'approved' : 'hidden',
      confirmedConsent: approve && eligible.some(wish => wish.consent === null),
    }, result => {
      setSelected([]);
      setRevision(value => value + 1);
      const skipped = wishes.length - eligible.length + result.skipped;
      setNotice(`${approve ? 'Đã duyệt' : 'Đã ẩn'} ${result.updated} lời chúc.${skipped ? ` Bỏ qua ${skipped} mục không cần hoặc không đủ điều kiện cập nhật.` : ''}`);
    });
  }

  function changePage(page: number) {
    setSelected([]);
    setReview(null);
    setOffset(page);
  }

  const url = path ? new URL(path, window.location.origin).href : '';
  const group = weddingGiftGroups[0];
  const guestUrl = settings?.enabled && settings.guestSlug
    ? new URL(guestGiftPath(settings.guestSlug), window.location.origin).href : '';
  const printable = useMemo(() => guestUrl ? printableGiftQr(guestUrl) : '', [guestUrl]);
  return <section className="wg-center" id="gift-center" aria-labelledby="wg-center-title">
    <header className="wg-center__title"><Gift aria-hidden="true"/><div><h2 id="wg-center-title">Quà cưới</h2><p>Những món quà dành cho ngày vui của hai bạn.</p></div></header>
    <div className="wg-actions"><a className="wg-secondary" href={giftGuidePath} target="_blank" rel="noreferrer" aria-label="Hướng dẫn sử dụng quà cưới (mở tab mới)"><BookOpen size={16} aria-hidden="true"/> Hướng dẫn sử dụng quà cưới</a></div>
    {settings?.enabled && <details className="wg-letter">
      <summary><HeartHandshake size={18} aria-hidden="true"/> Quà từ chúng mình</summary>
      <p>{settings.letter}</p>
    </details>}
    {error && <p className="wg-error" role="alert">{error}</p>}
    {notice && <p className="wg-notice" role="status">{notice}</p>}
    {!settings && !error && <p role="status">Đang tải quà cưới…</p>}
    {settings && !settings.enabled && !settings.memoriesSlug && <p>Quà cưới chưa được cấp cho thiệp này hoặc đã hết hạn.</p>}
    {settings?.memories && settings.memoriesSlug && <MemoriesOwner slug={settings.memoriesSlug} features={settings.memories} token={token} ownerProof={ownerProof}/>}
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
          <select aria-label="Trạng thái lời chúc" value={filter} onChange={event => { setError(''); setFilter(event.target.value as Filter); changePage(0); }}>
            <option value="all">Tất cả</option>
            {Object.entries(states).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select></div>
        </div>
        <div className="wg-review__auto">
          <label className="wg-review__check">
            <input type="checkbox" checked={settings.autoApprove} disabled={busy || !settings.autoApproveAvailable}
              aria-describedby="wg-auto-help" onChange={event => setAutoApprove(event.target.checked)}/>
            <strong>Tự động duyệt</strong>
          </label>
          <p id="wg-auto-help">{settings.autoApproveAvailable
            ? 'Áp dụng cho lời chúc mới qua QR Live Board khi khách chọn đồng ý trình chiếu. Lời chúc cũ giữ trạng thái hiện tại.'
            : 'Cần chạy migration Live Board mới để sử dụng mục này.'}</p>
        </div>
        <p className="wg-review__hint">Với lời chúc cũ chưa ghi nhận đồng ý, chỉ bấm Duyệt khi khách đã đồng ý cho trình chiếu.</p>
        {visibleWishes.length > 0 && <div className="wg-review__bulk">
          <label className="wg-review__check"><input ref={selectAll} type="checkbox" checked={allSelected} disabled={busy}
            onChange={event => setSelected(event.target.checked ? visibleWishes.map(wish => wish.id) : [])}/> Chọn cả trang</label>
          <div className="wg-actions">
            <span>{selectedWishes.length} đã chọn</span>
            <button type="button" disabled={busy || !selectedWishes.some(wish => wish.state !== 'approved' && wish.consent !== false)}
              onClick={() => moderate(selectedWishes, true)}><Check size={15} aria-hidden="true"/> Duyệt đã chọn</button>
            <button type="button" disabled={busy || !selectedWishes.some(wish => wish.state !== 'hidden')}
              onClick={() => moderate(selectedWishes, false)}>Ẩn đã chọn</button>
          </div>
        </div>}
        {!review && !error && <p role="status">Đang tải lời chúc…</p>}
        {review?.wishes.length === 0 && <p>Chưa có lời chúc ở trạng thái này.</p>}
        <ul className="wg-review__list">
          {review?.wishes.map(wish => <li key={wish.id}>
            <input type="checkbox" className="wg-review__wish-checkbox" aria-label={`Chọn lời chúc của ${wish.name}`}
              checked={selected.includes(wish.id)} disabled={busy} onChange={event => {
                const checked = event.target.checked;
                setSelected(previous => checked ? [...previous, wish.id] : previous.filter(id => id !== wish.id));
              }}/>
            <div><strong>{wish.name}</strong><p>{wish.message}</p>
              <small>{states[wish.state]} · {wish.consent === null ? 'Chưa ghi nhận đồng ý' : wish.consent ? 'Đã đồng ý trình chiếu' : 'Khách không chọn trình chiếu'}</small>
            </div>
            <div className="wg-actions">
              {wish.state !== 'approved' && wish.consent !== false && <button type="button" disabled={busy} onClick={() => moderate([wish], true)}><Check size={15}/> Duyệt</button>}
              {wish.state !== 'hidden' && <button type="button" disabled={busy} onClick={() => moderate([wish], false)}>Ẩn</button>}
            </div>
          </li>)}
        </ul>
        {(offset > 0 || review?.hasMore) && <div className="wg-actions">
          <button type="button" disabled={!offset || busy} onClick={() => changePage(offset - 25)}>Trang trước</button>
          <button type="button" disabled={!review?.hasMore || busy} onClick={() => changePage(offset + 25)}>Trang sau</button>
        </div>}
      </div>
    </div>}
  </section>;
}
