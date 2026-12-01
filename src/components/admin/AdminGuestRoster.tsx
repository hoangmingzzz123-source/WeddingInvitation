import { useState } from 'react';
import { Users, Plus, RefreshCw, Save } from 'lucide-react';
import type { AdminSession, InvitationStudioConfig } from '../../types/admin';
import { readAdminSession, refreshAdminSession } from '../../lib/supabaseRest';
import { mediaRequest } from '../../lib/customerPhotoUpload';
import { parseGuestRows } from '../../utils/guestImport';
import { PublishedGuestLinks, type GuestRoster, type ManagedGuest } from './PublishedGuestLinks';

type Guest = InvitationStudioConfig['guests'][number];
type DraftGuest = Omit<Guest, 'id'> & { id?: string; key: string };
const draftFrom = (g: ManagedGuest): DraftGuest => ({ id:g.id, key:g.id, name:g.name, greeting:g.greeting, side:g.side, group:g.group, revoked:g.revoked });
const fresh = (g: Omit<Guest,'id'>): DraftGuest => ({...g,key:crypto.randomUUID()});

export function AdminGuestRoster({ demoId, customerId, session, baseUrl, disabled, onSaved }: {
  demoId:string; customerId:string; session:AdminSession; baseUrl:string; disabled:boolean;
  onSaved:(result:GuestRoster, previousUpdatedAt:string)=>void;
}) {
  const [result,setResult] = useState<GuestRoster>();
  const [draft,setDraft] = useState<DraftGuest[]>([]);
  const [editing,setEditing] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [paste,setPaste] = useState('');
  const [editQuery,setEditQuery] = useState('');
  const call = async (save = false) => {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const activeSession = await refreshAdminSession(readAdminSession() ?? session);
      const updated = await mediaRequest<GuestRoster>(save?'save-invitation-guests-admin':'invitation-guests-admin', {
        demoId,customerId,...(save?{expectedUpdatedAt:result?.updatedAt,guests:draft.map(({key,...g})=>g)}:{})
      },activeSession.accessToken);
      setResult(updated); setDraft(updated.guests.map(draftFrom)); setEditing(false); setPaste('');
      if (save && result) { onSaved(updated,result.updatedAt); setNotice('Đã lưu danh sách. Link đã cấp và RSVP cũ được giữ nguyên; link thu hồi không thể mở lại cho đến khi khôi phục.'); }
    } catch (e) { setError(e instanceof Error?e.message:'Không thể tải danh sách.'); }
    finally { setBusy(false); }
  };
  const patch = (key:string,changes:Partial<DraftGuest>) => setDraft(rows=>rows.map(row=>row.key===key?{...row,...changes}:row));
  const importRows = () => {
    setError('');
    try {
      const imported=parseGuestRows(paste);
      if (!imported.length) throw new Error('Chưa tìm thấy tên khách trong danh sách.');
      if (draft.length+imported.length>250) throw new Error('Tối đa 250 khách, bao gồm cả link đã thu hồi.');
      setDraft(rows=>[...rows,...imported.map(fresh)]); setPaste(''); setEditQuery('');
    } catch(e) { setError(e instanceof Error?e.message:'Không đọc được danh sách.'); }
  };
  return <details className="mp-admin-guest-roster mp-guest-links" onToggle={e=>{if(e.currentTarget.open&&!editing&&!busy)void call();}}>
    <summary><Users size={17}/> Quản lý khách mời & link riêng</summary>
    <p>Thêm khách, nhập danh sách Excel/CSV, sửa lời mời hoặc thu hồi link sau khi bàn giao. Mã khách chỉ được tạo khi lưu.</p>
    {disabled && <p role="status">Đóng Studio hoặc đợi thao tác đang chạy kết thúc trước khi lưu danh sách.</p>}
    <div className="mp-guest-actions">
      <button type="button" disabled={busy} onClick={()=>{if(!editing||window.confirm('Bỏ các chỉnh sửa chưa lưu và tải lại danh sách?'))void call();}}><RefreshCw size={15}/> {busy?'Đang xử lý…':'Tải lại'}</button>
      {result&&!editing&&<button type="button" disabled={disabled||busy||!!result.invalidCount} onClick={()=>{setDraft(result.guests.map(draftFrom));setEditing(true);setNotice('');}}><Plus size={15}/> Thêm / chỉnh sửa khách</button>}
    </div>
    {result?.invalidCount? <p role="alert">Danh sách cũ có {result.invalidCount} dòng không hợp lệ. Không lưu đè để tránh mất link. Liên hệ quản trị dữ liệu.</p>:null}
    {editing&&result?<fieldset className="mp-roster-edit" disabled={busy||disabled}>
      <legend>Danh sách chỉnh sửa · {draft.length}/250</legend>
      <p>Khách trùng tên được phép có link riêng. Thu hồi giữ lịch sử RSVP; không xóa khách đã nhận link.</p>
      <div className="mp-import-guests">
        <label>Dán Excel/CSV (Tên khách, Nhóm, Nhà trai/nhà gái)<textarea rows={4} value={paste} onChange={e=>setPaste(e.target.value)} placeholder={'Họ tên\tNhóm\tBên\nChị Lan\tBạn bè\tNhà gái'}/></label>
        <button type="button" disabled={!paste.trim()} onClick={importRows}>Nhập danh sách</button>
      </div>
      <div className="mp-guest-actions"><input aria-label="Tìm khách để sửa" placeholder="Tìm khách để sửa" value={editQuery} onChange={e=>setEditQuery(e.target.value)}/>
        <button type="button" disabled={draft.length>=250} onClick={()=>{setDraft(rows=>[...rows,fresh({name:'',greeting:'friendly'})]);setEditQuery('');}}><Plus size={15}/> Thêm một khách</button>
      </div>
      <div className="mp-roster-rows">{draft.filter(g=>[g.name,g.group??''].join(' ').toLocaleLowerCase('vi').includes(editQuery.toLocaleLowerCase('vi'))).map(g=><div className="mp-roster-row" key={g.key}>
        <label>Họ tên<input maxLength={80} required value={g.name} onChange={e=>patch(g.key,{name:e.target.value})}/></label>
        <label>Nhóm<input maxLength={60} value={g.group??''} onChange={e=>patch(g.key,{group:e.target.value})} placeholder="Bạn bè, đồng nghiệp…"/></label>
        <label>Bên gia đình<select value={g.side??''} onChange={e=>patch(g.key,{side:e.target.value==='bride'?'bride':e.target.value==='groom'?'groom':undefined})}><option value="">Chung</option><option value="bride">Nhà gái</option><option value="groom">Nhà trai</option></select></label>
        <label>Lời chào<select value={g.greeting} onChange={e=>patch(g.key,{greeting:e.target.value==='formal'?'formal':'friendly'})}><option value="friendly">Thân mời</option><option value="formal">Trân trọng kính mời</option></select></label>
        {g.id?<button type="button" className={g.revoked?'':'mp-roster-revoke'} onClick={()=>patch(g.key,{revoked:!g.revoked})}>{g.revoked?'Khôi phục link':'Thu hồi link'}</button>:<button type="button" onClick={()=>setDraft(rows=>rows.filter(row=>row.key!==g.key))}>Bỏ khách mới</button>}
        <small>{g.id?(g.revoked?'Đã chọn thu hồi':'Giữ mã khách hiện tại'):'Mã mới khi lưu'}</small>
      </div>)}</div>
      <div className="mp-guest-actions"><button type="button" disabled={draft.some(g=>!g.name.trim())} onClick={()=>void call(true)}><Save size={15}/> Lưu & tạo link</button>
        <button type="button" onClick={()=>{setEditing(false);setDraft(result.guests.map(draftFrom));setPaste('');setError('');}}>Hủy chỉnh sửa</button></div>
    </fieldset>:result?<PublishedGuestLinks baseUrl={baseUrl} guests={result.guests} active={result.active} showStatus embedded/>:null}
    {error&&<p role="alert" className="mp-roster-error">{error}</p>}
    {notice&&<p role="status">{notice}</p>}
  </details>;
}
