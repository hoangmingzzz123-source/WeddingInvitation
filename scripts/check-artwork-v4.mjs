import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const root='public/images/releases/signature-v4';
const files=readdirSync(root).filter(x=>x.endsWith('.webp'));
assert.equal(files.length,48);
const hashes=new Set();
let bytes=0;
for(const file of files){
  const asset=root+'/'+file;
  const info=await sharp(asset).metadata();
  assert(info.format==='webp'&&info.hasAlpha&&info.width<=228&&info.height<=228,'Invalid raster '+file);
  const size=statSync(asset).size;
  assert(size<45000,'Oversized illustration '+file);bytes+=size;
  hashes.add(createHash('sha256').update(readFileSync(asset)).digest('hex'));
}
assert.equal(hashes.size,48);
assert(bytes<1_200_000);
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const manifest=JSON.parse(readFileSync('src/data/releases/signature-v1.json','utf8'));
  for (const [id,{design}] of Object.entries(manifest.profiles)){
    const html=renderToStaticMarkup(createElement(SignatureDemo,{id,presentationVersion:'signature-v4'}));
    assert(html.includes('data-presentation-version="signature-v4"'));
    const chapters=[...html.matchAll(/<div class="mp-v4-chapter-art[^"]*"[^>]*>(.*?)<\/div>/gs)];
    assert(chapters.length>2,id+' missing chapter images');
    for (const [,chapter] of chapters){
      assert.equal((chapter.match(/<img /g)||[]).length,1,id+' duplicate chapter art');
      assert(!chapter.includes('<svg'),id+' vector chapter mark');
      if(['doodle-card','garden-ballroom'].includes(design.layout))assert(chapter.includes('/signature-v2/'),id+' existing art lost');
      else assert(chapter.includes('/signature-v4/'),id+' new art missing');
    }
    if(!['doodle-card','garden-ballroom'].includes(design.layout))assert(files.includes(design.layout+'.webp'),id+' missing raster');
  }
  console.log('PASS: 48 unique generated WebPs, '+Math.round(bytes/1024)+' KiB total; 48 invitation previews use one raster illustration per chapter.');
}finally{await vite.close();}
