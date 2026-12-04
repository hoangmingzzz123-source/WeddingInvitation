// Test the actual click delegate with a small DOM double; no browser package or
// external network access. The production renderer and CSS are checked too.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {startInvitationClickFeedback,getInvitationClickProfile}=await vite.ssrLoadModule('/src/components/demos/invitationClickFeedback.ts');
  const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
  const {LATEST_PRESENTATION,publishedPresentation}=await vite.ssrLoadModule('/src/data/presentationVersions.ts');
 assert.equal(LATEST_PRESENTATION,'signature-v9.5');
  assert.equal(publishedPresentation('signature-v7'),'signature-v7');
  const {getStudioEdition}=await vite.ssrLoadModule('/src/data/studioEditions.ts');
  const designs=weddingTemplates.filter(t=>t.route&&!t.externalUrl&&!getStudioEdition(t.id)).map(t=>[t.id,getTemplateDesign(t.id)]);
  assert.equal(designs.length,56);
  const shapes=new Set();
  class El {
    constructor(tag='span'){this.tag=tag;this.children=[];this.events=new Map();this.attributes={};this.dataset={};this.properties={};this.style={setProperty:(k,v)=>this.properties[k]=v};}
    appendChild(n){this.children.push(n);n.parent=this;return n}
    remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
    contains(n){return n===this||this.children.some(x=>x.contains(n));}
    setAttribute(k,v){this.attributes[k]=v;}
    closest(selector){
      const match=selector.split(',').some(s=>s===this.tag||s==='a[href]'&&this.tag==='a'||s==='[disabled]'&&this.attributes.disabled||s.startsWith('[contenteditable]')&&this.attributes.contenteditable||s==='[aria-disabled="true"]'&&this.attributes['aria-disabled']==='true');
      return match?this:this.parent?.closest(selector)??null;
    }
    getBoundingClientRect(){return {left:20,top:40,width:60,height:36};}
    addEventListener(type,cb,options){this.events.set(type,{cb,options})}
    removeEventListener(type,cb,cap){assert.equal(this.events.get(type)?.cb,cb);assert.equal(cap,true);this.events.delete(type)}
  }
  function setup(design){
    const body=new El('body'),root=body.appendChild(new El('main')),photo=root.appendChild(new El('img')),area=root.appendChild(new El('section')),button=root.appendChild(new El('button')),input=root.appendChild(new El('input')),disabled=root.appendChild(new El('button')),label=root.appendChild(new El('label'));
    disabled.attributes.disabled=true;
    let clock=0,seq=0;const timers=new Map();
    const media={matches:false,fn:undefined,addEventListener:(_,cb)=>media.fn=cb,removeEventListener:()=>media.fn=undefined};
    const env={Element:El,matchMedia:()=>media,performance:{now:()=>clock},getComputedStyle:()=>({getPropertyValue:key=>key==='--sig-accent'?'#ab8145':'#36271f'}),setTimeout:cb=>{timers.set(++seq,cb);return seq},clearTimeout:id=>timers.delete(id)};
    root.ownerDocument={body,defaultView:env,createElement:tag=>new El(tag)};
    const stop=startInvitationClickFeedback(root,design);
    const bursts=()=>body.children.filter(n=>n.className==='mp-v8-touch-burst');
    const click=(target,options={})=>{
      clock+=options.ms??110;
      const event={target,detail:1,button:0,clientX:25,clientY:70,...options,preventDefault:()=>assert.fail('Handler must not prevent click'),stopPropagation:()=>assert.fail('Handler must not stop click')};
      root.events.get('click')?.cb(event);
    };
    return {root,photo,area,button,input,disabled,label,stop,media,bursts,click,timers};
  }
  for(const [id,design] of designs){
    const profile=getInvitationClickProfile(design);shapes.add(profile.shape);
    assert.equal(profile.marks.length,4,id);assert(profile.duration>=600&&profile.duration<=850,id);
    const x=setup(design);
    assert(x.root.events.get('click').options.capture&&x.root.events.get('click').options.passive);
    x.click(x.area);assert.equal(x.bursts().length,1,id+' empty canvas tap failed');
    assert.equal(x.bursts()[0].dataset.touchShape,profile.shape);
    assert.equal(x.bursts()[0].children.length,5);
    assert.equal(x.bursts()[0].style.left,'25px');
    assert.equal(x.bursts()[0].attributes['aria-hidden'],'true');
    x.click(x.photo);assert.equal(x.bursts().length,2,id+' photo tap failed');
    x.click(x.input);x.click(x.label);x.click(x.disabled);assert.equal(x.bursts().length,2,id+' form interference');
    x.click(x.button,{detail:0});assert.equal(x.bursts().at(-1).style.left,'50px',id+' keyboard center');assert.equal(x.bursts().at(-1).style.top,'58px');
    x.click(x.area,{ms:1});assert.equal(x.bursts().length,3);
    for(let i=0;i<15;i++)x.click(x.photo);
    assert.equal(x.bursts().length,3,id+' particle pool cap');
    assert.equal(x.timers.size,3,id+' timer cap');
    x.media.matches=true;x.media.fn();assert.equal(x.bursts().length,0);
    x.click(x.area);assert.equal(x.bursts().length,0,id+' reduced motion');
    x.media.matches=false;x.click(x.area,{clientX:0,clientY:0});assert.equal(x.bursts()[0].style.left,'0px');
    const cb=x.timers.values().next().value;cb();assert.equal(x.bursts().length,0,id+' timeout cleanup');
    x.click(x.area);x.stop();assert.equal(x.timers.size,0);assert.equal(x.bursts().length,0);assert.equal(x.root.events.size,0);
    const html=renderToStaticMarkup(createElement(SignatureDemo,{id,presentationVersion:'signature-v8'}));
    assert(html.includes('data-presentation-version="signature-v8"')&&html.includes('mp-v7-opening-touch'),id+' pinned V8 renderer');
    const quick=renderToStaticMarkup(createElement(SignatureDemo,{id,presentationVersion:'signature-v8',embedded:true,previewEntrance:true}));
    assert(quick.includes('signature-v8')&&!quick.includes('data-v6-start-music="true"'),id+' silent quick view');
    const archive=renderSignatureInvitation(id,{},[],'signature-v8');
    assert(archive.includes('signature-v8')&&!archive.includes('mp-v8-touch-burst'),id+' export remains static');
  }
  assert.equal(shapes.size,8);
  assert.deepEqual(getInvitationClickProfile(getTemplateDesign('little-big-day')).marks,['♡','★','✧','♡']);
  assert.equal(getInvitationClickProfile(getTemplateDesign('hy-su-do-son')).shape,'seal');
  assert.equal(getInvitationClickProfile(getTemplateDesign('afterglow-premiere')).shape,'glint');
  const css=readFileSync('public/invitation-styles/signature-v8.css','utf8');
  for(const shape of shapes)assert(css.includes('data-touch-shape="'+shape+'"'),shape+' missing CSS');
  assert(css.includes('pointer-events:none')&&css.includes('prefers-reduced-motion:reduce'));
  assert(!readFileSync('public/invitation-styles/signature-v7.css','utf8').includes('mp-v8-touch-burst'));
  const home=readFileSync('src/components/HomePage.tsx','utf8');
  assert(!home.includes('<Features />')&&home.includes('<HomeExperience />')&&home.includes('<PricingComparison />'));
  assert(readFileSync('src/Router.tsx','utf8').includes("'/tinh-nang': <FeaturesPage />"));
  console.log('PASS: 56 V8 click profiles and renderer routes; 8 themed burst patterns; background/photo/button/keyboard click, no input interference, rapid-tap cap, reduced-motion, timeout cleanup, homepage deduplication and static ZIP.');
}finally{await vite.close()}
