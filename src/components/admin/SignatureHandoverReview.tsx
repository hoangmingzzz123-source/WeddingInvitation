import {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {ExternalLink,Image as ImageIcon,Monitor,Smartphone,X} from 'lucide-react';
import {getHandoverChecks,type HandoverCheck} from '../../utils/handoverChecks';
import type {InvitationDemoRecord,InvitationPayload} from '../../types/admin';

function Checklist({items}:{items:HandoverCheck[]}){
  return <ul className="mp-v6-check-list">{items.map(item=><li key={item.id} data-check={item.severity}>
    <span aria-label={item.severity==='ok'?'Đạt':item.severity==='required'?'Cần hoàn thiện':'Xem lại'}>{item.severity==='ok'?'✓':item.severity==='required'?'!':'○'}</span>
    <div><strong>{item.label}</strong>{item.detail&&<small>{item.detail}</small>}</div>
  </li>)}</ul>;
}
export function DraftHandoverSummary({payload}:{payload:InvitationPayload}){
  const items=getHandoverChecks(payload);
  const warnings=items.filter(item=>item.severity!=='ok');
  return <details className="mp-preflight mp-v6-preflight"><summary>Kiểm tra bản đang chỉnh · {warnings.length?warnings.length+' mục cần xem':'Đạt kiểm tra dữ liệu'}</summary><Checklist items={items}/></details>;
}
const screens=[{width:360,label:'Điện thoại nhỏ'},{width:430,label:'Điện thoại lớn'},{width:1024,label:'Desktop'}] as const;
function SafePreview({label,href,width}:{label:string;href:string;width:number}){
  return <article><header><strong>{label}</strong><a href={href} target="_blank" rel="noopener noreferrer" aria-label={'Mở '+label+' ở tab mới'}><ExternalLink size={17}/></a></header>
    <div className="mp-v6-review-frame"><iframe src={href} title={label} loading="lazy" referrerPolicy="no-referrer" width={width} height={650} style={{width}}/></div>
  </article>;
}
type Measurement={label:string;state:'ok'|'review';detail:string};
function measure(url:string,limit:number):Promise<{dimension?:[number,number];ok:boolean}> {
  return new Promise(resolve=>{
    const image=new Image();
    let settled=false;
    const finish=(result:{dimension?:[number,number];ok:boolean})=>{if(settled)return;settled=true;window.clearTimeout(timer);image.onload=null;image.onerror=null;resolve(result)};
    const timer=window.setTimeout(()=>finish({ok:false}),8000);
    image.onload=()=>finish({ok:Math.min(image.naturalWidth,image.naturalHeight)>=limit,dimension:[image.naturalWidth,image.naturalHeight]});
    image.onerror=()=>finish({ok:false});
    image.src=url;
  });
}
export function SignatureHandoverReview({demo,previewUrl,publishedUrl,confirmed,pinnedVersion,photoSources}:{
  demo:InvitationDemoRecord;previewUrl:string;publishedUrl?:string;confirmed:boolean;pinnedVersion?:string;
  photoSources?:ReadonlyMap<string,string>;
}){
  const [width,setWidth]=useState<number>(360);
  const [show,setShow]=useState<'draft'|'public'|'both'>('draft');
  const [open,setOpen]=useState(false);
  const [scanning,setScanning]=useState(false);
  const [measurements,setMeasurements]=useState<Measurement[]>([]);
  const items=getHandoverChecks(demo.payload,{confirmed,published:!!publishedUrl,pinned:!!pinnedVersion});
  const todo=items.filter(item=>item.severity!=='ok');
  const cover=demo.payload.coverUrl?.trim();
  const photos=(demo.payload.photos??[]).map((photo,index)=>({
    label:photo.role==='cover'?'Ảnh bìa':photo.role==='main'?'Ảnh chính':photo.role==='video'?'Ảnh video':`Ảnh album ${index+1}`,
    url:photoSources?.get(photo.photoId)||photo.url,limit:photo.role==='cover'?900:photo.role==='main'?800:640,
  })).filter(photo=>Boolean(photo.url));
  if(!photos.some(photo=>photo.label==='Ảnh bìa')&&cover) photos.unshift({label:'Ảnh bìa',url:cover,limit:900});
  async function scan(){
    if(scanning)return;
    setScanning(true);setMeasurements([]);
    try{
      const output:Measurement[]=[];
      for(let i=0;i<photos.length;i+=4){
        const group=await Promise.all(photos.slice(i,i+4).map(async photo=>{
          const result=await measure(photo.url!,photo.limit);
          const detail=result.dimension?result.dimension.join(' × ')+' px'+(result.ok?'':` · cạnh ngắn dưới ${photo.limit} px`):'Không đọc được kích thước; tải lại preview nếu link ảnh đã hết hạn.';
          return {label:photo.label,state:result.ok?'ok':'review',detail} as Measurement;
        }));
        output.push(...group);
      }
      setMeasurements(output);
    }finally{setScanning(false)}
  }
  return <details className="mp-preflight mp-v6-preflight">
    <summary>Checklist trước bàn giao · {todo.length?todo.length+' mục cần xem':'Đạt kiểm tra dữ liệu'}</summary>
    <Checklist items={items}/>
    <p>Kiểm tra theo đúng phiên bản đã khóa. Đây là rà soát dữ liệu và ảnh được dùng trong thiệp, không phải xác nhận của khách.</p>
    <div className="mp-v6-preflight-actions">
      <button type="button" disabled={scanning||!photos.length} onClick={()=>void scan()}><ImageIcon size={16}/>{scanning?'Đang đo ảnh…':'Kiểm tra kích thước ảnh'}</button>
      <Dialog.Root open={open} onOpenChange={value=>{setOpen(value);if(value)setShow(publishedUrl?'both':'draft')}}>
        <Dialog.Trigger asChild><button type="button"><Monitor size={16}/> Kiểm tra giao diện</button></Dialog.Trigger>
        <Dialog.Portal><Dialog.Overlay className="quick-view-overlay"/><Dialog.Content className="mp-v6-review-dialog">
          <header><div><Dialog.Title>Kiểm tra trước khi bàn giao</Dialog.Title><Dialog.Description>So bản lưu gần nhất với link chính thức bằng các khung trình duyệt thật. Thay đổi chưa lưu không xuất hiện ở đây.</Dialog.Description></div>
            <Dialog.Close asChild><button type="button" aria-label="Đóng kiểm tra giao diện"><X size={20}/></button></Dialog.Close></header>
          <div className="mp-v6-review-toolbar" aria-label="Kích thước màn hình">{screens.map(screen=><button key={screen.width} type="button" aria-pressed={width===screen.width} onClick={()=>setWidth(screen.width)}>
            {screen.width===1024?<Monitor size={16}/>:<Smartphone size={16}/>} {screen.label} · {screen.width}px
          </button>)}</div>
          {publishedUrl&&<div className="mp-v6-review-toolbar" aria-label="Phiên bản hiển thị">
            <button type="button" aria-pressed={show==='draft'} onClick={()=>setShow('draft')}>Bản đã lưu</button>
            <button type="button" aria-pressed={show==='public'} onClick={()=>setShow('public')}>Bản bàn giao</button>
            <button type="button" aria-pressed={show==='both'} onClick={()=>setShow('both')}>So sánh 2 bản</button>
          </div>}
          <div className="mp-v6-review-grid" data-compare={show==='both'}>
            {open&&show!=='public'&&<SafePreview label="Bản xem trước đã lưu" href={previewUrl} width={width}/>}
            {open&&show!=='draft'&&publishedUrl&&<SafePreview label={`Bản bàn giao · ${pinnedVersion||'V1 tương thích'}`} href={publishedUrl} width={width}/>}
          </div>
        </Dialog.Content></Dialog.Portal>
      </Dialog.Root>
    </div>
    {measurements.length>0&&<ul className="mp-v6-check-list" aria-live="polite">{measurements.map((item,i)=><li key={i} data-check={item.state}><span>{item.state==='ok'?'✓':'○'}</span><div><strong>{item.label}</strong><small>{item.detail}</small></div></li>)}</ul>}
  </details>;
}
