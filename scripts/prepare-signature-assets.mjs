import {prepareRouteAssets} from './prepare-route-assets.mjs';
import { mkdir,readFile,readdir,writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';

const readStyle=name=>readFile('src/styles/'+name+'.css','utf8');
// Shared names used by later releases. Only copy keyframes, never earlier
// selectors. This preserves existing CSS and avoids loading unrelated releases.
function keyframes(css){
  const blocks=[];
  for(const hit of css.matchAll(/@keyframes\s+[-\w]+\s*\{/g)){
    let i=hit.index+hit[0].length,depth=1;
    while(i<css.length&&depth){if(css[i]==='{')depth++;if(css[i]==='}')depth--;i++;}
    assert.equal(depth,0,'Invalid release keyframe');
    blocks.push(css.slice(hit.index,i));
  }
  return blocks.join('\n');
}
const [v2,v3base,v3,v4base,v4,v5,v6,v7,v8,v9]=await Promise.all([
  'invitation-presentation-v2','invitation-presentation-v3-base','invitation-presentation-v3',
  'invitation-presentation-v4-base','invitation-presentation-v4','invitation-presentation-v5','invitation-experience-v6','invitation-photo-v7','invitation-touch-v8','invitation-entrance-v9',
].map(readStyle));
const motion2=keyframes(v2),motion3=keyframes(v3),shared=motion2+'\n'+motion3+'\n';
const styles={
  'signature-v2':v2,
  'signature-v3':motion2+'\n'+v3base+'\n'+v3,
  'signature-v4':shared+v4base+'\n'+v4,
  'signature-v5':shared+v5,
  'signature-v6':shared+v5.replaceAll('signature-v5','signature-v6')+'\n'+v6,
  'signature-v7':shared+v5.replaceAll('signature-v5','signature-v7')+'\n'+v6.replaceAll('signature-v6','signature-v7')+'\n'+v7,
  'signature-v8':shared+v5.replaceAll('signature-v5','signature-v8')+'\n'+v6.replaceAll('signature-v6','signature-v8')+'\n'+v7.replaceAll('signature-v7','signature-v8')+'\n'+v8,
  'signature-v9':shared+v5.replaceAll('signature-v5','signature-v9')+'\n'+v6.replaceAll('signature-v6','signature-v9')+'\n'+v7.replaceAll('signature-v7','signature-v9')+'\n'+v8.replaceAll('signature-v8','signature-v9')+'\n'+v9,
};
styles['signature-v9.1']=styles['signature-v9'].replaceAll('signature-v9','signature-v9.1')+'\n'+await readStyle('invitation-doodle-v91')+'\n'+await readStyle('invitation-receipt-v91');
styles['signature-v9.2']=styles['signature-v9.1'].replaceAll('signature-v9.1','signature-v9.2')+'\n'+await readStyle('invitation-receipt-v92');
styles['signature-v9.3']=styles['signature-v9.2'].replaceAll('signature-v9.2','signature-v9.3')+'\n'+await readStyle('invitation-entrance-v93');
styles['signature-v9.4']=styles['signature-v9.3'].replaceAll('signature-v9.3','signature-v9.4')+'\n'+await readStyle('invitation-entrance-v94');
styles['signature-v9.5']=styles['signature-v9.4'].replaceAll('signature-v9.4','signature-v9.5')+'\n'+await readStyle('invitation-entrance-v95');
styles['signature-v9.6']=styles['signature-v9.5'].replaceAll('signature-v9.5','signature-v9.6')+'\n'+await readStyle('invitation-studio-journeys');
await mkdir('public/invitation-styles',{recursive:true});
await Promise.all(Object.entries(styles).map(([version,css])=>writeFile('public/invitation-styles/'+version+'.css',css)));
const input='src/asset/signature-v6',output='public/images/releases/signature-v6';
const images=(await readdir(input)).filter(name=>/^[a-z-]+\.png$/.test(name)).sort();
assert.equal(images.length,8,'V6 requires eight original raster illustrations');
await mkdir(output,{recursive:true});
await Promise.all(images.map(async file=>{
  const id=file.slice(0,-4),image=sharp(input+'/'+file);
  const [art,thumb]=await Promise.all([
    image.clone().webp({quality:84,alphaQuality:88,effort:5}).toBuffer(),
    image.clone().resize({width:240,height:240,fit:'inside',withoutEnlargement:true}).webp({quality:76,alphaQuality:85,effort:5}).toBuffer(),
  ]);
  assert(art.length<150000&&thumb.length<80000,id+' exceeded the optimized image budget');
  await Promise.all([writeFile(output+'/'+id+'.webp',art),writeFile(output+'/thumb-'+id+'.webp',thumb)]);
}));
await rm('public/audio/signature-v6',{recursive:true,force:true});
console.log('Prepared '+Object.keys(styles).length+' independently loadable release styles, 8 illustrated covers; 2 curated MP3 tracks.');

await prepareRouteAssets();
