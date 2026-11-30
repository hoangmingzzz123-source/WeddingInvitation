import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Clipboard, RefreshCw, ShieldCheck } from 'lucide-react';
import { mediaRequest } from '../lib/customerPhotoUpload';
import type { CustomerStatus } from '../types/admin';

const steps: Array<[CustomerStatus, string, string]> = [
  ['new','Đã nhận yêu cầu','Thông tin của bạn đã được gửi đến đội ngũ.'],
  ['contacted','Đang tư vấn','Hai bên trao đổi mẫu, thông tin và phạm vi thiết kế.'],
  ['demo_ready','Đã có bản demo','Đội ngũ sẽ gửi link xem trước để bạn kiểm tra.'],
  ['confirmed','Đã xác nhận','Nội dung và đơn hàng đang được hoàn thiện theo thỏa thuận.'],
  ['completed','Đã bàn giao','Thiệp chính thức đã được bàn giao.'],
];
interface TrackingResult {requestCode:string; orderStatus?: CustomerStatus; updatedAt?:string;}
function readLink(value:string) {
  try {
    const url = new URL(value || window.location.href,window.location.origin);
    if(url.origin!==window.location.origin || url.pathname!=='/tra-cuu')return null;
    const hash=new URLSearchParams(url.hash.slice(1)),id=hash.get('id'),token=hash.get('token');
    return id && token && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) && /^[a-f0-9]{64}$/.test(token) ? {idempotencyKey:id,submissionToken:token} : null;
  } catch {return null;}
}
export function RequestTrackingPage() {
  const [identity,setIdentity]=useState(()=>readLink(window.location.href));
  const [input,setInput]=useState('');
  const [result,setResult]=useState<TrackingResult>();
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [refresh,setRefresh]=useState(0);
  useEffect(()=>{
    if(!identity)return;
    let active=true;
    setBusy(true);setError('');
    mediaRequest<TrackingResult>('status',identity).then(r=>{if(active)setResult(r)}).catch(e=>{if(active){setResult(undefined);setError(e instanceof Error?e.message:'Không thể tải yêu cầu.')}}).finally(()=>{if(active)setBusy(false)});
    return()=>{active=false;};
  },[identity,refresh]);
  const stage=result?.orderStatus?steps.findIndex(([id])=>id===result.orderStatus):-1;
  return <main className="mp-tracking-page"><a className="mp-text-link" href="/"><ArrowLeft size={16}/> Trang chủ</a><section className="mp-tracking-card"><span className="mp-tracking-icon"><ShieldCheck/></span><p>WEDDING MP · YOUR ORDER</p><h1>Tra cứu yêu cầu làm thiệp</h1><p>Chỉ người có link riêng nhận được sau khi gửi yêu cầu mới xem trạng thái. Không cần cung cấp thêm thông tin cá nhân.</p>
    {identity?<>{busy&&<p role="status">Đang kiểm tra tiến độ…</p>}{error&&<p role="alert" className="mp-error">{error}</p>}{result&&<><div className="mp-tracking-reference"><small>MÃ YÊU CẦU</small><strong>{result.requestCode}</strong><span>{result.updatedAt?`Cập nhật: ${new Date(result.updatedAt).toLocaleString('vi-VN')}`:''}</span></div>{stage>=0?<ol className="mp-order-progress">{steps.map(([id,title,description],index)=><li key={id} data-stage={index<stage?'done':index===stage?'current':'pending'}>{index<=stage?<CheckCircle2/>:<Circle/>}<div><strong>{title}</strong><p>{description}</p></div></li>)}</ol>:<p>Yêu cầu chưa hoàn tất bước gửi ảnh.</p>}</>}
      <div className="mp-tracking-tools"><button type="button" disabled={busy} onClick={()=>setRefresh(v=>v+1)}><RefreshCw size={16}/> Làm mới</button><button type="button" onClick={()=>{setIdentity(null);setResult(undefined);setError('');window.history.replaceState({},'','/tra-cuu')}}>Dùng link khác</button></div></>
    :<form onSubmit={e=>{e.preventDefault();const parsed=readLink(input);if(parsed){setIdentity(parsed);setInput('');setError('')}else setError('Vui lòng dán link tra cứu riêng được cấp sau khi gửi yêu cầu.')}}><label htmlFor="tracking-link">Link tra cứu riêng</label><input id="tracking-link" type="url" required value={input} onChange={e=>setInput(e.target.value)} placeholder="Dán đường link của bạn"/><button type="submit"><Clipboard size={16}/> Tra cứu</button>{error&&<p role="alert" className="mp-error">{error}</p>}</form>}
    <p className="mp-content-note">Chỉ có mã yêu cầu hoặc chưa được cấp link? Liên hệ <a href="mailto:wedding.invitation.mp@gmail.com">Wedding MP</a> để được xác minh và hỗ trợ.</p>
  </section></main>;
}
