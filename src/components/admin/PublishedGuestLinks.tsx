import { useState } from 'react';
import { Clipboard, ExternalLink, Download, Users } from 'lucide-react';
import type { InvitationStudioConfig } from '../../types/admin';
import { downloadReport } from '../../utils/financeExport';

export type ManagedGuest = InvitationStudioConfig['guests'][number] & { attending?: 'yes' | 'no'; guestCount?: number };
export type GuestRoster = { updatedAt: string; active: boolean; slug: string; invalidCount: number; guests: ManagedGuest[] };
const sideLabel = (g: ManagedGuest) => g.side === 'bride' ? 'Nhà gái' : g.side === 'groom' ? 'Nhà trai' : 'Chung';
const statusLabel = (g: ManagedGuest) => g.revoked ? 'Đã thu hồi' : g.attending === 'yes' ? 'Tham dự' : g.attending === 'no' ? 'Không tham dự' : 'Chưa hồi đáp riêng';

export function PublishedGuestLinks({ baseUrl, guests, owner = false, showStatus = owner, active = true, embedded = false }: {
  baseUrl: string; guests: ManagedGuest[]; owner?: boolean; showStatus?: boolean; active?: boolean; embedded?: boolean;
}) {
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [responseFilter, setResponseFilter] = useState('all');
  const [sideFilter, setSideFilter] = useState('all');
  const list = guests.filter(g => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(g.id) && g.name.trim());
  const live = list.filter(g => !g.revoked);
  const waiting = live.filter(g => !g.attending);
  const link = (guest: ManagedGuest) => {
    const url = new URL(baseUrl);
    url.searchParams.delete('side');
    url.searchParams.set('guest', guest.id);
    return url.href;
  };
  const rows = list.filter(g => [g.name, g.group ?? ''].join(' ').toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))
    && (sideFilter === 'all' || sideFilter === (g.side ?? 'common'))
    && (responseFilter === 'all' || (responseFilter === 'revoked' ? g.revoked : !g.revoked && (responseFilter === 'waiting' ? !g.attending : g.attending === responseFilter))));
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice('Đã sao chép. Chỉ gửi cho đúng khách mời.'); }
    catch { window.prompt('Sao chép nội dung:', value); }
  };
  const message = (g: ManagedGuest, remind = false) => remind
    ? `${g.name} ơi, bạn nhớ phản hồi giúp chúng mình để chuẩn bị tiệc nhé!\n${link(g)}`
    : `${g.greeting === 'formal' ? 'Trân trọng kính mời' : 'Thân mời'} ${g.name} đến chung vui cùng chúng mình!\n${link(g)}`;
  const exportRows = (format: 'xlsx' | 'csv') => downloadReport([
    ['Tên khách', 'Nhóm', 'Bên gia đình', 'Trạng thái link', 'Hồi đáp link riêng', 'Số khách', 'Link riêng'],
    ...rows.map(g => [g.name, g.group ?? '', sideLabel(g), g.revoked ? 'Thu hồi' : active ? 'Hoạt động' : 'Hết hạn',
      g.attending === 'yes' ? 'Có' : g.attending === 'no' ? 'Không' : 'Chưa hồi đáp', g.guestCount ?? '', !g.revoked && active ? link(g) : ''])
  ], 'link-khach-moi', format);
  const content = <>
    <p>Mỗi khách có một mã riêng để mở thiệp có lời mời đích danh và cập nhật một phản hồi RSVP. Chỉ chia sẻ link cho đúng người.</p>
    {!active && <p role="status">Thiệp đã hết hạn. Không xuất hoặc sao chép link đang hết hạn.</p>}
    {!list.length ? <p>Chưa có khách mời. Hãy bổ sung danh sách khách mời.</p> : <>
      {showStatus && <div className="mp-owner-guest-stats">
        <span><strong>{live.length}</strong> Link hoạt động{!active && ' (hết hạn)'}</span>
        <span><strong>{live.filter(g => g.attending === 'yes').length}</strong> Đồng ý</span>
        <span><strong>{live.filter(g => g.attending === 'no').length}</strong> Từ chối</span>
        <span><strong>{waiting.length}</strong> Chưa hồi đáp riêng</span>
        <span><strong>{live.filter(g => g.attending === 'yes').reduce((sum, g) => sum + (g.guestCount ?? 1), 0)}</strong> Người dự kiến</span>
        {list.some(g => g.revoked) && <span><strong>{list.length - live.length}</strong> Thu hồi</span>}
      </div>}
      <div className="mp-guest-actions">
        <input aria-label="Tìm khách mời" value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm tên hoặc nhóm"/>
        <select aria-label="Lọc bên gia đình" value={sideFilter} onChange={e => setSideFilter(e.target.value)}><option value="all">Mọi bên</option><option value="bride">Nhà gái</option><option value="groom">Nhà trai</option><option value="common">Chung</option></select>
        {showStatus && <select aria-label="Lọc trạng thái" value={responseFilter} onChange={e => setResponseFilter(e.target.value)}><option value="all">Tất cả trạng thái</option><option value="waiting">Chưa hồi đáp riêng</option><option value="yes">Tham dự</option><option value="no">Không tham dự</option>{!owner && <option value="revoked">Đã thu hồi</option>}</select>}
        <button type="button" disabled={!rows.length} onClick={() => exportRows('xlsx')}><Download size={15}/> Excel</button>
        <button type="button" disabled={!rows.length} onClick={() => exportRows('csv')}><Download size={15}/> CSV</button>
      </div>
      <p>Hiển thị {rows.length}/{list.length} khách · Xuất theo bộ lọc hiện tại</p>
      <div className="mp-guest-list">{rows.map(g => <article key={g.id}>
        <div><strong>{g.name}</strong><small>{[g.group, sideLabel(g)].filter(Boolean).join(' · ')}</small>
          {showStatus && <small>{statusLabel(g)}{g.attending === 'yes' ? ` · ${g.guestCount ?? 1} khách` : ''}</small>}</div>
        {!g.revoked && active && <>
          <button type="button" onClick={() => void copy(link(g))}><Clipboard size={14}/> Link</button>
          <button type="button" onClick={() => void copy(message(g))}>Tin mời</button>
          {showStatus && !g.attending && <button type="button" onClick={() => void copy(message(g, true))}>Nhắc RSVP</button>}
          <a href={link(g)} target="_blank" rel="noopener noreferrer" aria-label={`Mở thiệp cho ${g.name}`}><ExternalLink size={14}/></a>
        </>}
      </article>)}</div>
      {!rows.length && <p>Không có khách phù hợp với bộ lọc.</p>}
    </>}
    {notice && <p role="status">{notice}</p>}
  </>;
  return embedded ? <div className="mp-guest-links">{content}</div> : <details className="mp-guest-links" open={owner || undefined}><summary><Users size={17}/> Link riêng từng khách · {list.length}</summary>{content}</details>;
}
