// Capture V6 handover markup from the release before V7 changes.
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';
const filename='src/data/releases/signature-v6-golden.json';
assert(!existsSync(filename),'V6 manifest is immutable');
const hash=s=>createHash('sha256').update(s).digest('hex');
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
 const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
 const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
 const hashes={};
 for(const {id,tier} of weddingTemplates.filter(t=>t.route&&!t.externalUrl)){
  hashes[id]=hash(withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,official:true,showPhotoDisclaimer:false,customization:{...officialFixture,tier},presentationVersion:'signature-v6'}))));
 }
 writeFileSync(filename,JSON.stringify({version:'signature-v6',baselineCommit:'b74a41cea8b0f33d207b37db2af8be74f3786d3c',cssSha256:hash(readFileSync('public/invitation-styles/signature-v6.css')),hashes},null,2)+'\n');
 console.log('Captured '+Object.keys(hashes).length+' V6 handover fingerprints');
}finally{await vite.close()}
