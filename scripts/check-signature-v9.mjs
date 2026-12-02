import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import postcss from 'postcss';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';

const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
 const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
 const {SignatureEntrance}=await vite.ssrLoadModule('/src/components/demos/SignatureEntrance.tsx');
 const {InvitationPresentation}=await vite.ssrLoadModule('/src/components/demos/InvitationPresentation.tsx');
 const {openingStyles}=await vite.ssrLoadModule('/src/components/demos/InvitationOpening.tsx');
 const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
 const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
 const {latestEntranceLabel}=await vite.ssrLoadModule('/src/utils/entranceLabels.ts');
 const {getSignatureEntrance,signatureEntranceProfiles,entranceModeLabels}=await vite.ssrLoadModule('/src/data/signatureEntrance.ts');
 const {LATEST_PRESENTATION,hasPhotoPresentation,hasTouchPresentation,publishedPresentation}=await vite.ssrLoadModule('/src/data/presentationVersions.ts');
 const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
 const old=JSON.parse(readFileSync('src/data/releases/signature-v8-golden.json','utf8'));
 const v9Golden=JSON.parse(readFileSync('src/data/releases/signature-v9-golden.json','utf8'));
 const v8css=readFileSync('public/invitation-styles/signature-v8.css','utf8'),v9css=readFileSync('public/invitation-styles/signature-v9.css','utf8');
 const entranceCss=readFileSync('src/styles/invitation-entrance-v9.css','utf8');
 postcss.parse(entranceCss);
 assert.equal(createHash('sha256').update(v8css).digest('hex'),old.cssSha256,'Pinned V8 style changed');
 assert(!v8css.includes('mp-v9-entrance'));
 assert(v9css.includes('mp-v9-entrance')&&v9css.includes('mp-v8-touch-particle'));
 assert.equal(LATEST_PRESENTATION,'signature-v9.1');
 assert.equal(publishedPresentation(LATEST_PRESENTATION),LATEST_PRESENTATION);
 assert.equal(createHash('sha256').update(v9css).digest('hex'),v9Golden.cssSha256,'Pinned V9 stylesheet changed');
 const patchCss=['invitation-doodle-v91','invitation-receipt-v91'].map(name=>readFileSync('src/styles/'+name+'.css','utf8')).join('\n');
 assert.equal(readFileSync('public/invitation-styles/signature-v9.1.css','utf8'),v9css.replaceAll('signature-v9','signature-v9.1')+'\n'+patchCss);
 postcss.parse(patchCss);
 for(let v=1;v<=9;v++)assert.equal(publishedPresentation('signature-v'+v),'signature-v'+v);
 assert.equal(publishedPresentation(null),'signature-v1');
 assert(hasPhotoPresentation(LATEST_PRESENTATION)&&hasTouchPresentation(LATEST_PRESENTATION));
 const profiles=Object.values(signatureEntranceProfiles);assert.equal(profiles.length,56);
 assert.equal(new Set(profiles.map(p=>p.edition)).size,56);
 const modes=new Set(profiles.map(p=>p.mode));assert.equal(modes.size,37);
 const frames=new Set();
 const cssroot=postcss.parse(entranceCss);
 cssroot.walkAtRules('keyframes',rule=>frames.add(rule.params));
 for(const mode of modes){
  assert(entranceModeLabels[mode]);
  assert(entranceCss.includes('data-v9-mode="'+mode+'"'),mode+' must have a scene-specific style');
 }
 assert(frames.size>=60,'Not enough independent physical motion keyframes');
 for(const match of entranceCss.matchAll(/(?:--v9-a|--v9-b|--v9-card-motion):(mp-v9-[\w-]+)/g))assert(frames.has(match[1]),'Undefined motion '+match[1]);
 assert(entranceCss.includes('prefers-reduced-motion:reduce'));
 assert(entranceCss.includes('@container(max-width:680px)')&&entranceCss.includes('min-height:48px'));
 const templates=weddingTemplates.filter(x=>x.route&&!x.externalUrl);
 const render=props=>withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,props)));
 const extractGate=html=>html.slice(html.indexOf('class="invitation-gate mp-v9-entrance"'),html.indexOf('<nav class="signature-nav'));
 for(const template of templates){
  const {id,tier}=template,design=getTemplateDesign(id),p=getSignatureEntrance(design.layout);
  assert(p.duration>=1400&&p.duration<=1840);
  assert.equal(latestEntranceLabel(template),entranceModeLabels[p.mode]);
  const pinned=render({id,official:true,customization:{...officialFixture,tier},showPhotoDisclaimer:false,presentationVersion:'signature-v8'});
  assert.equal(createHash('sha256').update(pinned).digest('hex'),old.hashes[id],id+' published V8 markup changed');
  const pinnedV9=render({id,official:true,customization:{...officialFixture,tier},showPhotoDisclaimer:false,presentationVersion:'signature-v9'});
  assert.equal(createHash('sha256').update(pinnedV9).digest('hex'),v9Golden.hashes[id],id+' published V9 markup changed');
  const html=render({id});
  assert(html.includes('data-presentation-version="signature-v9.1"'));
  const gate=extractGate(html);
  const latestProfile=getSignatureEntrance(design.layout,LATEST_PRESENTATION);
  assert(gate.includes('data-v9-mode="'+p.mode+'"')&&gate.includes('data-v9-material="'+p.material+'"')&&gate.includes('--mp-v9-duration:'+latestProfile.duration+'ms'),id);
  assert.equal((gate.match(/<button\b/g)||[]).length,1,id+' exactly one opening button');
  assert(gate.includes('aria-label="Mở thiệp"')&&gate.includes('data-v6-start-music="true"')&&!gate.includes('invitation-gate__skip'));
  for(const hit of gate.matchAll(/src="(\/images\/[^"]+)"/g))assert(existsSync('public'+hit[1]),id+' missing asset '+hit[1]);
  const quick=render({id,embedded:true,previewEntrance:true});
  assert(extractGate(quick).includes('mp-v9-open')&&!quick.includes('data-v6-start-music="true"')&&!quick.includes('<audio'));
  const blank=render({id,official:true,presentationVersion:'signature-v9',customization:{...officialFixture,hero:'',mainPhoto:'',gallery:[],tier}});
  assert(!blank.includes('/images/signature-v7/photos/'),id+' leaked placeholder photography for customer');
  const real=render({id,official:true,presentationVersion:'signature-v9',customization:{...officialFixture,tier}});
  assert(extractGate(real).includes('/test/cover.webp'),id+' should use customer cover');
  const focused=render({id,official:true,presentationVersion:'signature-v9',customization:{...officialFixture,tier,heroPosition:'25% 35%'}});assert(extractGate(focused).includes('object-position:25% 35%'),id+' preserve focal point');
  const studio=render({id,embedded:true});assert(studio.includes('data-invitation-phase="open"')&&!studio.includes('mp-v9-entrance'));
  const zip=renderSignatureInvitation(id,{...officialFixture,tier},[],'signature-v9');assert(zip.includes('signature-v9')&&!zip.includes('mp-v9-entrance')&&zip.includes('/test/cover.webp'));
  const active=renderToStaticMarkup(createElement(InvitationPresentation.Provider,{value:'signature-v9'},createElement(SignatureEntrance,{
   design,style:openingStyles[design.layout],names:['Nguyễn Thị Phương Anh rất dài','Trần Hoàng Minh Khôi rất dài'],date:'2027-02-20',dateLabel:'20 · 02 · 2027',
   guestName:'Khách mời riêng',guestGreeting:'formal',opening:true,onOpen(){},portrait:'/test/cover.webp',withMusic:true
  })));
  assert(active.includes('data-opening="opening"')&&active.includes('disabled=""')&&active.includes('aria-busy="true"'));
 }
 const receipt=extractGate(render({id:'love-on-a-roll'}));
 assert(receipt.includes('mp-v9-printer')&&receipt.includes('mp-v9-barcode'));
 assert(receipt.includes('data-v91-receipt="true"')&&receipt.includes('--mp-v9-duration:2880ms'));
 const pinnedReceipt=extractGate(render({id:'love-on-a-roll',presentationVersion:'signature-v9'}));
 assert(pinnedReceipt.includes('--mp-v9-duration:1840ms')&&!pinnedReceipt.includes('data-v91-receipt'));
 assert(patchCss.includes('translateY(calc(-100% + .38rem))')&&patchCss.includes('@keyframes mp-v91-receipt-feed'));
 assert(entranceCss.includes('mp-v9-print-card')&&entranceCss.includes('top:7%'));
 const doodle=extractGate(render({id:'little-big-day'}));assert(doodle.includes('doodle-rings.webp')&&doodle.includes('mp-v9-doodle-note'));
 // Doodle artwork must be visible in both the initial gate and the opened
 // invitation, even with customer photos. Do not invent sample photos.
 const art='/images/releases/signature-v2/doodle-couple.webp';
 const cover=html=>html.slice(html.indexOf('id="trang-chu"'),html.indexOf('</section>',html.indexOf('id="trang-chu"')));
 const doodleProps={id:'little-big-day',official:true,presentationVersion:LATEST_PRESENTATION,customization:{...officialFixture,tier:'199k',heroPosition:'25% 35%'}};
 const illustrated=render(doodleProps),illustratedGate=extractGate(illustrated),illustratedCover=cover(illustrated);
 assert(illustratedGate.includes('data-v91-doodle="true"')&&illustratedGate.includes(art)&&illustratedGate.includes('mp-v91-doodle-polaroid')&&illustratedGate.includes('/test/cover.webp'));
 assert(illustratedCover.includes('mp-v2-drawn-stage')&&illustratedCover.includes(art)&&illustratedCover.includes('collection-cover__secondary')&&illustratedCover.includes('/test/cover.webp')&&illustratedCover.includes('object-position:25% 35%'));
 assert(cover(render({id:'little-big-day',embedded:true})).includes(art));
 const blankDoodle=render({...doodleProps,customization:{...officialFixture,tier:'199k',hero:'',mainPhoto:'',gallery:[]}});
 assert(extractGate(blankDoodle).includes(art)&&cover(blankDoodle).includes(art)&&!extractGate(blankDoodle).includes('mp-v91-doodle-polaroid')&&!cover(blankDoodle).includes('collection-cover__secondary')&&!blankDoodle.includes('/images/signature-v7/photos/'));
 assert(!extractGate(render({...doodleProps,presentationVersion:'signature-v9'})).includes('data-v91-doodle'));
 const doodleZip=renderSignatureInvitation('little-big-day',{...officialFixture,tier:'199k'},[],LATEST_PRESENTATION);
 assert(cover(doodleZip).includes(art)&&cover(doodleZip).includes('/test/cover.webp')&&!doodleZip.includes('mp-v9-entrance'));
 const patchMigration=readFileSync('supabase/migrations/202612010010_signature_v9_1_default.sql','utf8');
 assert(patchMigration.includes("set default 'signature-v9.1'")&&!/update\s+public\.published_invitations/i.test(patchMigration));
 const migration=readFileSync('supabase/migrations/202612010009_signature_v9_default.sql','utf8');
 assert(migration.includes("set default 'signature-v9'")&&!/update\s+public\.published_invitations/i.test(migration));
 console.log('PASS: 56 distinct V9 concepts, '+modes.size+' physical mechanisms, '+frames.size+' animation timelines, 56 unchanged V8 + 56 unchanged V9 official fingerprints, restored Little Big Day gate/cover/ZIP, gradual Love Receipt feed, one-tap/silent quick view, customer-photo and ZIP safety. V9 extra CSS gzip '+Math.round(gzipSync(entranceCss).length/1024)+' KiB.');
}finally{await vite.close();}
