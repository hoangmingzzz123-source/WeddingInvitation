import {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {Eye,ExternalLink,X,Smartphone,Monitor,WandSparkles} from 'lucide-react';
import {type WeddingTemplate,templateTierLabels} from '../data/templates';
import {navigateTo} from '../Router';
export function TemplateQuickView({template}:{template:WeddingTemplate}){
 const [open,setOpen]=useState(false),[wide,setWide]=useState(false);
 if(!template.route||template.externalUrl)return null;
 return <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Trigger asChild><button className="template-quick-trigger" type="button"><Eye size={16}/> Xem nhanh</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="quick-view-overlay"/><Dialog.Content className={`quick-view-dialog ${wide?'is-wide':''}`}><header><div><small>{templateTierLabels[template.tier]} · {template.style}</small><Dialog.Title>{template.name}</Dialog.Title></div><Dialog.Close asChild><button aria-label="Đóng xem nhanh" type="button"><X/></button></Dialog.Close></header><Dialog.Description>{template.description}</Dialog.Description><div className="quick-view-toolbar"><button type="button" aria-pressed={!wide} onClick={()=>setWide(false)}><Smartphone size={16}/> Điện thoại</button><button type="button" aria-pressed={wide} onClick={()=>setWide(true)}><Monitor size={16}/> Desktop</button><a href={template.route} target="_blank" rel="noopener noreferrer"><ExternalLink size={16}/> Mở đầy đủ</a></div><div className="quick-view-stage">{open&&<iframe title={`Xem nhanh ${template.name}`} src={`${template.route}?quick=1`} loading="lazy" referrerPolicy="no-referrer"/>}</div><button className="quick-view-create" type="button" onClick={()=>{setOpen(false);navigateTo(`/tao-thiep?template=${encodeURIComponent(template.id)}`)}}><WandSparkles size={18}/> Cá nhân hóa mẫu này</button></Dialog.Content></Dialog.Portal></Dialog.Root>
}
