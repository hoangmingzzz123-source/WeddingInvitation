import {createHash,randomBytes} from 'node:crypto';
import {db,requireAdmin,MediaError,supabase} from '../server/customerMedia.js';
const clean=(v:unknown,max:number)=>typeof v==='string'?v.trim().slice(0,max):'';
const digest=(v:string)=>createHash('sha256').update(v).digest('hex');
const uuid=(v:unknown)=>{const s=clean(v,36);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s))throw new MediaError(400,'Mã hồ sơ không hợp lệ.');return s;};
const token=(v:unknown)=>{const s=clean(v,64);if(!/^[a-f0-9]{64}$/.test(s))throw new MediaError(400,'Link đánh giá không hợp lệ.');return digest(s);};
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request:Request){try{
 const action=new URL(request.url).searchParams.get('action');
 if(request.method==='GET'&&action==='public'){const rows=await db<unknown[]>('service_reviews?published=eq.true&consent=eq.true&submitted_at=not.is.null&select=id,display_name,rating,message,submitted_at&order=submitted_at.desc&limit=100');return json(rows);}
 if(request.method!=='POST')return json({message:'Phương thức không hợp lệ.'},405);
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)throw new MediaError(403,'Yêu cầu không hợp lệ.');
 const raw=await request.text();if(raw.length>8000)throw new MediaError(413,'Nội dung quá dài.');const body=JSON.parse(raw) as Record<string,unknown>;
 if(action==='check'){const hash=token(body.token);const [row]=await db<{submitted_at:string|null;expires_at:string}[]>(`service_reviews?token_hash=eq.${hash}&select=submitted_at,expires_at&limit=1`);return json({valid:!!row&&!row.submitted_at&&new Date(row.expires_at)>new Date(),used:!!row?.submitted_at});}
 if(action==='submit'){const hash=token(body.token),rating=body.rating,name=clean(body.name,80),message=clean(body.message,1200);if(!Number.isInteger(rating)||Number(rating)<1||Number(rating)>5||name.length<2||message.length<5)throw new MediaError(422,'Vui lòng nhập tên, số sao và nhận xét.');const ok=await db<boolean>('rpc/submit_service_review',{p_hash:hash,p_name:name,p_rating:rating,p_message:message,p_consent:body.consent===true});if(!ok)throw new MediaError(409,'Link đã được sử dụng hoặc hết hạn.');return json({ok:true});}
 await requireAdmin(request);
 if(action==='issue'){const value=randomBytes(32).toString('hex');const ok=await db<boolean>('rpc/issue_service_review',{p_customer:uuid(body.customerId),p_hash:digest(value)});if(!ok)throw new MediaError(409,'Chỉ cấp link cho hồ sơ hoàn thành và chưa gửi đánh giá.');return json({token:value});}
 if(action==='list'){return json(await db<unknown[]>('service_reviews?select=id,customer_id,submitted_at,expires_at,display_name,rating,message,consent,published&order=created_at.desc&limit=500'));}
 if(action==='publish'){const id=uuid(body.id),publish=body.published===true;const response=await supabase(`/rest/v1/service_reviews?id=eq.${id}&submitted_at=not.is.null${publish?'&consent=eq.true':''}`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({published:publish})});const rows=await response.json();if(!rows.length)throw new MediaError(409,'Chưa có đánh giá hoặc khách chưa đồng ý công khai.');return json({ok:true});}
 return json({message:'Không tìm thấy thao tác.'},404);
 }catch(error){return json({message:error instanceof MediaError?error.message:'Không thể xử lý đánh giá. Vui lòng thử lại.'},error instanceof MediaError?error.status:500);}}};
