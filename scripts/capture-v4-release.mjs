// Capture the V4 handover renderer once; never overwrite the manifest.
import { createServer } from 'vite';import { createElement } from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {createHash} from 'node:crypto';import {readFileSync,writeFileSync,existsSync} from 'node:fs';import assert from 'node:assert/strict';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';
const filename='src/data/releases/signature-v4-golden.json';assert(!existsSync(filename),'V4 manifest is immutable');
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
 const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');const baseline=JSON.parse(readFileSync('src/data/releases/signature-v1.json','utf8'));const hashes={};
 for(const [id,profile] of Object.entries(baseline.profiles)){
  const html=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier:profile.tier},presentationVersion:'signature-v4'})));
  hashes[id]=createHash('sha256').update(html).digest('hex');
 }
 writeFileSync(filename,JSON.stringify({version:'signature-v4',baselineCommit:'a2e7b1ccd5f1fa6dfbcf08d968e059715efb9dfc',cssSha256:createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v4.css')).digest('hex'),baseCssSha256:createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v4-base.css')).digest('hex'),hashes},null,2)+'\n');
 console.log('Captured',Object.keys(hashes).length,'V4 render fingerprints');
}finally{await vite.close();}
