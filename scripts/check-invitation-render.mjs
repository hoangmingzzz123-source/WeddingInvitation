// Smoke test the real React renderer for every internal catalogue route.
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { weddingTemplates } = await vite.ssrLoadModule('/src/data/templates.ts');
  const { SignatureDemo } = await vite.ssrLoadModule('/src/components/demos/SignatureDemos.tsx');
  const { openingStyles } = await vite.ssrLoadModule('/src/components/demos/InvitationOpening.tsx');
  const { getTemplateDesign } = await vite.ssrLoadModule('/src/data/templateDesigns.ts');
  const { renderSignatureInvitation } = await vite.ssrLoadModule('/server/signatureExport.tsx');
  const internal = weddingTemplates.filter(template => template.route?.startsWith('/demo/'));
  const styles = new Set();
  const covers = new Set();
  for (const template of internal) {
    const id = template.id;
    const design = getTemplateDesign(id);
    const style = openingStyles[design.layout];
    assert(style, `Missing entrance for ${id}`);
    styles.add(style);
    covers.add(design.layout);
    const interactive = renderToStaticMarkup(createElement(SignatureDemo, { id }));
    assert(interactive.includes('data-invitation-phase="closed"'), `Gate missing: ${id}`);
    assert(interactive.includes(`data-opening-style="${style}"`), `Wrong gate style: ${id}`);
    assert(interactive.includes('Xem ngay nội dung thiệp'), `Missing skip control: ${id}`);
    assert(interactive.includes('class="invitation-music"'), `Missing music: ${id}`);
    const studio = renderToStaticMarkup(createElement(SignatureDemo, { id, embedded: true }));
    assert(studio.includes('data-invitation-phase="open"') && !studio.includes('class="invitation-gate"'), `Gate obstructs studio: ${id}`);
    const html = renderSignatureInvitation(id, {}, []);
    assert(html.includes(`data-cover-layout="${design.layout}"`), `Missing distinct cover: ${id}`);
    assert(html.includes('id="album"'), `Missing album: ${id}`);
    assert(html.includes('id="xac-nhan"'), `Missing RSVP: ${id}`);
    assert(html.includes('id="su-kien"') && html.includes('id="dia-diem"'), `Missing ceremony/venue: ${id}`);
    assert(html.includes('wedding-date-calendar__selected'), `Missing calendar date: ${id}`);
    assert(html.includes('<audio') && !html.includes('class="invitation-gate"'), `Static export must remain accessible: ${id}`);
    if (template.tier === '199k') {
      for (const section of ['mung-cuoi', 'loi-chuc']) assert(html.includes(`id="${section}"`), `Missing premium section ${section}: ${id}`);
      assert(!html.includes('id="video"'), `Duplicate slideshow chapter without video: ${id}`);
      assert(html.includes('data-export-slideshow="true"'), `Missing integrated album slideshow: ${id}`);
      assert(!html.includes('class="experience-rsvp__message"'), `Duplicate guestbook field: ${id}`);
      const withVideo=renderSignatureInvitation(id,{videoLink:'https://example.invalid/video.mp4'},[]);
      assert.equal((withVideo.match(/id="video"/g)||[]).length,1,`Configured video must render once: ${id}`);
      assert(!withVideo.includes('data-export-slideshow="true"'),`Extra photo reel beside actual video: ${id}`);
      const noGuestbook=renderSignatureInvitation(id,{hiddenSections:['guestbook']},[]);
      assert(!noGuestbook.includes('id="loi-chuc"')&&noGuestbook.includes('class="experience-rsvp__message"'),`Hidden guestbook RSVP regression: ${id}`);
    }
    const official = renderToStaticMarkup(createElement(SignatureDemo,{id,embedded:true,official:true,showPhotoDisclaimer:false,
      customization:{bride:'Cô dâu kiểm thử',groom:'Chú rể kiểm thử',gallery:[]}}));
    assert(!official.includes('id="album"') && !official.includes('id="video"') && !official.includes('id="dia-diem"'), `Official empty data rendered placeholder sections: ${id}`);
    assert(!/src="\/images\//.test(official), `Official invitation contains sample photos: ${id}`);
    assert(official.includes('collection-cover__stationery'), `Missing photo-free fallback: ${id}`);
    assert(!official.includes('id="mung-cuoi"'), `Official invitation contains unconfigured QR: ${id}`);
    for (const markup of [interactive,studio,html,official]) {
      for (const section of ['album','video','loi-chuc','xac-nhan']) assert((markup.match(new RegExp('id="'+section+'"','g'))||[]).length<=1,`Repeated section ${section}: ${id}`);
    }
    console.log(`PASS ${id.padEnd(30)} ${style}`);
  }
  const { InvitationAlbum,InvitationWishes }=await vite.ssrLoadModule('/src/components/demos/InvitationSections.tsx');
  const {uniqueAlbumPhotos,distinctWishes}=await vite.ssrLoadModule('/src/utils/invitationMedia.ts');
  const {ReviewExamples}=await vite.ssrLoadModule('/src/components/Testimonials.tsx');
  const examples=renderToStaticMarkup(createElement(ReviewExamples));
  assert.equal((examples.match(/class="review-example"/g)||[]).length,3);
  assert(!examples.includes('verified-badge')&&!examples.includes('review-stars'),'Illustrations must never represent verified customers or ratings');
  const baselineDesign=getTemplateDesign('the-wedding-journal');
  const photoSources=Array.from({length:30},(_,i)=>({src:'/test/'+i+'.webp',position:'center'}));
  for (const gallery of ['mosaic','strip','portrait','postcards','wide','polaroid','diptych']) {
    for (const count of [1,2,3,4,5,6,7,10,30]) {
      const list=photoSources.slice(0,count);
      const markup=renderToStaticMarkup(createElement(InvitationAlbum,{photos:[...list,list[0]],couple:'Kiểm thử',design:{...baselineDesign,gallery},staticExport:true,slideshow:true}));
      assert(markup.includes('data-count="'+count+'"'), 'Album count must match unique photos');
      assert.equal((markup.match(/data-photo-index=/g)||[]).length,count,`Unexpected tile count ${gallery}/${count}`);
      assert(markup.includes('data-album-style="'+gallery+'"'));
    }
  }
  assert.equal(uniqueAlbumPhotos([{src:'a'},{src:' a ',position:'top'},{src:'b'},{src:''}]).length,2);
  const wishes=[{id:'1',name:'Bạn A',message:'Chúc mừng!',side:'bride',submittedAt:'2026-11-30'},{id:'2',name:' Bạn A ',message:'chúc mừng!',side:'bride',submittedAt:'2026-11-30'},{id:'3',name:'Bạn A',message:'Chúc mừng!',side:'groom',submittedAt:'2026-11-30'}];
  assert.equal(distinctWishes(wishes).length,2);
  const wishHtml=renderToStaticMarkup(createElement(InvitationWishes,{couple:'Kiểm thử',design:baselineDesign,initialWishes:wishes,staticExport:true}));
  assert.equal((wishHtml.match(/class="experience-wish-avatar"/g)||[]).length,2,'Repeated wishes displayed');
  console.log('PASS: 63 gallery layout/count combinations, unique photos, single media chapters, deduplicated wishes and clearly labelled example reviews.');
  const { guideArticles,weddingFaq }=await vite.ssrLoadModule('/src/data/weddingGuide.ts');
  const {PricingComparison,ServiceFaq,GuidePreview}=await vite.ssrLoadModule('/src/components/ServiceContent.tsx');
  const {readFileSync}=await import('node:fs');
  const sitemap=readFileSync('public/sitemap.xml','utf8');
  assert.equal(guideArticles.length,8);assert.equal(weddingFaq.length,10);
  for(const article of guideArticles){
    assert(internal.some(t=>t.id===article.templateId),`Unrecognized guide template: ${article.templateId}`);
    assert(sitemap.includes('/huong-dan/'+article.slug),`Missing guide sitemap: ${article.slug}`);
  }
  assert(renderToStaticMarkup(createElement(PricingComparison)).includes('199.000đ'));
  assert(renderToStaticMarkup(createElement(ServiceFaq)).includes('Link thiệp hoạt động trong bao lâu?'));
  assert(renderToStaticMarkup(createElement(GuidePreview)).includes('/huong-dan/cach-tao-thiep-cuoi-online'));
  assert.equal(covers.size, internal.length, 'Every template must have a distinct cover layout');
  assert.equal(styles.size, 14, 'Expected 14 individual entrance directions');
  console.log(`Passed ${internal.length} templates in demo, studio and static-export modes; ${styles.size} entrance styles.`);
} finally {
  await vite.close();
}
