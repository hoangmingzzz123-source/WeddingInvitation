import {PackagePrice} from './PackagePrice';
import {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {Eye,ExternalLink,X,Smartphone,Monitor,WandSparkles,Play} from 'lucide-react';
import {type WeddingTemplate,templateTierLabels} from '../data/templates';
import {navigateTo} from '../Router';
import {trackEvent} from '../utils/analytics';
export function TemplateQuickView({template}:{template:WeddingTemplate}){
  const [open,setOpen]=useState(false),[wide,setWide]=useState(false),[mode,setMode]=useState<'entrance'|'content'>('entrance');
  const [playKey,setPlayKey]=useState(0);
  if(!template.route||template.externalUrl)return null;
  return <Dialog.Root open={open} onOpenChange={value=>{setOpen(value);if(value){setMode('entrance');trackEvent('template_quick_view',{template_id:template.id,template_tier:template.tier});}}}>
    <Dialog.Trigger asChild><button className="template-quick-trigger" type="button"><Eye size={16}/> Xem nhanh</button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="quick-view-overlay"/><Dialog.Content className={`quick-view-dialog ${wide?'is-wide':''}`}>
      <header><div><small>{templateTierLabels[template.tier]} · <PackagePrice tier={template.tier} compact/> · {template.style}</small><Dialog.Title>{template.name}</Dialog.Title></div><Dialog.Close asChild><button aria-label="Đóng xem nhanh" type="button"><X/></button></Dialog.Close></header>
      <Dialog.Description>{template.description} <span className="mp-v6-quiet-label">Xem thử tương tác, không phát âm thanh.</span></Dialog.Description>
      <div className="quick-view-toolbar">
        <button type="button" aria-pressed={!wide} onClick={()=>setWide(false)}><Smartphone size={16}/> Điện thoại</button>
        <button type="button" aria-pressed={wide} onClick={()=>setWide(true)}><Monitor size={16}/> Desktop</button>
        <button type="button" aria-pressed={mode==='entrance'} onClick={()=>{setMode('entrance');setPlayKey(key=>key+1);trackEvent('template_opening_preview',{template_id:template.id});}}><Play size={16}/> Thử mở thiệp</button>
        <button type="button" aria-pressed={mode==='content'} onClick={()=>setMode('content')}>Xem nội dung</button>
        <a href={template.route} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/> Mở đầy đủ</a>
      </div>
      <div className="quick-view-stage">{open&&<iframe key={playKey+':'+mode} title={`Xem nhanh ${template.name}`} src={`${template.route}?quick=1&mode=${mode}`} loading="lazy" referrerPolicy="no-referrer"/>}</div>
      <button className="quick-view-create" type="button" onClick={()=>{setOpen(false);trackEvent('template_customize_start',{template_id:template.id,template_tier:template.tier,source:'quick_view'});navigateTo(`/tao-thiep?template=${encodeURIComponent(template.id)}`)}}><WandSparkles size={18}/> Cá nhân hóa mẫu này</button>
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}
