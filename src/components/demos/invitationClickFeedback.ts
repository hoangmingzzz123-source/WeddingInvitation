import type { DesignFamily, TemplateDesign } from '../../data/templateDesigns';

type TouchShape = 'petal'|'heart'|'paper'|'glint'|'seal'|'orbit'|'confetti'|'postcard';
interface TouchProfile { shape:TouchShape; marks:readonly [string,string,string,string]; spread:number; duration:number; }
const profile=(shape:TouchShape,marks:TouchProfile['marks'],spread=42,duration=680):TouchProfile=>({shape,marks,spread,duration});
const family:Record<DesignFamily,TouchProfile>={
  romantic:profile('heart',['♡','·','♡','✧'],39,760),
  heritage:profile('seal',['✧','·','囍','✦'],35,720),
  botanical:profile('petal',['❀','✿','·','✧'],40,790),
  cinema:profile('glint',['✦','◆','·','✧'],45,650),
  editorial:profile('paper',['✧','·','◇','✦'],34,630),
  modern:profile('orbit',['✦','·','◇','✧'],42,680),
  playful:profile('confetti',['♡','✦','★','·'],47,730),
  destination:profile('postcard',['✧','↗','♡','·'],40,710),
};
// A coherent visual cue for every signature layout; motifs and choreography
// are intentionally chosen for the concept, not randomly applied to all cards.
const byLayout:Partial<Record<TemplateDesign['layout'],TouchProfile>>={
  arch:profile('petal',['蓮','✧','·','❀']),
  letterbox:profile('glint',['✦','▪','✧','·']),
  scroll:profile('seal',['囍','✦','·','✧'],38),
  postcard:profile('postcard',['✈','✧','♡','·']),
  bleed:profile('petal',['✧','❧','❀','·']),
  collage:profile('confetti',['♡','★','✦','·'],49),
  filmstrip:profile('glint',['▪','✦','·','◇']),
  frame:profile('paper',['◇','✧','·','✦']),
  poster:profile('glint',['✦','◈','·','✧'],48),
  split:profile('petal',['❧','✿','✧','·']),
  watercolor:profile('petal',['✿','·','♡','❀']),
  seal:profile('seal',['囍','·','✧','✦']),
  passport:profile('postcard',['✈','·','✧','↗']),
  garden:profile('petal',['❋','✿','·','✧']),
  ticket:profile('postcard',['☀','✈','·','♡']),
  crystal:profile('glint',['✧','◆','◇','·']),
  orb:profile('orbit',['◉','·','✧','○']),
  grid:profile('paper',['＋','·','◇','✧']),
  type:profile('paper',['&','·','✦','◇']),
  folded:profile('paper',['◇','♡','·','✧']),
  slide:profile('postcard',['→','·','✧','◇']),
  sunset:profile('orbit',['☀','✧','·','♡']),
  classic:profile('glint',['✦','·','◇','✧']),
  ribbon:profile('heart',['♡','❀','·','✧']),
  diptych:profile('petal',['✾','·','♡','✧']),
  lacquer:profile('seal',['囍','✧','·','✦']),
  polaroid:profile('confetti',['★','·','♡','✧']),
  leaf:profile('petal',['❧','✿','·','✧']),
  crest:profile('seal',['◇','✦','·','✧']),
  storybook:profile('heart',['♥','·','✧','✿']),
  porcelain:profile('seal',['囍','◇','·','✧']),
  screen:profile('glint',['✦','Ⅱ','·','◇']),
  monogram:profile('paper',['✦','·','♡','◇']),
  lace:profile('heart',['♡','✧','·','❀']),
  kinetic:profile('paper',['＋','◇','·','✦']),
  vinyl:profile('orbit',['♫','♪','✧','·']),
  celestial:profile('orbit',['☾','✦','·','✧']),
  magazine:profile('paper',['◇','✦','·','✧']),
  'cover-issue':profile('paper',['✦','·','◇','✧'],35),
  'wax-letter':profile('seal',['♡','·','✧','♡'],36,810),
  'memory-journal':profile('confetti',['♡','★','✧','·']),
  premiere:profile('glint',['✦','◆','▪','✧'],48,670),
  newsprint:profile('paper',['✦','◇','·','✧'],40),
  'popup-theatre':profile('petal',['❀','♡','✧','·']),
  'doodle-card':profile('confetti',['♡','★','✧','♡'],49,760),
  'velvet-locket':profile('heart',['♡','✧','·','♡']),
  'receipt-roll':profile('paper',['✓','✦','▪','·'],43),
  'garden-ballroom':profile('petal',['❀','✿','✧','·']),
  'vellum-pearl':profile('orbit',['○','◌','·','✧'],36),
  'embossed-atelier':profile('seal',['◇','·','✧','◇']),
  'vietnamese-silk-brocade':profile('seal',['囍','✧','✦','·'],39),
  'our-place':profile('petal',['✿','♡','❀','·']),
  'moonlit-chrome':profile('orbit',['☾','✦','◇','·']),
  'pressed-flower-diary':profile('petal',['✿','❀','·','♡']),
  'love-in-six-scenes':profile('glint',['✦','▪','◆','·']),
  'the-love-trail':profile('postcard',['↗','♡','✧','·']),
};

