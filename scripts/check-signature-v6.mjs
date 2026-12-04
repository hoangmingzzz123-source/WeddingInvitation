import {oldAudioMarkup} from './pinned-audio-compat.mjs';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import sharp from 'sharp';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';

const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
  const {signatureV6Layouts,getSignatureV6Concept,getSignatureInteraction}=await vite.ssrLoadModule('/src/data/signatureExperience.ts');
  const {presentationStylesHref}=await vite.ssrLoadModule('/src/data/presentationStyles.ts');
  const {allWeddingMusicTracks}=await vite.ssrLoadModule('/src/data/weddingMusic.ts');
  const {getHandoverChecks}=await vite.ssrLoadModule('/src/utils/handoverChecks.ts');
  const {LATEST_PRESENTATION,publishedPresentation,releasedTemplateProfile}=await vite.ssrLoadModule('/src/data/presentationVersions.ts');
  const {getStudioEdition}=await vite.ssrLoadModule('/src/data/studioEditions.ts');
  const templates=weddingTemplates.filter(item=>item.route&&!item.externalUrl&&!getStudioEdition(item.id));
  assert.equal(templates.length,56);
  assert.equal(signatureV6Layouts.length,8);
  assert.equal(LATEST_PRESENTATION,'signature-v9.5');
  assert.equal(publishedPresentation('signature-v5'),'signature-v5');
  assert.equal(publishedPresentation('signature-v6'),'signature-v6');
  assert.equal(publishedPresentation(null),'signature-v1');
  assert.equal(presentationStylesHref('signature-v1'),undefined);
  const css=readFileSync('public'+presentationStylesHref('signature-v6'),'utf8');
  assert(css.includes('prefers-reduced-motion:reduce'));
  assert(css.includes('@keyframes mp-chapter-v2-pencil-pop')&&css.includes('@keyframes mp-chapter-v3-film'),'New stylesheet lost legacy animation keyframes');
  assert(!css.includes('data-presentation-version="signature-v5"'));
  for(const version of ['signature-v2','signature-v3','signature-v4','signature-v5','signature-v6']){
    assert(existsSync('public'+presentationStylesHref(version)),version);
    assert(readFileSync('public'+presentationStylesHref(version),'utf8').includes('data-presentation-version="'+version+'"'));
  }
  assert(!readFileSync('src/main.tsx','utf8').includes('invitation-presentation-v5.css'),'Catalogue should not load invite release CSS at startup');
  const v6Golden=JSON.parse(readFileSync('src/data/releases/signature-v6-golden.json','utf8'));
  assert.equal(createHash('sha256').update(css).digest('hex'),v6Golden.cssSha256,'Pinned V6 CSS changed');
  const renderedEffects=new Set(),thumbs=new Set();
  const sitemap=readFileSync('public/sitemap.xml','utf8');
  const render=props=>withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,props)));
  for(const template of templates){
    const id=template.id,design=getTemplateDesign(id),effect=getSignatureInteraction(design.layout);
    const pinned=render({id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier:template.tier},presentationVersion:'signature-v6'});
    assert.equal(createHash('sha256').update(oldAudioMarkup(pinned,getTemplateDesign(id),getSignatureInteraction(getTemplateDesign(id).layout))).digest('hex'),v6Golden.hashes[id],'Pinned V6 handover changed: '+id);
    const html=render({id,presentationVersion:'signature-v6'});
    assert(html.includes('data-presentation-version="signature-v6"'),id);
    assert(html.includes('Xem ngay nội dung thiệp'),id+' no skip');
    assert(html.includes('mp-v6-quick-trigger') && html.includes('mp-v6-map-placeholder'),id+' missing quick info or lazy map');
    assert(!/src="https:\/\/www\.google\.com\/maps\?/.test(html),id+' map starts before request');
    assert(html.includes('Xem lại mở thiệp'),id+' missing replay');
    assert(html.includes('data-v6-start-music="true"'),id+' sound must be tied to opening button');
    if(effect){
      assert(html.includes('data-signature-effect="'+effect.effect+'"')&&html.includes('mp-v6-gate'),id+' wrong opening');
      assert(css.includes('[data-signature-effect="'+effect.effect+'"]'),id+' no animation CSS');
      assert(effect.duration>=500&&effect.duration<=1100,id+' entrance too long');
      assert(!renderedEffects.has(effect.effect),id+' duplicate effect');
      renderedEffects.add(effect.effect);
    }
    const quick=render({id,presentationVersion:'signature-v6',embedded:true,previewEntrance:true});
    assert(quick.includes('data-invitation-phase="closed"')&&!quick.includes('data-v6-start-music="true"')&&!quick.includes('<audio'),id+' quick preview must remain silent');
    const hidden=['events','video','qr','guestbook','venue','rsvp'];
    const official=render({id,official:true,presentationVersion:'signature-v6',customization:{...officialFixture,hiddenSections:hidden}});
    for(const anchor of ['su-kien','video','mung-cuoi','loi-chuc','dia-diem','xac-nhan'])assert(!official.includes('id="'+anchor+'"'),id+' hidden section '+anchor);
    const numbers=[...official.matchAll(/data-chapter-number="(\d+)"/g)].map(hit=>Number(hit[1]));
    assert.deepEqual(numbers,numbers.map((_,index)=>index+1),id+' numbering gap');
    const archive=renderSignatureInvitation(id,{...officialFixture},[],'signature-v6');
    assert(archive.includes('data-cover-layout="'+design.layout+'"')&&!archive.includes('mp-v6-gate')&&allWeddingMusicTracks.some(track=>archive.includes(track.url)),id+' invalid ZIP renderer');
    if(signatureV6Layouts.includes(id)){
      const c=getSignatureV6Concept(id);
      assert(releasedTemplateProfile(id)&&sitemap.includes('/demo/'+id),id+' missing profile/route');
      assert(archive.includes(c.art.src)&&archive.includes('/test/cover.webp'),id+' missing art or private cover');
      assert.equal(template.thumbnail,'/images/collection/'+id+'.webp',id+' expected actual cover preview');
      for(const [uri,max] of [[c.art.src,150000],[c.art.thumbnail,80000]]){
        assert(statSync('public'+uri).size<max,id+' overloaded artwork');
        const image=await sharp('public'+uri).metadata();
        assert(image.format==='webp'&&image.hasAlpha&&image.width<=342&&image.height<=342,id+' invalid raster');
      }
      const hash=createHash('sha256').update(readFileSync('public'+template.thumbnail)).digest('hex');
      assert(!thumbs.has(hash),id+' duplicate thumbnail');thumbs.add(hash);
    }else{
      const v5=render({id,official:true,presentationVersion:'signature-v5',customization:officialFixture});
      assert(v5.includes('data-presentation-version="signature-v5"')&&!v5.includes('mp-v6-')&&!v5.includes('data-signature-effect='),id+' V6 leaked to pinned invitation');
    }
  }
  assert.equal(renderedEffects.size,20);
  assert.equal(templates.filter(t=>t.homepageFeatured).length,9);
  const audioHashes=new Set();
  for(const track of allWeddingMusicTracks){
    const wave=readFileSync('public'+track.url);
    assert(track.url.endsWith('.mp3')&&wave.length>1000);
    audioHashes.add(createHash('sha256').update(wave).digest('hex'));
  }
  assert.equal(audioHashes.size,2);
  assert.deepEqual(allWeddingMusicTracks.map(t=>t.id),['le-duong','goi-con-tim']);
  const warnings=getHandoverChecks({brideName:'A'.repeat(38),groomName:'',weddingDate:'2027-02-30',weddingTime:'25:80',venue:'',address:'',message:'',coverUrl:''},{confirmed:false,published:false});
  for(const check of ['names','name-length','common-date','common-time','common-venue','confirmed','published'])
    assert(warnings.some(item=>item.id===check&&item.severity!=='ok'),check+' expected preflight warning');
  console.log('PASS: 56 V6 renders/exports, 20 distinct opening cues, silent quick-view, 8 optimized raster sets, 2 curated MP3 tracks, pinned V5 and handover validation.');
}finally{await vite.close()}
