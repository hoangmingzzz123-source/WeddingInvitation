import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, BookOpen, Gift, MonitorPlay } from 'lucide-react';
import { defaultGiftLetter, weddingGiftGroups, type GiftInvitation, type LiveGiftSettings } from '../../data/weddingGifts';
import { readAdminSession, refreshAdminSession } from '../../lib/supabaseRest';
import { boothCopyLimits, normalizeBoothCopy, type BoothCopy } from '../../data/boothCopy';
import { BoothFramePreview } from './BoothFramePreview';
import { boothFrameFor, boothLayouts, type BoothLayout } from './boothFrames';
import type { MemoriesInfo, MemoryFeatures } from './memoriesClient';
import { giftError, requestGift } from './giftClient';
import './weddingGifts.css';
import './weddingMemories.css';

interface InvitationOption { demoId: string; slug: string; expiresAt: string | null }
interface AdminGiftConfig extends LiveGiftSettings {
  invitation: GiftInvitation;
  configured: boolean;
  letterOverride: string;
  memories: MemoryFeatures & {
    booth: Pick<MemoriesInfo, 'templateId' | 'names' | 'date' | 'cover'>;
    boothCopy?: BoothCopy;
  };
}

async function adminGift<T>(action: string, body: object, signal?: AbortSignal) {
  const session = readAdminSession();
  if (!session) throw new Error('Đăng nhập quản trị để quản lý quà cưới.');
  const active = await refreshAdminSession(session);
  return requestGift<T>(action, body, { accessToken: active.accessToken, signal });
}

const endOfLocalDate = (value: string) => value ? new Date(value + 'T23:59:59.999+07:00').toISOString() : null;
const emptyBoothCopy = { headline: '', subtitle: '' };
const localDate = (value: string | null) => value ? new Date(Date.parse(value) + 7 * 3600_000).toISOString().slice(0, 10) : '';

export function AdminGiftsLink() {
  if (!readAdminSession()) return null;
  return <div className="wg-admin-shortcut wg-actions">
    <a className="wg-secondary" href="/admin/gifts/guide"><BookOpen size={16} aria-hidden="true"/> Hướng dẫn thiết lập quà cưới</a>
    <a className="wg-secondary" href="/admin/gifts"><Gift size={16} aria-hidden="true"/> Quản lý quà cưới</a>
  </div>;
}

