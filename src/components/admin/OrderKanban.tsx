import { ArrowUpRight, CalendarDays, LayoutGrid } from 'lucide-react';
import { customerStatusLabels, type CustomerRecord, type CustomerStatus } from '../../types/admin';
const stages:CustomerStatus[]=['new','contacted','demo_ready','confirmed','completed'];
export function OrderKanban({customers,onSelect}:{customers:CustomerRecord[];onSelect:(id:string)=>void}) {
  return <details className="mp-order-kanban"><summary><LayoutGrid size={18}/> Bảng tiến độ Kanban · {customers.length} hồ sơ</summary><p>Chọn hồ sơ để mở chi tiết và xác nhận trạng thái ở khu vực khách hàng. Không tự chuyển trạng thái hoặc gửi thông báo.</p><div className="mp-kanban-scroll" role="region" aria-label="Bảng tiến độ, cuộn ngang để xem các cột" tabIndex={0}>{stages.map(stage=>{
    const rows=customers.filter(c=>c.status===stage).sort((a,b)=>(a.weddingDate||'9999').localeCompare(b.weddingDate||'9999'));
    return <section key={stage}><header><strong>{customerStatusLabels[stage]}</strong><span>{rows.length}</span></header><div>{rows.length?rows.map(c=><button key={c.id} type="button" onClick={()=>onSelect(c.id)}><strong>{[c.brideName,c.groomName].filter(Boolean).join(' & ')||c.fullName}</strong><span><CalendarDays size={13}/>{c.weddingDate||'Chưa có ngày cưới'}</span><ArrowUpRight size={14}/></button>):<p>Không có đơn</p>}</div></section>;
  })}</div></details>;
}
