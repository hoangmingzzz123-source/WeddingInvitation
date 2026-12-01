import {useEffect,useState} from 'react';
import {Save,RefreshCw,Tag} from 'lucide-react';
import {getSitePackagePriceRow,readAdminSession,refreshAdminSession,updateSitePackagePrices,SupabaseRequestError} from '../../lib/supabaseRest';
import {discountAll,uniformPrice,validatePrices,pricesFromRow,priceTiers,tierNames,formatPrice,effectivePrice,type PackagePrices,type PackagePriceRow} from '../../data/packagePrices';
import type {AdminSession} from '../../types/admin';
import {applyPublicPrices} from '../PackagePrice';
export function PackagePricingManager({session}:{session:AdminSession}){
  const [row,setRow]=useState<PackagePriceRow>();
  const [draft,setDraft]=useState<PackagePrices>();
  const [percent,setPercent]=useState('10');
  const [uniform,setUniform]=useState('99000');
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
  const handleError=(e:unknown)=>setError(e instanceof SupabaseRequestError&&e.status===404?'Chưa kích hoạt bảng giá. Chạy migration 202612010008_site_package_prices.sql trên Supabase trước khi cài giá.':e instanceof Error?e.message:'Không thể tải bảng giá.');
  const load=async()=>{setBusy(true);setError('');setNotice('');try{const value=await getSitePackagePriceRow();setRow(value);setDraft(pricesFromRow(value));}catch(e){handleError(e);}finally{setBusy(false);}};
  useEffect(()=>{void load();},[]);
  const apply=(fn:()=>PackagePrices)=>{try{setDraft(fn());setError('');setNotice('Giá đang ở bản nháp. Bấm Lưu bảng giá để áp dụng.');}catch(e){handleError(e);}};
  const save=async()=>{if(!draft||!row||busy)return;setError('');setNotice('');try{validatePrices(draft);}catch(e){handleError(e);return;}if(!window.confirm('Áp dụng bảng giá này cho toàn bộ website? Báo giá và thanh toán của đơn hàng cũ không đổi.'))return;setBusy(true);try{const active=await refreshAdminSession(readAdminSession()??session);const value=await updateSitePackagePrices(active,row.updated_at,draft);setRow(value);setDraft(pricesFromRow(value));applyPublicPrices(value);setNotice('Đã cập nhật bảng giá công khai.');}catch(e){handleError(e);}finally{setBusy(false);}};
  return <section id="package-pricing" className="admin-price-manager admin-panel"><div className="admin-panel-heading"><div><p>Thiết lập kinh doanh</p><h2><Tag size={19}/> Bảng giá & khuyến mãi</h2></div><button type="button" onClick={()=>void load()} disabled={busy}><RefreshCw size={16}/> Tải lại</button></div><p>Thay đổi giá niêm yết/giá ưu đãi website, không thay đổi quyền lợi từng gói hoặc giá đã chốt của đơn hàng cũ.</p>
    {draft&&<fieldset disabled={busy}><legend>Giá theo từng gói (VNĐ)</legend><div className="admin-price-grid">{priceTiers.map(tier=><article key={tier}><h3>{tierNames[tier]}</h3><label>Giá gốc<input type="number" min={1000} max={1000000000} step={1000} value={draft[tier].original||''} onChange={e=>setDraft({...draft,[tier]:{...draft[tier],original:Number(e.target.value)}})}/></label><label>Giá ưu đãi<input type="number" min={1000} max={draft[tier].original} step={1000} value={draft[tier].sale??''} placeholder="Không giảm" onChange={e=>setDraft({...draft,[tier]:{...draft[tier],sale:e.target.value===''?null:Number(e.target.value)}})}/></label><div className="mp-package-price"><strong>{formatPrice(effectivePrice(draft,tier))}</strong>{draft[tier].sale!==null&&(draft[tier].sale ?? Infinity) < draft[tier].original&&<del>{formatPrice(draft[tier].original)}</del>}</div></article>)}</div>
      <div className="admin-price-tools"><label>Giảm chung (%)<input type="number" min={0} max={99} value={percent} onChange={e=>setPercent(e.target.value)}/></label><button type="button" onClick={()=>apply(()=>discountAll(draft,Number(percent)))}>Áp dụng %</button><label>Đồng giá (VNĐ)<input type="number" min={1000} step={1000} value={uniform} onChange={e=>setUniform(e.target.value)}/></label><button type="button" onClick={()=>apply(()=>uniformPrice(draft,Number(uniform)))}>Áp dụng đồng giá</button><button type="button" onClick={()=>apply(()=>discountAll(draft,0))}>Bỏ toàn bộ ưu đãi</button></div><p>Đồng giá phải không cao hơn giá gốc thấp nhất; có thể điều chỉnh giá gốc trước.</p><button type="button" className="is-primary" onClick={()=>void save()}><Save size={17}/> {busy?'Đang lưu…':'Lưu bảng giá'}</button>
    </fieldset>}
    {busy&&!draft&&<p role="status">Đang tải bảng giá…</p>}{error&&<p role="alert" className="mp-roster-error">{error}</p>}{notice&&<p role="status">{notice}</p>}
  </section>;
}