export function getInvitationClickProfile(design:Pick<TemplateDesign,'layout'|'family'>):TouchProfile {
  return byLayout[design.layout]??family[design.family];
}
const EDITABLE='input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="combobox"],[role="slider"]';
const INERT='[disabled],[aria-disabled="true"],[inert]';
const KEYBOARD_CONTROL='button,a[href],[role="button"],[role="link"]';
const MAX_ACTIVE=3;

/** Native click delegation works for taps, mouse and keyboard; capture phase
 * allows the opening feedback to survive removal of the gate. No handler
 * changes default behaviour, stops bubbling or blocks a form submission. */
export function startInvitationClickFeedback(root:HTMLElement,design:TemplateDesign):()=>void {
  const doc=root.ownerDocument,view=doc.defaultView;
  if(!view || !doc.body || typeof view.matchMedia!=='function') return ()=>{};
  const preference=view.matchMedia('(prefers-reduced-motion: reduce)');
  const style=getInvitationClickProfile(design);
  const active=new Map<HTMLElement,number>();
  const remove=(node:HTMLElement)=>{
    const timer=active.get(node);
    if(timer!==undefined)view.clearTimeout(timer);
    active.delete(node);node.remove();
  };
  const clear=()=>{for(const node of active.keys())remove(node);};
  const changed=()=>{if(preference.matches)clear();};
  let last= -Infinity;
  function onClick(event:MouseEvent){
    if(preference.matches||event.button!==0)return;
    const raw=event.target;
    if(!(raw instanceof view.Element)||!root.contains(raw)||raw.closest(EDITABLE)||raw.closest(INERT))return;
    const keyboard=event.detail===0;
    const control=raw.closest<HTMLElement>(KEYBOARD_CONTROL);
    if(keyboard&&!control)return;
    // A short cooldown and bounded particle pool keep rapid taps cheap.
    const now=view.performance.now();
    if(now-last<95)return;
    last=now;
    const rect=keyboard?control!.getBoundingClientRect():null;
    const x=rect?rect.left+rect.width/2:event.clientX,y=rect?rect.top+rect.height/2:event.clientY;
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    while(active.size>=MAX_ACTIVE)remove(active.keys().next().value!);
    const ink=view.getComputedStyle(root);
    const burst=doc.createElement('span');
    burst.className='mp-v8-touch-burst';
    burst.dataset.touchShape=style.shape;
    burst.setAttribute('aria-hidden','true');
    burst.style.left=x+'px';burst.style.top=y+'px';
    burst.style.setProperty('--touch-accent',ink.getPropertyValue('--sig-accent').trim()||design.palette[2]);
    burst.style.setProperty('--touch-ink',ink.getPropertyValue('--sig-ink').trim()||design.palette[1]);
    burst.style.setProperty('--touch-duration',style.duration+'ms');
    const ring=doc.createElement('i');ring.className='mp-v8-touch-ring';burst.appendChild(ring);
    const turn=(design.layout.length*13)%70;
    style.marks.forEach((mark,index)=>{
      const point=doc.createElement('i'),angle=(turn+index*90-45)*Math.PI/180;
      const radius=style.spread+(index%2)*9;
      point.className='mp-v8-touch-particle';point.textContent=mark;
      point.style.setProperty('--touch-x',Math.round(Math.cos(angle)*radius)+'px');
      point.style.setProperty('--touch-y',Math.round(Math.sin(angle)*radius-9)+'px');
      point.style.setProperty('--touch-rotate',((index-1.5)*28)+'deg');
      point.style.setProperty('--touch-delay',index*20+'ms');
      burst.appendChild(point);
    });
    doc.body.appendChild(burst);
    active.set(burst,view.setTimeout(()=>remove(burst),style.duration+130));
  }
  root.addEventListener('click',onClick,{capture:true,passive:true});
  preference.addEventListener?.('change',changed);
  return ()=>{
    root.removeEventListener('click',onClick,true);
    preference.removeEventListener?.('change',changed);
    clear();
  };
}
