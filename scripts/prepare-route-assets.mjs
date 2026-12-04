import {mkdir,readdir,readFile,writeFile,stat} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {basename} from 'node:path';
import sharp from 'sharp';

// Keep the original cascade in the invitation/editor bundle exactly. The
// catalogue only omits invitation-exclusive styles, not shared catalogue,
// help, review, tracking or font rules.
export const routeStyleOrder=[
  'invitation-studio','invitation-typography','customer-media','invitation-polish',
  'collection-design','invitation-experience','site-refinement','invitation-opening',
  'service-content','new-concepts','invitation-album','invitation-motion',
  'invitation-concepts-2027','catalog-art-direction-v3','signature-v6-tools','studio-editions'
];
export const invitationOnlyStyles=new Set([
  'invitation-polish','invitation-experience','invitation-opening','new-concepts',
  'invitation-motion','invitation-concepts-2027','studio-editions'
]);
export async function prepareRouteAssets(){
  await mkdir('public/route-styles',{recursive:true});
  const styles=await Promise.all(routeStyleOrder.map(async name=>[name,await readFile('src/styles/'+name+'.css','utf8')]));
  const full=styles.map(([,css])=>css).join('\n');
  const catalogue=styles.filter(([name])=>!invitationOnlyStyles.has(name)).map(([,css])=>css).join('\n');
  await Promise.all([writeFile('public/route-styles/editor-v9-1.css',full),writeFile('public/route-styles/catalogue-v9-1.css',catalogue)]);
  console.log('Route CSS (gzip): catalogue '+Math.round(gzipSync(catalogue).length/1024)+' KiB vs full '+Math.round(gzipSync(full).length/1024)+' KiB.');

  await mkdir('public/images/optimized',{recursive:true});
  // Same original image, no crops or upscaling. Original sources remain intact.
  const manifest={};
  const encode=async (source,outputStem,widths,sourceUrl)=>{
    const meta=await sharp(source).metadata();
    const sourceTime=Math.max((await stat(source)).mtimeMs,(await stat('scripts/prepare-route-assets.mjs')).mtimeMs);
    const sizes=[];
    for(const width of widths.filter(w=>w<meta.width)){
      const path='/images/optimized/'+outputStem+'-'+width+'.webp';
      const prior=await stat('public'+path).catch(()=>null);
      const cached=prior&&prior.mtimeMs>=sourceTime;
      const {size,width:actual}=cached?{size:prior.size,width:(await sharp('public'+path).metadata()).width}:await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:82}).toFile('public'+path);
      if(actual!==width)throw new Error('Unexpected responsive width: '+path);
      sizes.push({src:path,width,bytes:size});
    }
    if(sourceUrl)manifest[sourceUrl]=[...sizes,{src:sourceUrl,width:meta.width}].sort((a,b)=>a.width-b.width).map(({src,width})=>({src,width}));
  };
  await Promise.all([
    encode('src/asset/logoweb.jpg','brand-logo',[96,192,288]),
    encode('src/asset/videoCover.png','intro-poster',[480,768,1200]),
  ]);
  const collections=await readdir('public/images/collection');
  const covers=(await readdir('public/images/releases/signature-v2')).filter(n=>n.startsWith('cover-'));
  const photos=await readdir('public/images/signature-v7/photos');
  const editions=await readdir('public/images/studio-editions');
  const files=[
    ...collections.filter(n=>n.endsWith('.webp')).map(n=>['/images/collection/'+n,'catalogue-'+basename(n,'.webp')]),
    ...covers.filter(n=>n.endsWith('.webp')).map(n=>['/images/releases/signature-v2/'+n,'illustrated-'+basename(n,'.webp')]),
    ...editions.filter(n=>/^(vuon-olive|lua-son|thu-gui-ngay-xua|anh-trang-lam)\.webp$/.test(n)).map(n=>['/images/studio-editions/'+n,'studio-'+basename(n,'.webp')]),
    ...photos.filter(n=>n.endsWith('.webp')).map(n=>['/images/signature-v7/photos/'+n,'photo-'+basename(n,'.webp')]),
  ];
  // Bounded concurrency avoids sharp memory spikes on small Vercel builders.
  for(let i=0;i<files.length;i+=6)await Promise.all(files.slice(i,i+6).map(([url,stem])=>encode('public'+url,stem,[480,768,1200],url)));
  const sorted=Object.fromEntries(Object.entries(manifest).sort(([a],[b])=>a.localeCompare(b,'en')));
  // Generated source contains only tiny path/width metadata; binary assets are build outputs.
  await writeFile('src/data/optimizedImages.generated.json',JSON.stringify(sorted,null,0)+'\n');
  console.log('Prepared responsive catalogue and sample-photo sources: '+files.length+'.');
}
