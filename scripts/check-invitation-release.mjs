import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, existsSync } from 'node:fs';
import {createHash} from 'node:crypto';
import { officialFixture, withFrozenDate, legacyRenderHash } from './release-fixture.mjs';

const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {publishedPresentation,releasedTemplateProfile}=await vite.ssrLoadModule('/src/data/presentationVersions.ts');
  const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
  const manifest=JSON.parse(readFileSync('src/data/releases/signature-v1.json','utf8'));
  assert.equal(publishedPresentation(undefined),'signature-v1');
  assert.equal(publishedPresentation('signature-v1'),'signature-v1');
  assert.equal(publishedPresentation('signature-v2'),'signature-v2');
  assert.equal(publishedPresentation('unrecognized'),'signature-v1');
  const v2Golden=JSON.parse(readFileSync('src/data/releases/signature-v2-golden.json','utf8'));
  assert.equal(createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v2.css')).digest('hex'),v2Golden.cssSha256,'Existing V2 CSS changed');
  assert.equal(publishedPresentation('signature-v3'),'signature-v3');
  assert.equal(publishedPresentation('signature-v4'),'signature-v4');
  const v3Golden=JSON.parse(readFileSync('src/data/releases/signature-v3-golden.json','utf8'));
  assert.equal(createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v3.css')).digest('hex'),v3Golden.cssSha256,'Existing V3 CSS changed');
  assert.equal(publishedPresentation('signature-v5'),'signature-v5');
  assert.equal(publishedPresentation('signature-v6'),'signature-v6');
  assert.equal(publishedPresentation('signature-v7'),'signature-v7');
  assert.equal(publishedPresentation('signature-v8'),'signature-v8');
  assert.equal(publishedPresentation('signature-v9'),'signature-v9');
  assert.equal(publishedPresentation('signature-v9.1'),'signature-v9.1');
  assert.equal(publishedPresentation('signature-v9.2'),'signature-v9.2');
  assert.equal(publishedPresentation('signature-v9.3'),'signature-v9.3');
  assert.equal(publishedPresentation('signature-v9.4'),'signature-v9.4');
  assert.equal(publishedPresentation('signature-v9.5'),'signature-v9.5');
  const v4Golden=JSON.parse(readFileSync('src/data/releases/signature-v4-golden.json','utf8'));
  assert.equal(createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v4.css')).digest('hex'),v4Golden.cssSha256,'Existing V4 CSS changed');
  assert.equal(createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v4-base.css')).digest('hex'),v4Golden.baseCssSha256,'Existing V4 base CSS changed');
  const v5Golden=JSON.parse(readFileSync('src/data/releases/signature-v5-golden.json','utf8'));
  assert.equal(createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v5.css')).digest('hex'),v5Golden.cssSha256,'Existing V5 CSS changed');
  const v5Failures=[];
  const v4Failures=[];
  const v3Failures=[];
  const v2Failures=[];
  const failures=[];
  for(const [id,profile] of Object.entries(manifest.profiles)){
    assert.equal(releasedTemplateProfile(id).tier,profile.tier);
    const props={id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier:profile.tier}};
    const v1=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{...props,presentationVersion:'signature-v1'})));
    const fallback=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,props)));
    if(legacyRenderHash(v1)!==profile.legacyRenderSha256)failures.push(id);
    assert.equal(v1,fallback,'Missing pin must use legacy content: '+id);
    assert(!v1.includes('mp-v2-')&&!v1.includes('/images/releases/signature-v2/'),'New art leaked to old release: '+id);
    const v2=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{...props,presentationVersion:'signature-v2'})));
    assert(v2.includes('data-presentation-version="signature-v2"')&&v2.includes('mp-v2-'));
    assert(v2.includes('/test/cover.webp'),'V2 must not replace customer cover: '+id);
    if(createHash('sha256').update(v2).digest('hex')!==v2Golden.hashes[id])v2Failures.push(id);
    assert(!v2.includes('mp-v3-'),'V3 artwork leaked into V2: '+id);
    const v3=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{...props,presentationVersion:'signature-v3'})));
    assert(v3.includes('data-presentation-version="signature-v3"')&&v3.includes('data-artwork="'+profile.design.layout+'"')&&v3.includes('mp-v3-chapter-mark'),'Missing unique V3 art '+id);
    assert(v3.includes('/test/cover.webp')&&v3.includes('/test/gallery-a.webp'),'Customer photo changed: '+id);
    assert(v3.includes('Gửi lời hồi đáp'),'RSVP unavailable: '+id);
    if(createHash('sha256').update(v3).digest('hex')!==v3Golden.hashes[id])v3Failures.push(id);
    const v4=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{...props,presentationVersion:'signature-v4'})));
    assert(v4.includes('data-presentation-version="signature-v4"')&&v4.includes('mp-v4-chapter-art'),'Raster release missing '+id);
    assert(!/mp-v3-artmark|mp-v3-chapter-mark|mp-v2-engraving|mp-v2-receipt-stamp|mp-v2-family-ornament/.test(v4),'Vector illustration leaked: '+id);
    assert(v4.includes('/test/cover.webp')&&v4.includes('/test/gallery-a.webp'),'Customer photo changed in V4: '+id);
    assert(v4.includes('Gửi lời hồi đáp'),'V4 RSVP unavailable: '+id);
    if(createHash('sha256').update(v4).digest('hex')!==v4Golden.hashes[id])v4Failures.push(id);
    const v5=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{...props,presentationVersion:'signature-v5'})));
    if(createHash('sha256').update(v5).digest('hex')!==v5Golden.hashes[id])v5Failures.push(id);
    assert(v5.includes('data-presentation-version="signature-v5"')&&v5.includes('mp-v5-kicker-row'),'V5 release missing '+id);
    assert(v5.includes('/test/cover.webp')&&v5.includes('/test/gallery-a.webp')&&v5.includes('Gửi lời hồi đáp'),'V5 customer content lost '+id);
    assert(!/mp-v4-chapter-art|mp-v3-artmark|mp-v2-engraving/.test(v5),'Previous ornaments leaked: '+id);
    for(const [,path] of v4.matchAll(/src="(\/images\/releases\/signature-v[24]\/[^"]+\.webp)"/g))assert(existsSync('public'+path),'Missing V4 artwork '+path);
  }
  assert.deepEqual(failures,[],'Legacy golden SSR changed');
  assert.deepEqual(v2Failures,[],'V2 golden SSR changed');
  assert.deepEqual(v3Failures,[],'V3 golden SSR changed');
  assert.deepEqual(v4Failures,[],'V4 golden SSR changed');
  assert.deepEqual(v5Failures,[],'V5 golden SSR changed');
  for(const [id,marker] of Object.entries({'little-big-day':'doodle-couple.webp','garden-ballad':'garden-couple.webp','velvet-nocturne':'velvet-locket.webp','love-on-a-roll':'mp-v2-feed-window'})){
    const entry=weddingTemplates.find(t=>t.id===id);assert((id==='love-on-a-roll'?entry.thumbnail==='/images/collection/v7-love-on-a-roll.webp':entry.thumbnail.includes('/images/releases/signature-v2/'))&&existsSync('public'+entry.thumbnail),'Missing revised catalogue cover: '+id);
    const demo=renderToStaticMarkup(createElement(SignatureDemo,{id,presentationVersion:'signature-v5'}));
    assert(demo.includes(marker),'Missing art/entrance: '+id);
    for(const [,path] of demo.matchAll(/src="(\/images\/releases\/signature-v2\/[^"]+\.webp)"/g))assert(existsSync('public'+path),'Missing art '+path);
    assert(renderSignatureInvitation(id,{...officialFixture},[],'signature-v1').includes('data-presentation-version="signature-v1"'));
    assert(renderSignatureInvitation(id,{...officialFixture},[],'signature-v2').includes('data-presentation-version="signature-v2"'));
    assert(renderSignatureInvitation(id,{...officialFixture},[],'signature-v4').includes('data-presentation-version="signature-v4"'));
  }
  const css=readFileSync('src/styles/invitation-presentation-v2.css','utf8');
  // Every rule that can change UI must begin with the release root. Keyframes
  // are allowed; their names are namespaced/used only in the V2 release.
  for(const line of css.split('\n').map(l=>l.trim()))if(line.startsWith('.'))assert(line.startsWith('.collection-design[data-presentation-version="signature-v2"]'),'Unscoped V2 CSS: '+line);
  assert(css.includes('prefers-reduced-motion:reduce'));
  const sql=readFileSync('supabase/migrations/202612010001_pin_invitation_presentation.sql','utf8');
  assert(sql.includes("set presentation_version = 'signature-v1'"));
  assert(sql.includes("alter column presentation_version set default 'signature-v2'"));
  assert(sql.includes('Published invitation presentation is pinned'));
  for(const file of ['src/styles/invitation-presentation-v3-base.css','src/styles/invitation-presentation-v3.css']){
    const text=readFileSync(file,'utf8');
    for(const line of text.split('\n').map(l=>l.trim()))if(line.startsWith('.'))assert(line.startsWith('.collection-design[data-presentation-version="signature-v3"]'),'Unscoped V3 rule: '+line);
  }
  assert(readFileSync('supabase/migrations/202612010002_signature_v3_default.sql','utf8').includes("alter column presentation_version set default 'signature-v3'"));
  for(const file of ['src/styles/invitation-presentation-v4-base.css','src/styles/invitation-presentation-v4.css']){
    for(const line of readFileSync(file,'utf8').split('\n').map(l=>l.trim()))if(line.startsWith('.'))assert(line.startsWith('.collection-design[data-presentation-version="signature-v4"]'),'Unscoped V4 rule: '+line);
  }
  assert(readFileSync('supabase/migrations/202612010003_signature_v4_default.sql','utf8').includes("alter column presentation_version set default 'signature-v4'"));
  assert(readFileSync('supabase/migrations/202612010004_signature_v5_default.sql','utf8').includes("alter column presentation_version set default 'signature-v5'"));
  assert(readFileSync('supabase/migrations/202612010005_signature_v6_default.sql','utf8').includes("alter column presentation_version set default 'signature-v6'"));
  assert(readFileSync('supabase/migrations/202612010006_signature_v7_default.sql','utf8').includes("alter column presentation_version set default 'signature-v7'"));
  assert(readFileSync('supabase/migrations/202612010007_signature_v8_default.sql','utf8').includes("alter column presentation_version set default 'signature-v8'"));
  console.log('PASS: 240 V1/V2/V3/V4/V5 golden render fingerprints, no vector chapter marks, original customer photos and versioned exports.');
} finally {await vite.close();}
