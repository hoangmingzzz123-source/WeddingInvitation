import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import postcss from 'postcss';
import {officialFixture,withFrozenDate} from './release-fixture.mjs';
const vite=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {SignatureDemo}=await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const {renderSignatureInvitation}=await vite.ssrLoadModule('/server/signatureExport.tsx');
  const manifest=JSON.parse(readFileSync('src/data/releases/signature-v1.json','utf8'));
  const headingIds={story:'signature-story-title',venue:'signature-venue-title'};
  function checkMarkup(html,id){
    assert(html.includes('data-presentation-version="signature-v5"'));
    assert(!/mp-v4-chapter-art|mp-v3-artmark|mp-v2-engraving|mp-v2-receipt-stamp|mp-v2-family-ornament/.test(html),id+' old illustration present');
    const rows=[...html.matchAll(/data-refined-chapter="([^"]+)" data-chapter-art="([^"]+)">(.*?)<\/div>/gs)];
    const numbers=rows.map(([,chapter,art,row],i)=>{
      assert(html.includes('id="'+(headingIds[chapter]??chapter)+'"'),id+' heading missing '+chapter);
      const number=Number(row.match(/data-chapter-number="(\d+)"/)?.[1]);
      assert.equal(number,i+1,id+' numbering gap '+chapter);
      assert.equal((row.match(/<img /g)||[]).length,art==='inline'?1:0,id+' duplicate image '+chapter);
      if(['signature-gallery-title','film-title','gift-title','signature-rsvp-title','mp-wedding-details-title'].includes(chapter))assert.equal(art,'none',id+' unnecessary functional chapter art '+chapter);
      assert(!row.includes('experience-heading__rule'),id+' repeated separator');
      return number;
    });
    assert.equal(new Set(numbers).size,rows.length,id+' duplicate number');
    assert.equal(rows.length,new Set(rows.map(x=>x[1])).size,id+' duplicated chapter');
    const footer=html.match(/<footer class="signature-footer">(.*?)<\/footer>/s)?.[1]??'';
    assert.equal((footer.match(/class="mp-v5-footer-identity"/g)||[]).length,1,id+' footer identity not grouped');
    assert(footer.includes('Về đầu thiệp'));
    const art=rows.filter(x=>x[2]==='inline').length+(footer.includes('mp-v5-footer-art')?1:0);
    const rsvp=html.includes('id="signature-rsvp-title"');
    if(rsvp)assert(html.includes('Bạn có thể đến chung vui không?'),id+' repeated RSVP title');
    for(const [,path] of html.matchAll(/src="(\/images\/releases\/signature-v[24]\/[^"]+\.webp)"/g))assert(existsSync('public'+path),id+' missing image '+path);
    return {art,rows:rows.length};
  }
  let before=0,after=0,scenarioCount=0;
  for(const [id,{tier,design}] of Object.entries(manifest.profiles)){
    const demo=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,embedded:true,presentationVersion:'signature-v5'})));
    const previous=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,embedded:true,presentationVersion:'signature-v4'})));
    const {art}=checkMarkup(demo,id);
    before+=(previous.match(/data-raster-chapter=/g)||[]).length;after+=art;
    if(!['doodle-card','garden-ballroom','velvet-locket'].includes(design.layout))assert(art<=1,id+' excessive body chapter art');
    else assert(art<=3,id+' excessive illustrated chapter art');
    // From all available sections, hide each one individually, then hide
    // nonconsecutive sections together. Real section order must remain contiguous.
    const base={...officialFixture,tier,videoLink:'https://example.test/wedding.mp4',
      qrAccounts:{shared:{bankName:'BIDV',bankBin:'970418',accountName:'DEMO',accountNumber:'0000000000'}}};
    for(const hiddenSections of [[],['story'],['events'],['album'],['video'],['qr'],['guestbook'],['venue'],['rsvp'],['events','video','guestbook','venue'],['story','album','qr','rsvp']]){
      const html=withFrozenDate(()=>renderToStaticMarkup(createElement(SignatureDemo,{id,official:true,presentationVersion:'signature-v5',customization:{...base,hiddenSections}})));
      checkMarkup(html,id+' '+hiddenSections.join(','));scenarioCount++;
      for(const [section,anchor] of Object.entries({story:'cau-chuyen',events:'su-kien',album:'album',video:'video',qr:'mung-cuoi',guestbook:'loi-chuc',venue:'dia-diem',rsvp:'xac-nhan'}))
        if(hiddenSections.includes(section))assert(!html.includes('id="'+anchor+'"'),id+' hidden section still rendered '+anchor);
    }
    checkMarkup(renderSignatureInvitation(id,{...base,hiddenSections:['video','qr']},[],'signature-v5'),id+' ZIP');
  }
  const style=readFileSync('src/styles/invitation-presentation-v5.css','utf8');
  postcss.parse(style).walkRules(rule=>{
    if(rule.parent.type==='atrule'&&rule.parent.name.includes('keyframes'))return;
    for(const selector of rule.selectors)assert(selector.trim().startsWith('.collection-design[data-presentation-version="signature-v5"]'),'Unscoped V5: '+selector);
  });
  assert(style.includes('prefers-reduced-motion:reduce'));
  assert(/\.signature-venue__map>span\s*\{\s*background:var\(--sig-paper\)!important;color:var\(--sig-ink\)!important/.test(style),'Map labels must use paired colors');
  const luminance=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const contrasts=Object.values(manifest.profiles).map(({design:{palette:[paper,ink]}})=>{
    const [a,b]=[luminance(paper),luminance(ink)];return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });
  assert(Math.min(...contrasts)>=4.5);
  console.log('PASS: 48 layouts, '+scenarioCount+' hidden-section/order scenarios and 48 ZIP exports; selective chapter art '+before+' → '+after+'; minimum paper/ink contrast '+Math.min(...contrasts).toFixed(2)+':1.');
}finally{await vite.close();}
