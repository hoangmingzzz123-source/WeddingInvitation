import {latestEntranceLabel} from '../utils/entranceLabels';
import {PackagePrice,usePackagePrices} from './PackagePrice';
import {effectivePrice,formatPrice} from '../data/packagePrices';
import {useMemo,useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {ArrowUpRight,Columns3,Heart,SlidersHorizontal,X} from 'lucide-react';
import {DESIGN_FAMILY_LABELS,type DesignFamily} from '../data/templateDesigns';
import {v6ColorLabels,type V6Color} from '../data/signatureExperience';
import {templateTierLabels,weddingTemplates,type TemplateTier,type WeddingTemplate} from '../data/templates';
import {trackEvent} from '../utils/analytics';

export function TemplateAdvisor({onSelect}:{onSelect:(template:WeddingTemplate)=>void}){
  const [family,setFamily]=useState<DesignFamily|'all'>('all');
  const prices=usePackagePrices();
  const [budget,setBudget]=useState<TemplateTier>('199k');
  const [color,setColor]=useState<V6Color|'all'>('all');
  const [results,setResults]=useState<WeddingTemplate[]|null>(null);
  const eligible=useMemo(()=>weddingTemplates.filter(item=>item.route&&!item.externalUrl&&effectivePrice(prices,item.tier)<=effectivePrice(prices,budget)),[budget,prices]);
  function recommend(){
    const matches=eligible.filter(item=>(family==='all'||item.designFamily===family)&&(color==='all'||item.paletteGroup===color));
    setResults(matches.slice(0,3));
    trackEvent('template_advisor_results',{budget,family,color,count:matches.length});
  }
  return <details className="mp-v6-advisor">
    <summary><SlidersHorizontal size={19} aria-hidden="true"/> Chọn mẫu theo sở thích</summary>
    <form onSubmit={event=>{event.preventDefault();recommend()}}>
      <label>Phong cách<select value={family} onChange={event=>{setFamily(event.target.value as typeof family);setResults(null)}}>
        <option value="all">Tất cả phong cách</option>{Object.entries(DESIGN_FAMILY_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Ngân sách tối đa<select value={budget} onChange={event=>{setBudget(event.target.value as TemplateTier);setResults(null)}}>
        {Object.entries(templateTierLabels).map(([id,label])=><option key={id} value={id}>{label} · {formatPrice(effectivePrice(prices,id as TemplateTier))}</option>)}
      </select></label>
      <label>Tông màu<select value={color} onChange={event=>{setColor(event.target.value as typeof color);setResults(null)}}>
        <option value="all">Mọi tông màu</option>{Object.entries(v6ColorLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select></label>
      <button type="submit">Gợi ý mẫu phù hợp</button>
    </form>
    {results&&<div className="mp-v6-advisor-results" aria-live="polite">
      {results.length?results.map(item=><button type="button" key={item.id} onClick={()=>onSelect(item)}><Heart size={15} aria-hidden="true"/><span>{item.name}<small>{templateTierLabels[item.tier]} · <PackagePrice tier={item.tier} compact/> · {item.style}</small></span><ArrowUpRight size={16} aria-hidden="true"/></button>):
      <p>Chưa có mẫu khớp cả ba lựa chọn. Thử bỏ điều kiện màu hoặc chọn phong cách rộng hơn.</p>}
    </div>}
  </details>;
}

export function TemplateCompare({ids,onRemove,onClear}:{ids:readonly string[];onRemove:(id:string)=>void;onClear:()=>void}){
  const items=ids.flatMap(id=>{const item=weddingTemplates.find(template=>template.id===id&&template.route&&!template.externalUrl);return item?[item]:[]});
  if(!items.length)return null;
  return <div className="mp-v6-compare-bar">
    <div><Columns3 size={20} aria-hidden="true"/><strong>{items.length} / 3 mẫu</strong><span>{items.length===1?'Chọn thêm một mẫu để so sánh':'Đã sẵn sàng so sánh'}</span></div>
    <div><button type="button" onClick={onClear}>Bỏ chọn</button>
      <Dialog.Root onOpenChange={open=>{if(open)trackEvent('template_compare_open',{count:items.length,template_ids:items.map(i=>i.id).join(',')})}}>
        <Dialog.Trigger asChild><button type="button" className="is-primary" disabled={items.length<2}>So sánh mẫu</button></Dialog.Trigger>
        <Dialog.Portal><Dialog.Overlay className="quick-view-overlay"/><Dialog.Content className="mp-v6-compare-dialog">
          <header><div><Dialog.Title>So sánh mẫu đã chọn</Dialog.Title><Dialog.Description>So phong cách, cách mở thiệp và các quyền lợi trước khi chọn.</Dialog.Description></div><Dialog.Close asChild><button type="button" aria-label="Đóng so sánh"><X size={21}/></button></Dialog.Close></header>
          <div className="mp-v6-compare-grid">{items.map(item=><article key={item.id}>
            <img src={item.thumbnail} width="240" height="180" alt={item.name} loading="lazy" decoding="async"/>
            <p>{templateTierLabels[item.tier]} · <PackagePrice tier={item.tier} compact/>{item.recommended?' · Recommend':''}</p><h3>{item.name}</h3>
            <dl><div><dt>Phong cách</dt><dd>{item.style}</dd></div><div><dt>Tông màu</dt><dd>{item.paletteGroup?v6ColorLabels[item.paletteGroup]:'—'}</dd></div>
              <div><dt>Cách mở</dt><dd>{latestEntranceLabel(item)||'Mở thiệp tương tác'}</dd></div><div><dt>Nổi bật</dt><dd>{item.features.join(' · ')}</dd></div></dl>
            <a href={item.route} target="_blank" rel="noopener noreferrer">Xem demo <ArrowUpRight size={16} aria-hidden="true"/></a>
            <button type="button" disabled={items.length===1} onClick={()=>onRemove(item.id)}>Bỏ mẫu này</button>
          </article>)}</div>
        </Dialog.Content></Dialog.Portal>
      </Dialog.Root>
    </div>
  </div>;
}
