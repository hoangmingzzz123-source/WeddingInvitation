import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync, existsSync } from 'node:fs';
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
  }
  assert.deepEqual(failures,[],'Legacy golden SSR changed');
  for(const [id,marker] of Object.entries({'little-big-day':'doodle-couple.webp','garden-ballad':'garden-couple.webp','velvet-nocturne':'mp-v2-engraving','love-on-a-roll':'mp-v2-feed-window'})){
    const entry=weddingTemplates.find(t=>t.id===id);assert(entry.thumbnail.includes('/images/releases/signature-v2/')&&existsSync('public'+entry.thumbnail),'Missing revised catalogue cover: '+id);
    const demo=renderToStaticMarkup(createElement(SignatureDemo,{id}));
    assert(demo.includes(marker),'Missing art/entrance: '+id);
    for(const [,path] of demo.matchAll(/src="(\/images\/releases\/signature-v2\/[^"]+\.webp)"/g))assert(existsSync('public'+path),'Missing art '+path);
    assert(renderSignatureInvitation(id,{...officialFixture},[],'signature-v1').includes('data-presentation-version="signature-v1"'));
    assert(renderSignatureInvitation(id,{...officialFixture},[],'signature-v2').includes('data-presentation-version="signature-v2"'));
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
  console.log('PASS: frozen SSR for 48 legacy templates, V2 scope, customer photos, old/new ZIP renderer and additive version migration contract.');
} finally {await vite.close();}
