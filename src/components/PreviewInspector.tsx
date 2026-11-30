import { useState, type ReactNode, type MouseEvent } from 'react';
import { Check, Pencil, Eye, ImagePlus, X } from 'lucide-react';

export type PreviewField = 'brideName' | 'groomName' | 'weddingDate' | 'weddingTime' | 'venue' | 'address' | 'message' | 'theme' | 'fontStyle';
export type PreviewPatch = Partial<Record<PreviewField, string>>;
export const previewFields: readonly PreviewField[] = ['brideName','groomName','weddingDate','weddingTime','venue','address','message','theme','fontStyle'];
type Section = 'couple' | 'event' | 'story' | 'venue' | 'photos' | 'design';
const tabs: {id: Section; title:string; target:string; fields:PreviewField[]}[] = [
  {id:'couple',title:'Tên đôi bạn',target:'trang-chu',fields:['brideName','groomName']},
  {id:'event',title:'Ngày & giờ',target:'su-kien',fields:['weddingDate','weddingTime']},
  {id:'story',title:'Lời mời',target:'cau-chuyen',fields:['message']},
  {id:'venue',title:'Địa điểm',target:'dia-diem',fields:['venue','address']},
  {id:'photos',title:'Ảnh',target:'album',fields:[]},
  {id:'design',title:'Thiết kế',target:'trang-chu',fields:['theme','fontStyle']},
];
const fieldLabels:Record<PreviewField,string>={brideName:'Tên cô dâu',groomName:'Tên chú rể',weddingDate:'Ngày cưới',weddingTime:'Giờ đón khách',venue:'Tên địa điểm',address:'Địa chỉ',message:'Lời mời / câu chuyện',theme:'Bảng màu',fontStyle:'Kiểu chữ'};
const themeOptions=[['template','Nguyên bản'],['champagne','Champagne'],['blush','Blush Rose'],['emerald','Emerald']];
const fontOptions=[['template','Nguyên bản'],['editorial','Editorial'],['modern','Hiện đại'],['classic','Cổ điển']];
export function PreviewInspector({values,onCommit,children,photoTools,allowFont=true,customFrame=false}:{values:PreviewPatch;onCommit:(patch:PreviewPatch)=>void;children:ReactNode;photoTools:ReactNode;allowFont?:boolean;customFrame?:boolean}){
  const [editing,setEditing]=useState(true);
  const [active,setActive]=useState<Section|null>(null);
  const [patch,setPatch]=useState<PreviewPatch>({});
  const [notice,setNotice]=useState('');
  const current=tabs.find(t=>t.id===active);
  const open=(id:Section)=>{const tab=tabs.find(t=>t.id===id)!;setActive(id);setPatch(Object.fromEntries(tab.fields.map(key=>[key,values[key]??''])));setNotice('');};
  const jump=(id:Section)=>{open(id);const target=tabs.find(t=>t.id===id)?.target; if(target)document.getElementById(target)?.scrollIntoView({block:'start',behavior:'instant'});};
  const selectOnPreview=(event:MouseEvent<HTMLDivElement>)=>{
    if(!editing||customFrame||!(event.target instanceof Element))return;
    const elem=event.target;
    const section=elem.closest('section[id]');
    if(!section)return;
    if(elem.closest('a,input,textarea,select,label,button') && !elem.matches('img'))return;
    if(elem.matches('img')||elem.closest('.collection-cover__photo,.signature-story__photo')){event.preventDefault();event.stopPropagation();open('photos');return;}
    const id=section.id;
    const selected=id==='trang-chu'?(elem.closest('time,.collection-cover__date')?'event':'couple'):id==='su-kien'?'event':id==='cau-chuyen'?'story':id==='dia-diem'?'venue':id==='album'?'photos':null;
    if(selected && elem.closest('h1,h2,h3,p,time,.collection-cover__date')){event.preventDefault();event.stopPropagation();open(selected);}
  };
  return <div className={`preview-inspector ${editing?'is-editing':''}`}>
    <div className="preview-inspector__bar"><div><strong><Pencil size={15}/> Chỉnh trực tiếp</strong><small>{customFrame?'Chỉnh nội dung qua bảng điều khiển':'Chạm tên, ngày, lời mời hoặc ảnh trên thiệp'}</small></div><button type="button" aria-pressed={!editing} onClick={()=>{setEditing(v=>!v);setActive(null)}}><Eye size={15}/>{editing?'Xem như khách':'Bật chỉnh sửa'}</button></div>
    {editing&&<div className="preview-inspector__tabs" aria-label="Chỉnh từng phần">{tabs.map(tab=><button type="button" key={tab.id} aria-pressed={active===tab.id} onClick={()=>jump(tab.id)}>{tab.title}</button>)}</div>}
    {editing&&current&&<div className="preview-inspector__panel"><header><strong><Pencil size={14}/> {current.title}</strong><button type="button" aria-label="Đóng bảng chỉnh sửa" onClick={()=>setActive(null)}><X size={18}/></button></header>
      {active==='photos'?<div className="preview-inspector__photo"><ImagePlus size={18}/>{photoTools}</div>:<form onSubmit={e=>{e.preventDefault();const sanitized={...patch};if(!allowFont)delete sanitized.fontStyle;onCommit(sanitized);setActive(null);setNotice('Đã cập nhật bản xem trước')}}>
        {current.fields.filter(key=>key!=='fontStyle'||allowFont).map(key=><label key={key}>{fieldLabels[key]}{key==='message'?<textarea rows={3} maxLength={1000} value={patch[key]??''} onChange={e=>setPatch(p=>({...p,[key]:e.target.value}))}/>:key==='theme'||key==='fontStyle'?<select value={patch[key]||'template'} onChange={e=>setPatch(p=>({...p,[key]:e.target.value}))}>{(key==='theme'?themeOptions:fontOptions).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:<input type={key==='weddingDate'?'date':key==='weddingTime'?'time':'text'} value={patch[key]??''} maxLength={key==='address'?300:key==='venue'?180:120} onChange={e=>setPatch(p=>({...p,[key]:e.target.value}))}/>}</label>)}
        <button className="preview-inspector__apply" type="submit"><Check size={16}/> Áp dụng ngay</button>
      </form>}
    </div>}
    {notice&&<p className="preview-inspector__notice" role="status">{notice}</p>}
    <div className="preview-inspector__canvas" onClickCapture={selectOnPreview}>{children}</div>
  </div>;
}
