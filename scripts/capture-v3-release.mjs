// Capture the V3 handover renderer once; never overwrite the manifest.
import { createServer } from 'vite';import { createElement } from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {createHash} from 'node:crypto';import {readFileSync,writeFileSync,existsSync} from 'node:fs';import assert from 'node:assert/strict';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';
const filename='src/data/releases/signature-v3-golden.json';assert(!existsSync(filename),'V3 manifest is immutable');
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try {
 const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');const baseline=JSON.parse(readFileSync('src/data/releases/signature-v1.json','utf8'));const hashes={};
 for(const [id,profile] of Object.entries(baseline.profiles)){
  const html=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier:profile.tier},presentationVersion:'signature-v3'})));
  hashes[id]=createHash('sha256').update(html).digest('hex');
 }
 writeFileSync(filename,JSON.stringify({version:'signature-v3',baselineCommit:'bf6324b6bba246758557e3bbccef73533f69894c',cssSha256:createHash('sha256').update(readFileSync('src/styles/invitation-presentation-v3.css')).digest('hex'),hashes},null,2)+'\n');
 console.log('Captured',Object.keys(hashes).length,'V3 render fingerprints');
}finally{await vite.close();}
