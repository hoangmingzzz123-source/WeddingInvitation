// Maintainer utility: run intentionally before a release is superseded.
// Do not overwrite an already published version's manifest.
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createHash } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { officialFixture, withFrozenDate, legacyRenderHash } from './release-fixture.mjs';

const filename='src/data/releases/signature-v1.json';
assert(!existsSync(filename),'Release manifest already exists; versioned releases are immutable.');
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const profiles={};
  for(const template of weddingTemplates.filter(t=>t.route?.startsWith('/demo/'))) {
    const html=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id:template.id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier:template.tier}})));
    const label=html.match(/class="collection-cover__eyebrow">([^<]+)</)?.[1];
    assert(label,'Missing cover label for '+template.id);
    profiles[template.id]={tier:template.tier,label:label.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>'),design:getTemplateDesign(template.id),legacyRenderSha256:legacyRenderHash(html)};
  }
  writeFileSync(filename,JSON.stringify({version:'signature-v1',baselineCommit:'bead1868fb9ab47a00e23eb906363f7aaf07ef87',profiles},null,2)+'\n');
  console.log('Captured',Object.keys(profiles).length,'immutable release profiles.');
} finally {await vite.close();}
