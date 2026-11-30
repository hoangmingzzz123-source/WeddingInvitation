import { useState } from 'react';
import { Clipboard, ExternalLink, Download, Users } from 'lucide-react';
import type { InvitationStudioConfig } from '../../types/admin';
import { downloadReport } from '../../utils/financeExport';

type ManagedGuest = InvitationStudioConfig['guests'][number] & {attending?:'yes'|'no';guestCount?:number};
export function PublishedGuestLinks({ baseUrl, guests, owner = false }: {baseUrl:string; guests: ManagedGuest[]; owner?:boolean}) {
  const [notice,setNotice]=useState('');
  const [query,setQuery]=useState('');
  const [responseFilter,setResponseFilter]=useState<'all'|'waiting'|'yes'|'no'>('all');
  const list = guests.filter(g=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(g.id) && g.name.trim());
  const link = (guest: InvitationStudioConfig['guests'][number]) => {
    const url=new URL(baseUrl);
    url.searchParams.set('guest',guest.id);
    if(guest.side)url.searchParams.set('side',guest.side);
    return url.href;
  };
  const rows=list.filter(g=>[g.name,g.group??''].join(' ').toLocaleLowerCase('vi').includes(query.toLocaleLowerCase('vi')) && (responseFilter==='all'||(responseFilter==='waiting'?!g.attending:g.attending===responseFilter)));
  const copy=async(value:string)=>{try{await navigator.clipboard.writeText(value);setNotice('Đã sao chép. Chỉ gửi cho đúng khách mời.');}catch{window.prompt('Sao chép nội dung:',value);}};
  return <details className="mp-guest-links" open={owner||undefined}><summary><Users size={17}/> Link riêng từng khách · {list.length}</summary>
    <p>Danh sách lấy từ thiệp đã lưu. Chỉ dùng link này cho cô dâu/chú rể và quản trị viên; mỗi khách nhận mã riêng để cập nhật một phản hồi RSVP.</p>
    {!list.length?<p>Chưa có khách mời. Hãy bổ sung danh sách trong Studio hoặc liên hệ đội ngũ hỗ trợ.</p>:<>
      {owner&&<div className="mp-owner-guest-stats"><span><strong>{list.length}</strong> Đã thêm</span><span><strong>{list.filter(g=>g.attending==='yes').length}</strong> Đồng ý</span><span><strong>{list.filter(g=>g.attending==='no').length}</strong> Từ chối</span><span><strong>{list.filter(g=>!g.attending).length}</strong> Chưa hồi đáp qua link riêng</span></div>}
      <div className="mp-guest-actions"><input aria-label="Tìm khách mời" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm tên hoặc nhóm"/>{owner&&<select aria-label="Lọc trạng thái" value={responseFilter} onChange={e=>setResponseFilter(e.target.value as typeof responseFilter)}><option value="all">Tất cả</option><option value="waiting">Chưa hồi đáp riêng</option><option value="yes">Tham dự</option><option value="no">Không tham dự</option></select>}<button type="button" onClick={()=>downloadReport([['Tên khách','Nhóm','Bên gia đình','Hồi đáp link riêng','Số khách','Link riêng'],...list.map(g=>[g.name,g.group??'',g.side==='bride'?'Nhà gái':g.side==='groom'?'Nhà trai':'Chung',g.attending==='yes'?'Có':g.attending==='no'?'Không':'Chưa hồi đáp',g.guestCount??'',link(g)])], 'link-khach-moi','xlsx')}><Download size={15}/> Excel link riêng</button></div>
      <div className="mp-guest-list">{rows.map(g=><article key={g.id}><div><strong>{g.name}</strong><small>{[g.group,g.side==='bride'?'Nhà gái':g.side==='groom'?'Nhà trai':'Chung'].filter(Boolean).join(' · ')}</small>{owner&&<small>{g.attending==='yes'?`✓ Tham dự · ${g.guestCount??1} khách`:g.attending==='no'?'Không tham dự':'Chưa hồi đáp qua link riêng'}</small>}</div><button type="button" onClick={()=>void copy(link(g))}><Clipboard size={14}/> Link</button><button type="button" onClick={()=>void copy(`${g.greeting==='formal'?'Trân trọng kính mời':'Thân mời'} ${g.name} đến chung vui cùng chúng mình!\n${link(g)}`)}>Tin nhắn</button><a href={link(g)} target="_blank" rel="noopener noreferrer" aria-label={`Mở thiệp cho ${g.name}`}><ExternalLink size={14}/></a></article>)}</div>
    </>}
    {notice&&<p role="status">{notice}</p>}
  </details>;
}
