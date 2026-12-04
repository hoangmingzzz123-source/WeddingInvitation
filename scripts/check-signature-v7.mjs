import {oldAudioMarkup} from './pinned-audio-compat.mjs';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import sharp from 'sharp';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';

const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const {signaturePhotoThemes,signaturePhotoStoryIds,signaturePhotoStory}=await vite.ssrLoadModule('/src/data/signaturePhotoStories.ts');
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {signatureV6Layouts,getSignatureInteraction}=await vite.ssrLoadModule('/src/data/signatureExperience.ts');
  const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
  const recommended=[
    'little-big-day','the-wedding-journal','love-on-a-roll','sealed-with-love',
    'tui-minh-cuoi-roi','afterglow-premiere','art-deco-royal','summer-postcard',
    'vuon-olive','lua-son','thu-gui-ngay-xua',
  ];
  assert.deepEqual(weddingTemplates.filter(t=>t.recommended).map(t=>t.id),recommended);
  assert.deepEqual(weddingTemplates.filter(t=>t.homepageFeatured).map(t=>t.id),recommended);
  assert.equal(weddingTemplates.find(t=>t.id==='hy-su-do-son')?.route,'/demo/hy-su-do-son');
  const {TemplateGallery}=await vite.ssrLoadModule('/src/components/TemplateGallery.tsx');
  const gallery=renderToStaticMarkup(createElement(TemplateGallery));
  const galleryIds=[...gallery.matchAll(/class="template-card__link" href="\/demo\/([^"]+)"/g)].map(([,id])=>id);
  assert.deepEqual(galleryIds,recommended,'Homepage must render every recommendation in catalogue order');
  const {getStudioEdition}=await vite.ssrLoadModule('/src/data/studioEditions.ts');
  const internal=weddingTemplates.filter(t=>t.route&&!t.externalUrl&&!getStudioEdition(t.id));
  assert.equal(internal.length,56);
  assert.deepEqual([...signaturePhotoStoryIds].sort(),internal.map(t=>t.id).sort());
  const photoHashes=new Set(),thumbnailHashes=new Set(),themes=new Set();
  for(const theme of signaturePhotoThemes)for(let i=0;i<4;i++){
    const file='public/images/signature-v7/photos/'+theme+'-'+i+'.webp';
    const info=await sharp(file).metadata();
    assert(info.format==='webp'&&Math.min(info.width,info.height)>=580&&Math.max(info.width,info.height)<=1000,theme+' photo dimensions');
    assert(statSync(file).size<=185000,theme+' photo size budget');
    const hash=createHash('sha256').update(readFileSync(file)).digest('hex');assert(!photoHashes.has(hash),'Duplicate image '+file);photoHashes.add(hash);
  }
  const v7Golden=JSON.parse(readFileSync('src/data/releases/signature-v7-golden.json','utf8'));
  const render=props=>withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,props)));
  for(const {id,thumbnail,tier} of internal){
    const pinned=render({id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier},presentationVersion:'signature-v7'});
    assert.equal(createHash('sha256').update(oldAudioMarkup(pinned,getTemplateDesign(id),getSignatureInteraction(getTemplateDesign(id).layout))).digest('hex'),v7Golden.hashes[id],'Pinned V7 handover changed: '+id);
    const design=getTemplateDesign(id),story=signaturePhotoStory(id,design),effect=getSignatureInteraction(design.layout);
    themes.add(story.theme);
    const html=render({id,presentationVersion:'signature-v7'}),opening=html.slice(html.indexOf('class="invitation-gate'),html.indexOf('<nav class="signature-nav"'));
    assert(html.includes('data-presentation-version="signature-v7"'),id);
    assert.equal((opening.match(/<(?:button)\b/g)||[]).length,1,id+' opening should have exactly one native button');
    assert(opening.includes('mp-v7-opening-touch')&&opening.includes('aria-label="Mở thiệp"')&&opening.includes('data-v6-start-music="true"'),id+' opening touch');
    assert(!opening.includes('invitation-gate__skip'),id+' redundant skip');
    if(effect)assert(opening.includes('data-signature-effect="'+effect.effect+'"'),id+' missing choreography');
    for(const path of [story.hero,...story.gallery])assert(html.includes(path),id+' incorrect themed photograph: '+path);
    const quick=render({id,presentationVersion:'signature-v7',embedded:true,previewEntrance:true});
    assert(quick.includes('mp-v7-opening-touch')&&!quick.includes('data-v6-start-music="true"')&&!quick.includes('<audio'),id+' silent preview');
    const published=render({id,official:true,presentationVersion:'signature-v7',customization:{...officialFixture,tier}});
    assert(published.includes('/test/cover.webp')&&published.includes('/test/gallery-a.webp')&&!published.includes('/images/signature-v7/photos/'),id+' published photo replaced');
    const blank=render({id,official:true,presentationVersion:'signature-v7',customization:{bride:'A',groom:'B',tier}});
    assert(!blank.includes('/images/signature-v7/photos/')&&blank.includes('collection-cover__stationery'),id+' demo photos appeared on official empty record');
    const customer=render({id,presentationVersion:'signature-v7',embedded:true,customization:{mainPhoto:'/test/main.webp',tier}});
    assert(customer.includes('/test/main.webp')&&!customer.includes('/images/signature-v7/photos/'),id+' customer preview must not mix with stock demo photos');
    const zip=renderSignatureInvitation(id,officialFixture,[],'signature-v7');
    assert(zip.includes('/test/cover.webp')&&!zip.includes('mp-v7-opening-touch')&&!zip.includes('/images/signature-v7/photos/'),id+' exported image/pin');
    if(signatureV6Layouts.includes(id)){
      assert.equal(thumbnail,'/images/collection/'+id+'.webp');
      const file='public'+thumbnail,info=await sharp(file).metadata();
      assert(info.format==='webp'&&!info.hasAlpha&&info.width>=600&&info.height>=750&&info.width/info.height===.8,id+' cover must be a full 4:5 card preview');
      const hash=createHash('sha256').update(readFileSync(file)).digest('hex');assert(!thumbnailHashes.has(hash));thumbnailHashes.add(hash);
    }
  }
  assert.equal(themes.size,signaturePhotoThemes.length);assert.equal(thumbnailHashes.size,8);
  const css=readFileSync('public/invitation-styles/signature-v7.css','utf8');
  assert.equal(createHash('sha256').update(css).digest('hex'),v7Golden.cssSha256,'Pinned V7 CSS changed');
  assert(css.includes('mp-v7-open-halo')&&css.includes('prefers-reduced-motion:reduce')&&css.includes('[data-design="newsprint"]')&&css.includes('{filter:none;}'));
  assert(!readFileSync('public/invitation-styles/signature-v6.css','utf8').includes('mp-v7-opening-touch'));
  console.log('PASS: 56 themed previews and one-touch openings, 8 full card covers, '+photoHashes.size+' unique photos, exact 9 recommendations and customer/photo/version safety.');
}finally{await vite.close()}
