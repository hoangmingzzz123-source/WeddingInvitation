// Capture real renderer text/palette/selected photo for catalogue cover artwork.
// The PNG/WebP artwork is a static composition of the same live content,
// not a generic stock wedding photo. This script doesn't alter the website.
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {signaturePhotoStory}=await vite.ssrLoadModule('/src/data/signaturePhotoStories.ts');
  const {signatureV6Layouts}=await vite.ssrLoadModule('/src/data/signatureExperience.ts');
  const {getTemplateDesign}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const {weddingTemplates}=await vite.ssrLoadModule('/src/data/templates.ts');
  const rows=[...signatureV6Layouts,'the-love-gazette','love-on-a-roll'].map(id=>{
    const template=weddingTemplates.find(x=>x.id===id),design=getTemplateDesign(id),story=signaturePhotoStory(id,design);
    const html=renderToStaticMarkup(createElement(SignatureDemo,{id,embedded:true,showPhotoDisclaimer:false}));
    const names=html.match(/<h1[^>]*><span>(.*?)<\/span><i>&amp;<\/i><span>(.*?)<\/span><\/h1>/);
    const date=html.match(/<time dateTime="[^"]+">([^<]+)<\/time>/);
    assert(names&&date,'Expected names/date from opened cover '+id);
    return {id,name:template.name,style:template.style,design,story,names:names.slice(1),date:date[1],filename:signatureV6Layouts.includes(id)?id+'.webp':'v7-'+id+'.webp'};
  });
  writeFileSync(process.argv[2]||'/tmp/signature-v7-cover-data.json',JSON.stringify(rows,null,2));
  console.log('Prepared live cover content for '+rows.length+' catalogue artwork previews.');
}finally{await vite.close()}
