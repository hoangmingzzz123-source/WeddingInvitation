import {BookOpen, Disc3, Flower2, Heart, MailOpen, MapPin, Play, Printer, ScrollText, Sparkles, type LucideIcon} from 'lucide-react';
import type {OpeningStyle} from './InvitationOpening';
import type {SignatureEffect} from '../../data/signatureExperience';

const styleIcons:Record<OpeningStyle,LucideIcon>={
  envelope:MailOpen,ceremonial:Heart,scroll:ScrollText,ribbon:Heart,book:BookOpen,cinema:Play,scrapbook:Heart,postcard:MapPin,
  botanical:Flower2,celestial:Sparkles,type:Sparkles,vinyl:Disc3,newsprint:BookOpen,popup:Flower2,doodle:Heart,locket:Heart,receipt:Printer,ballroom:Flower2,
};
const effectIcons:Partial<Record<SignatureEffect,LucideIcon>>={
  'wax-release':Heart,'vellum-slide':MailOpen,'cotton-press':Sparkles,'brocade-part':Heart,'watercolor-wash':Flower2,
  'chrome-sweep':Sparkles,'pressed-page':BookOpen,'scene-cut':Play,'trail-draw':MapPin,'paper-feed':Printer,
};
// One native button, visible focus, light animated halo and a short label.
// The first tap stays a user gesture for audio; reduced-motion users open instantly.
export function OpeningTouch({style,effect,opening,withMusic,onOpen}:{style:OpeningStyle;effect?:SignatureEffect;opening:boolean;withMusic:boolean;onOpen:()=>void}){
  const Icon=(effect&&effectIcons[effect])||styleIcons[style];
  return <button className="invitation-gate__open mp-v7-opening-touch" type="button" disabled={opening}
    data-v6-start-music={withMusic?true:undefined} data-v7-touch={style}
    aria-label="Mở thiệp" aria-busy={opening||undefined} onClick={onOpen}>
    <Icon size={25} strokeWidth={1.65} aria-hidden="true"/><span>Mở thiệp</span>
  </button>;
}