export function AdminGiftsPage() {
  const [list, setList] = useState<{ invitations: InvitationOption[]; hasMore: boolean } | null>(null);
  const [selected, setSelected] = useState('');
  const [config, setConfig] = useState<AdminGiftConfig | null>(null);
  const [search, setSearch] = useState('');
  const [slug, setSlug] = useState('');
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [expires, setExpires] = useState('');
  const [interval, setInterval] = useState(10);
  const [count, setCount] = useState(8);
  const [letter, setLetter] = useState('');
  const [memories, setMemories] = useState<MemoryFeatures>({ memoryWall: false, photoBooth: false });
  const [boothCopy, setBoothCopy] = useState<BoothCopy>(emptyBoothCopy);
  const [boothLayout, setBoothLayout] = useState<BoothLayout>('single');
  const booth = config?.memories?.booth;
  const boothTemplate = booth?.templateId;
  const boothDefaults = useMemo(() => boothTemplate ? boothFrameFor(boothTemplate, 'single', 'signature').signature : undefined, [boothTemplate]);
  const boothPreview = useMemo(() => boothTemplate ? boothFrameFor(boothTemplate, boothLayout, 'signature', boothCopy) : undefined,
    [boothTemplate, boothLayout, boothCopy]);

  useEffect(() => {
    const controller = new AbortController();
    adminGift<{ invitations: InvitationOption[]; hasMore: boolean }>('admin-list', { slug, offset }, controller.signal)
      .then(setList).catch(error => { if (!controller.signal.aborted) setError(giftError(error)); });
    return () => controller.abort();
  }, [slug, offset]);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    adminGift<AdminGiftConfig>('admin-config', { demoId: selected }, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setConfig(result);
      setEnabled(result.configured);
      setExpires(localDate(result.expiresAt));
      setInterval(result.intervalSeconds);
      setCount(Math.min(8, result.maxVisible));
      setLetter(result.letterOverride);
      setMemories({ memoryWall: Boolean(result.memories?.memoryWall), photoBooth: Boolean(result.memories?.photoBooth) });
      const sample = result.memories?.booth;
      const defaults = sample && boothFrameFor(sample.templateId, 'single', 'signature').signature;
      setBoothCopy({
        headline: result.memories?.boothCopy?.headline || defaults?.headline || '',
        subtitle: result.memories?.boothCopy?.subtitle || defaults?.subtitle || '',
      });
      setBoothLayout('single');
    }).catch(error => { if (!controller.signal.aborted) setError(giftError(error)); });
    return () => controller.abort();
  }, [selected]);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!selected || !config || busy) return;
    if (!enabled && config.linkActive && !window.confirm('Tắt quà sẽ dừng màn chiếu đang dùng. Tiếp tục?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await adminGift('admin-save', { demoId: selected, enabled, expiresAt: endOfLocalDate(expires), maxVisible: count, intervalSeconds: interval, letter });
      setConfig({ ...config, configured: enabled, linkActive: enabled && config.linkActive });
      setNotice('Đã lưu cấu hình cho thiệp ' + config.invitation.slug + '.');
    } catch (error) {
      setError(giftError(error));
    } finally {
      setBusy(false);
    }
  }

  async function saveMemories(event: FormEvent) {
    event.preventDefault();
    if (!selected || !config || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const copy = normalizeBoothCopy(boothCopy);
      if (!copy) throw new Error('Kiểm tra lại nội dung và giới hạn chữ trên khung.');
      const override = {
        headline: copy.headline === boothDefaults?.headline ? '' : copy.headline,
        subtitle: copy.subtitle === boothDefaults?.subtitle ? '' : copy.subtitle,
      };
      const updated = await adminGift<MemoryFeatures>('memories-admin-save', { demoId: selected, ...memories, boothCopy: override });
      setMemories(updated);
      setBoothCopy(copy);
      setNotice('Đã lưu Wedding Memories cho thiệp ' + config.invitation.slug + '.');
    } catch (error) {
      setError(giftError(error));
    } finally { setBusy(false); }
  }

  function changePage(nextOffset: number) {
    setError(''); setList(null); setConfig(null); setSelected(''); setOffset(nextOffset);
  }

  return <main className="wg-admin">
    <div className="wg-actions">
      <a href="/admin" className="wg-secondary"><ArrowLeft size={16} aria-hidden="true"/> Quay lại quản trị</a>
      <a href="/admin/gifts/guide" className="wg-secondary"><BookOpen size={16} aria-hidden="true"/> Hướng dẫn thiết lập quà cưới</a>
    </div>
    <header className="wg-center__title"><Gift aria-hidden="true"/><div><h1>Quản lý quà cưới</h1><p>Cấp quyền và cấu hình quà cho từng thiệp đã xuất bản.</p></div></header>
    <div className="wg-admin__catalogue" aria-label="Danh mục quà cưới">
      {weddingGiftGroups.map((group, index) => <article key={group.code}><h2>{group.name}</h2><p>{group.description}</p><small>{index < 2 ? 'Có thể cấp' : 'Giai đoạn tiếp theo'}</small></article>)}
    </div>
    {error && <p className="wg-error" role="alert">{error}</p>}
    {notice && <p className="wg-notice" role="status">{notice}</p>}
    <section className="wg-center__box">
      <h2>Chọn thiệp</h2>
      <form className="wg-actions" onSubmit={event => {
        event.preventDefault();
        const query = search.trim().toLowerCase();
        if (query === slug && !offset) return;
        changePage(0); setSlug(query);
      }}>
        <input aria-label="Tìm theo phần cuối link thiệp" placeholder="Mã ở cuối link thiệp" maxLength={80} value={search} onChange={event => setSearch(event.target.value)} disabled={busy}/>
        <button type="submit" disabled={busy}>Tìm thiệp</button>
      </form>
      <label className="wg-fields">Thiệp đã xuất bản
        <select value={selected} disabled={!list?.invitations.length || busy} onChange={event => {
          setConfig(null); setError(''); setNotice(''); setSelected(event.target.value);
        }}>
          <option value="">{list ? (list.invitations.length ? 'Chọn thiệp' : 'Không có thiệp phù hợp') : 'Đang tải…'}</option>
          {list?.invitations.map(row => <option value={row.demoId} key={row.demoId}>{row.slug}</option>)}
        </select>
      </label>
      {(offset > 0 || list?.hasMore) && <div className="wg-actions">
        <button type="button" disabled={!offset || busy} onClick={() => changePage(offset - 30)}>Trang trước</button>
        <button type="button" disabled={!list?.hasMore || busy} onClick={() => changePage(offset + 30)}>Trang sau</button>
      </div>}
    </section>
    {config && <form className="wg-center__box wg-fields" onSubmit={save}>
      <header><MonitorPlay aria-hidden="true"/><div><h2>Live Board</h2><p>{config.invitation.couple}</p></div></header>
      <fieldset disabled={busy}>
        <label className="wg-checkbox"><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)}/> Cấp Live Board cho thiệp này</label>
        <div className="wg-admin__inputs">
          <label>Hạn dùng theo giờ Việt Nam<input type="date" value={expires} onChange={event => setExpires(event.target.value)}/><small>Để trống để dùng theo hạn của thiệp.</small></label>
          <label>Số lời chúc tối đa cùng lúc<input type="number" min={2} max={8} required value={count} onChange={event => setCount(Number(event.target.value))}/></label>
          <label>Nhịp đưa lời chúc lên (giây)<input type="number" min={6} max={24} required value={interval} onChange={event => setInterval(Number(event.target.value))}/></label>
        </div>
        <small>Màn rộng chiếu tối đa 8 lời chúc. Màn nhỏ và lời chúc dài dùng nhiều không gian hơn cho mỗi bong bóng.</small>
        <label>Thư chúc mừng của đội ngũ<textarea maxLength={1200} rows={4} value={letter} onChange={event => setLetter(event.target.value)} placeholder={defaultGiftLetter}/></label>
      </fieldset>
      <p>Khi cấp quà, chủ thiệp có thể tạo link chiếu từ tab Quà cưới trong link theo dõi riêng.</p>
      <button className="wg-primary" disabled={busy} type="submit">{busy ? 'Đang lưu…' : 'Lưu cấu hình'}</button>
    </form>}
    {config && <form className="wg-center__box wg-fields" onSubmit={saveMemories}>
      <header><Gift aria-hidden="true"/><div><h2>Wedding Memories</h2><p>{config.invitation.couple}</p></div></header>
      <fieldset disabled={busy}>
        <label className="wg-checkbox"><input type="checkbox" checked={memories.photoBooth} onChange={event => setMemories(value => ({ ...value, photoBooth: event.target.checked }))}/> Photo Booth</label>
        <label className="wg-checkbox"><input type="checkbox" checked={memories.memoryWall} onChange={event => setMemories(value => ({ ...value, memoryWall: event.target.checked }))}/> Tường ảnh khách mời</label>
        {booth && boothDefaults && boothPreview && <div className="wg-admin-booth">
          <div className="wg-admin-booth__inputs">
            <h3>Chữ trên khung Riêng mẫu thiệp</h3>
            <label>Dòng đầu khung
              <input maxLength={boothCopyLimits.headline} value={boothCopy.headline} placeholder={boothDefaults.headline}
                onChange={event => setBoothCopy(value => ({ ...value, headline: event.target.value }))}/>
            </label>
            <label>Dòng phụ dưới tên cặp đôi
              <input maxLength={boothCopyLimits.subtitle} value={boothCopy.subtitle} placeholder={boothDefaults.subtitle}
                onChange={event => setBoothCopy(value => ({ ...value, subtitle: event.target.value }))}/>
            </label>
            <small>Để trống từng dòng để dùng chữ mặc định của mẫu. Tên cặp đôi và ngày cưới lấy từ thiệp.</small>
            <div className="wg-actions">
              <button type="button" onClick={() => setBoothCopy({ headline: boothDefaults.headline, subtitle: boothDefaults.subtitle })}>Dùng chữ mặc định</button>
            </div>
            <small>Có thể lưu nội dung khi Photo Booth đang tắt để chuẩn bị bàn giao.</small>
          </div>
          <div className="wg-admin-booth__preview">
            <label>Bố cục xem trước
              <select value={boothLayout} onChange={event => setBoothLayout(event.target.value as BoothLayout)}>
                {Object.entries(boothLayouts).map(([key, layout]) => <option value={key} key={key}>{layout.label}</option>)}
              </select>
            </label>
            <BoothFramePreview frame={boothPreview} names={booth.names} date={booth.date}
              renderSlot={index => booth.cover ? <img src={booth.cover} alt=""/> :
                <span className="wm-camera-placeholder">Ảnh {index + 1}</span>}/>
          </div>
        </div>}
      </fieldset>
      <p>Chủ thiệp lấy QR và duyệt ảnh trong tab Quà cưới của link theo dõi riêng.</p>
      <button className="wg-primary" disabled={busy} type="submit">Lưu Wedding Memories</button>
    </form>}
  </main>;
}
