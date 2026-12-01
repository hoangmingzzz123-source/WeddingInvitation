import { useMemo, useState } from 'react';
import { BarChart3, Download, TrendingUp } from 'lucide-react';
import type { CustomerRecord, InvitationDemoRecord } from '../../types/admin';
import { weddingTemplates } from '../../data/templates';
import { downloadReport } from '../../utils/financeExport';

const knownSource:Record<string,string>={facebook:'Facebook',zalo:'Zalo',google:'Google',tiktok:'TikTok',youtube:'YouTube',instagram:'Instagram',direct:'Trực tiếp',referral:'Giới thiệu / liên kết','website-form':'Form website',admin:'Nhập thủ công'};
export function MarketingInsights({customers,demos=[]}:{customers:CustomerRecord[];demos?:InvitationDemoRecord[]}) {
  const [month,setMonth]=useState('');
  const rows=useMemo(()=>customers.filter(c=>!month||c.createdAt.startsWith(month)),[customers,month]);
  const rowIds=new Set(rows.map(row=>row.id));
  const withDemo=new Set(demos.filter(demo=>rowIds.has(demo.customerId)).map(demo=>demo.customerId)).size;
  const confirmed=rows.filter(c=>['confirmed','completed'].includes(c.status)).length;
  const completed=rows.filter(c=>c.status==='completed').length;
  const sources=useMemo(()=>{const counts=new Map<string,{total:number;confirmed:number}>();for(const c of rows){const source=knownSource[c.source]??(c.source?.trim()?'Khác':'Chưa rõ');const item=counts.get(source)??{total:0,confirmed:0};item.total++;if(['confirmed','completed'].includes(c.status))item.confirmed++;counts.set(source,item)}return [...counts].sort((a,b)=>b[1].total-a[1].total)},[rows]);
  const templates=useMemo(()=>{const counts=new Map<string,{total:number;confirmed:number}>();for(const c of rows){const name=weddingTemplates.find(t=>t.id===c.selectedTemplateId)?.name??(c.selectedTemplateId?'Mẫu riêng / khác':'Chưa chọn mẫu');const item=counts.get(name)??{total:0,confirmed:0};item.total++;if(['confirmed','completed'].includes(c.status))item.confirmed++;counts.set(name,item)}return [...counts].sort((a,b)=>b[1].confirmed-a[1].confirmed||b[1].total-a[1].total)},[rows]);
  const exportRows=()=>downloadReport([['Báo cáo khách hàng theo thời điểm tạo hồ sơ',month||'Tất cả'],['Yêu cầu',rows.length],['Hồ sơ có demo đã lưu',withDemo],['Đã xác nhận/bàn giao',confirmed],['Đã bàn giao',completed],[],['Nguồn','Yêu cầu','Đã xác nhận'],...sources.map(([n,x])=>[n,x.total,x.confirmed]),[],['Mẫu','Yêu cầu','Đã xác nhận'],...templates.map(([n,x])=>[n,x.total,x.confirmed])],'marketing-wedding-mp','xlsx');
  return <section className="mp-marketing-insights" aria-labelledby="mp-insights-title"><header><div><small><TrendingUp size={15}/> STUDIO · MARKETING</small><h2 id="mp-insights-title">Hiệu quả tiếp nhận khách hàng</h2><p>Thống kê từ hồ sơ thực tế trong CRM; không phải số lượt xem website.</p></div><div><label>Tháng tạo hồ sơ <input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label><button type="button" onClick={()=>setMonth('')}>Tất cả</button><button type="button" onClick={exportRows}><Download size={15}/> Excel</button></div></header>
    <div className="mp-insight-metrics"><article><span>Yêu cầu mới</span><strong>{rows.length}</strong></article><article><span>Đã xác nhận</span><strong>{confirmed}</strong></article><article><span>Tỷ lệ xác nhận</span><strong>{rows.length?Math.round(confirmed/rows.length*100)+'%':'—'}</strong></article><article><span>Đã bàn giao</span><strong>{completed}</strong></article></div>
    <div className="mp-insight-grid">{([{title:'Nguồn khách hàng',data:sources},{title:'Mẫu được chọn nhiều',data:templates}] as const).map(item=><article key={item.title}><h3><BarChart3 size={18}/> {item.title}</h3>{item.data.length?<ul>{item.data.slice(0,8).map(([name,value])=><li key={name}><span>{name}</span><div className="mp-insight-bar" aria-hidden="true"><i style={{width:`${value.total/Math.max(1,rows.length)*100}%`}}/></div><small>{value.total} yêu cầu · {value.confirmed} đã xác nhận</small></li>)}</ul>:<p>Chưa có hồ sơ trong khoảng thời gian này.</p>}</article>)}</div>
    <p>Hồ sơ đã có demo lưu: <strong>{withDemo} / {rows.length}</strong>. Lượt xem mẫu, tạo demo và gửi yêu cầu trên website chỉ tổng hợp được khi đã cấu hình hệ thống phân tích sự kiện.</p>
    <small>Nguồn của yêu cầu mới được ghi theo UTM đã nhận diện hoặc truy cập trực tiếp; hồ sơ cũ giữ nguyên nguồn đã lưu.</small>
  </section>;
}
