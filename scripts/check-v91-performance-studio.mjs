import assert from 'node:assert/strict';
import {readFileSync,statSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createServer} from 'vite';
import sharp from 'sharp';
import postcss from 'postcss';
import {routeStyleOrder,invitationOnlyStyles} from './prepare-route-assets.mjs';

const full=readFileSync('public/route-styles/editor-v9-1.css','utf8');
const catalogue=readFileSync('public/route-styles/catalogue-v9-1.css','utf8');
const cssFor=names=>names.map(name=>readFileSync('src/styles/'+name+'.css','utf8')).join('\n');
assert.equal(full,cssFor(routeStyleOrder),'Invitation/editor cascade must match original stylesheet order byte-for-byte');
assert.equal(catalogue,cssFor(routeStyleOrder.filter(n=>!invitationOnlyStyles.has(n))));
assert(gzipSync(catalogue).length<gzipSync(full).length*.7,'Catalogue-specific CSS must save at least 30% vs full route CSS');
postcss.parse(full);postcss.parse(catalogue);
assert(!catalogue.includes('.collection-design[data-design="receipt-roll"]'));
assert(catalogue.includes('@font-face')&&catalogue.includes('.template-card')&&catalogue.includes('.mp-guest-list'));
const entry=readFileSync('src/main.tsx','utf8');
for(const file of routeStyleOrder)assert(!entry.includes(file+'.css'),'Eager route style '+file);
assert(readFileSync('index.html','utf8').includes('as="font"'));
assert(statSync('public/images/optimized/brand-logo-192.webp').size<30*1024);
assert(statSync('public/images/optimized/intro-poster-768.webp').size<100*1024);
assert(statSync('public/images/optimized/intro-poster-1200.webp').size<180*1024);
assert(readFileSync('src/components/VideoSection.tsx','utf8').includes('isVideoOpen && <video'));
const manifest=JSON.parse(readFileSync('src/data/optimizedImages.generated.json','utf8'));
let resized=0;
for(const [src,variants] of Object.entries(manifest)){
  const original=await sharp('public'+src).metadata();
  assert.equal(variants.at(-1).src,src);
  assert.equal(variants.at(-1).width,original.width);
  for(const v of variants.slice(0,-1)){
    assert([480,768,1200].includes(v.width)&&v.width<original.width);
    const meta=await sharp('public'+v.src).metadata();
    assert.equal(meta.width,v.width);assert.equal(meta.format,'webp');resized++;
  }
}
assert(resized>80);
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {optimizedImageSrcSet}=await vite.ssrLoadModule('/src/data/optimizedImages.ts');
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  for(const template of weddingTemplates.filter(t=>!t.externalUrl)){
    const img=manifest[template.thumbnail];
    assert(img||template.thumbnailSrcSet,template.id+' has no catalogue image metadata');
  }
  for(const src of ['/api/customer-media?action=photo','https://example.invalid/image.webp','data:image/jpeg;base64,AA','/images/unknown.webp','/images/signature-v7/photos/pearl-0.webp?token=test'])assert.equal(optimizedImageSrcSet(src),undefined);
  assert(optimizedImageSrcSet('/images/signature-v7/photos/pearl-0.webp')?.includes('480w'));
  const {createHistory,historyReducer,MAX_DRAFT_HISTORY}=await vite.ssrLoadModule('/src/utils/draftHistory.ts');
  const initial={name:'',template:'classic',photos:['private-photo-url'],draftNote:'note',tier:'159k'};
  let h=createHistory(initial);
  const edit=(patch,at,group)=>{h=historyReducer(h,{type:'edit',at,group,update:d=>({...d,...patch})});};
  edit({name:'A'},100,'name');edit({name:'An'},200,'name');
  assert.equal(h.past.length,1);
  edit({template:'receipt'},700);
  assert.equal(h.present.photos,initial.photos);assert.equal(h.present.tier,'159k');assert.equal(h.present.draftNote,'note');
  h=historyReducer(h,{type:'undo'});assert.equal(h.present.template,'classic');assert.equal(h.present.name,'An');
  h=historyReducer(h,{type:'undo'});assert.equal(h.present,initial);
  h=historyReducer(h,{type:'redo'});assert.equal(h.present.name,'An');
  edit({name:'Hoa'},1600,'name');assert.equal(h.future.length,0);
  const noChange=h;edit({name:'Hoa'},1800,'name');assert.equal(h,noChange);
  for(let n=0;n<40;n++)edit({name:String(n)},2000+n*800,'name');
  assert.equal(h.past.length,MAX_DRAFT_HISTORY);
  const {routeStyleGroup,loadRouteStyles}=await vite.ssrLoadModule('/src/utils/routeStyles.ts');
  for(const route of ['/','/templates','/bang-gia','/yeu-cau-thiep','/tracking/key','/wishes/token'])assert.equal(routeStyleGroup(route),'catalogue');
  for(const route of ['/demo/love-on-a-roll','/invite/slug','/preview/id','/admin/login','/tao-thiep/live','/tao-thiep/preview'])assert.equal(routeStyleGroup(route),'editor');
  // Simulate stylesheet loading, race cancellation, and the original
  // ordering after version-pinned and entry CSS. No browser/network or customer data involved.
  const previousDocument=globalThis.document,previousWindow=globalThis.window;
  const release={href:'/invitation-styles/signature-v8.css'};
  const links=[release];
  try{
    globalThis.window={setTimeout,clearTimeout};
    globalThis.document={createElement:()=>({dataset:{},remove(){const i=links.indexOf(this);if(i>=0)links.splice(i,1);}}),head:{appendChild(node){links.push(node);}}};
    const first=loadRouteStyles('catalogue');assert.equal(loadRouteStyles('catalogue'),first);links[1].onload();await first;
    assert.equal(links[1].dataset.mpRouteStyles,'catalogue');
    const stale=loadRouteStyles('editor');const rejected=assert.rejects(stale,/chuyển trang/);
    await loadRouteStyles('catalogue');await rejected;assert.equal(links.length,2);
    const next=loadRouteStyles('editor');const node=links.find(l=>l.dataset?.mpRouteStyles==='editor');node.onload();await next;
    assert.deepEqual(links.map(l=>l.dataset?.mpRouteStyles??'release'),['release','editor']);
    const fail=loadRouteStyles('catalogue');const error=assert.rejects(fail,/Chưa tải/);links.find(l=>l.dataset?.mpRouteStyles==='catalogue').onerror();await error;
    assert.deepEqual(links.map(l=>l.dataset?.mpRouteStyles??'release'),['release','editor']);
  }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;}
  const preview=readFileSync('src/components/StudioDevicePreview.tsx','utf8');
  assert(preview.includes('width:390,height:844')&&preview.includes('width:768,height:1024')&&preview.includes('width:1200,height:800'));
  console.log('PASS: style route isolation/swap/races, '+resized+' responsive image variants, immutable customer image URLs, studio history/coalescing/undo/redo/branching and 3 real iframe viewports.');
}finally{await vite.close();}
