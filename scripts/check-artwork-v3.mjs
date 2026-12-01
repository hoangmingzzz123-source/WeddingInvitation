// Validate real vector rasterization (not just string uniqueness) for every design.
// Optional --preview creates a disposable contact sheet outside the repository.
import {createServer} from 'vite';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
 const {INVITATION_ART}=await vite.ssrLoadModule('/src/data/invitationArtDirection.ts');
 const {templateDesigns}=await vite.ssrLoadModule('/src/data/templateDesigns.ts');
 const designs=Object.entries(templateDesigns).filter(([,design])=>Object.hasOwn(INVITATION_ART,design.layout)),artKeys=Object.keys(INVITATION_ART);
 assert.equal(designs.length,48);assert.equal(artKeys.length,48);
 const identities=new Set(),penPaths=new Set(),renders=new Set(),motions=new Set(),materials=new Set(),tiles=[];
 const W=180,H=148,COLS=8;
 for(let i=0;i<designs.length;i++){
  const [id,design]=designs[i],a=INVITATION_ART[design.layout];
  assert(a?.drawing&&a?.detail&&a?.name&&a?.button,'Missing art direction '+id);
  assert(!identities.has(a.name)&&!penPaths.has(a.drawing),'Repeated identity '+id);identities.add(a.name);penPaths.add(a.drawing);motions.add(a.motion);materials.add(a.material);
  const [paper,ink,accent]=design.palette;
  const paths=`<path d="${a.drawing}" stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${a.detail}" stroke="${accent}" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">${paths}</svg>`;
  const raw=await sharp(Buffer.from(svg)).resize(120,90).ensureAlpha().raw().toBuffer();
  const visible=Array.from({length:raw.length/4},(_,n)=>raw[n*4+3]).filter(a=>a>30).length;
  assert(visible>150,'Empty/broken pen paths '+id);
  const digest=createHash('sha256').update(raw).digest('hex');assert(!renders.has(digest),'Visually duplicate drawing '+id);renders.add(digest);
  if(process.argv.includes('--preview')){
    const label=id.length>24?id.slice(0,24):id;
    const tile=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="180" height="148" fill="${paper}"/><rect x="3" y="3" width="174" height="142" rx="6" stroke="${accent}" fill="none"/><g transform="translate(30 10)">${paths}</g><text x="90" y="120" font-size="10" text-anchor="middle" fill="${ink}" font-family="sans-serif">${label}</text><text x="90" y="134" font-size="10" text-anchor="middle" fill="${accent}" font-family="sans-serif">${a.material} / ${a.motion}</text></svg>`;
    tiles.push({input:await sharp(Buffer.from(tile)).png().toBuffer(),left:(i%COLS)*W,top:Math.floor(i/COLS)*H});
  }
 }
 if(tiles.length)await sharp({create:{width:COLS*W,height:Math.ceil(designs.length/COLS)*H,channels:3,background:'#fff'}}).composite(tiles).jpeg({quality:94}).toFile('/tmp/mp-v3-artworks.jpg');
 console.log(`PASS: ${renders.size} distinct valid SVG drawings, ${materials.size} materials, ${motions.size} choreography families.`);
}finally{await vite.close();}
