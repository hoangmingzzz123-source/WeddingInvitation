import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

// Vite's SSR loader resolves extensionless imports and JSON; Vercel's Node ESM
// runtime may not. Exercise the emitted JS directly under Node, not via Vite.
const dir=fs.mkdtempSync(path.join(process.cwd(),'.node-runtime-'));
const files=['api/customer-media.ts','api/wedding-gifts.ts','server/customerMedia.ts','server/studioDraftCleanup.ts','server/weddingMemories.ts','server/driveSync.ts','server/invitationGuests.ts',
  'src/data/weddingMusic.ts','src/data/weddingGifts.ts','src/data/boothCopy.ts','src/data/signatureExperience.ts','src/data/studioEditions.ts','src/data/templateDesigns.ts','src/data/presentationVersions.ts','src/data/vietQr.ts','src/utils/marketingSource.ts','src/data/releases/signature-v1.json'];
try {
  for(const file of files) {
    const target=path.join(dir,file.replace(/\.ts$/,'.js'));
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,file.endsWith('.json')?fs.readFileSync(file):ts.transpileModule(fs.readFileSync(file,'utf8'),{
      compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText);
  }
  const {default:handler}=await import(pathToFileURL(path.join(dir,'api/customer-media.js')).href);
  const result=await handler.fetch(new Request('https://test.invalid/api/customer-media?action=templates',{method:'POST',body:'{}'}));
  assert.equal(result.status,401);
  assert.match(result.headers.get('content-type'),/application\/json/);
  const {default:gifts}=await import(pathToFileURL(path.join(dir,'api/wedding-gifts.js')).href);
  const giftsResponse=await gifts.fetch(new Request('https://test.invalid/api/wedding-gifts?action=admin-config',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}));
  assert.equal(giftsResponse.status,401);
  console.log('PASS: customer-media and Wedding Gifts Node ESM startup and unauthenticated admin rejection.');
} finally {fs.rmSync(dir,{recursive:true,force:true});}
