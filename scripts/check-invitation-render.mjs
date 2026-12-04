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
  const { getStudioEdition } = await vite.ssrLoadModule('/src/data/studioEditions.ts');
  assert.equal(internal.filter(template => getStudioEdition(template.id)).length, 4);
  const { studioJourneyId, STUDIO_JOURNEY_PRESENTATION, LATEST_PRESENTATION, publishedPresentation } = await vite.ssrLoadModule('/src/data/presentationVersions.ts');
  assert.equal(publishedPresentation(STUDIO_JOURNEY_PRESENTATION), STUDIO_JOURNEY_PRESENTATION);

  const styles = new Set();
  const covers = new Set();
  // The submit button uses the validated foreground/background pair,
  // including dark invitation themes. WCAG normal-text contrast >= 4.5.
  function luminance(hex) {
    assert(/^#[0-9a-f]{6}$/i.test(hex));
    const values=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return values[0]*.2126+values[1]*.7152+values[2]*.0722;
  }
  const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
  for (const template of internal) {
    const id = template.id;
    const design = getTemplateDesign(id);
    const style = openingStyles[design.layout];
    assert(contrast(...design.palette.slice(0,2))>=4.5, 'Insufficient RSVP contrast: '+id);
    assert(style, `Missing entrance for ${id}`);
    styles.add(style);
    covers.add(design.layout);
    const interactive = renderToStaticMarkup(createElement(SignatureDemo, { id }));
    assert(interactive.includes('data-invitation-phase="closed"'), `Gate missing: ${id}`);
    assert(interactive.includes(`data-opening-style="${style}"`), `Wrong gate style: ${id}`);
    assert(interactive.includes(getStudioEdition(id)?.action ?? (id === 'love-on-a-roll' ? 'mp-receipt-print__button' : 'mp-v9-open'))&&!interactive.includes('invitation-gate__skip'), `Expected one opening touch: ${id}`);
    assert(interactive.includes('class="invitation-music"'), `Missing music: ${id}`);
    const studio = renderToStaticMarkup(createElement(SignatureDemo, { id, embedded: true }));
    assert(studio.includes('data-invitation-phase="open"') && !studio.includes('class="invitation-gate"'), `Gate obstructs studio: ${id}`);
    const html = renderSignatureInvitation(id, {}, []);
    const journey = studioJourneyId(id);
    assert(html.includes(journey ? `data-edition-journey="${journey}"` : `data-cover-layout="${design.layout}"`), `Missing distinct cover: ${id}`);
    if (journey) {
      const archived = renderSignatureInvitation(id, {}, [], LATEST_PRESENTATION);
      assert(!archived.includes('data-edition-journey') && archived.includes(`data-cover-layout="${design.layout}"`), `Handed over edition changed: ${id}`);
      assert(html.includes(`data-presentation-version="${STUDIO_JOURNEY_PRESENTATION}"`));
    }
    assert(html.includes('id="album"'), `Missing album: ${id}`);
    assert(html.includes('id="xac-nhan"'), `Missing RSVP: ${id}`);
    assert(/<button[^>]*class="experience-button experience-rsvp__submit"[^>]*type="submit"/.test(html) && html.includes('Gửi lời hồi đáp'), 'Missing labelled submit button: '+id);
    assert(html.includes('id="su-kien"') && html.includes('id="dia-diem"'), `Missing ceremony/venue: ${id}`);
    if (journey === 'vuon-olive') assert(html.includes('studio-garden__timeline') && html.includes('Trao lời hẹn ước'));
    else if (journey === 'lua-son') assert(html.includes('data-invite-side="groom"') && html.includes('data-invite-side="bride"'));
    else assert(html.includes('wedding-date-calendar__selected'), `Missing calendar date: ${id}`);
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
    assert(official.includes(getStudioEdition(id) ? 'mp-edition__mark' : 'collection-cover__stationery'), `Missing photo-free fallback: ${id}`);
    assert(!official.includes('id="mung-cuoi"'), `Official invitation contains unconfigured QR: ${id}`);
    for (const markup of [interactive,studio,html,official]) {
      for (const section of ['album','video','loi-chuc','xac-nhan']) assert((markup.match(new RegExp('id="'+section+'"','g'))||[]).length<=1,`Repeated section ${section}: ${id}`);
    }
    console.log(`PASS ${id.padEnd(30)} ${style}`);
  }
  const renderJourney = (id, data, options = {}) => renderToStaticMarkup(createElement(SignatureDemo, {
    id, official: true, embedded: true, presentationVersion: STUDIO_JOURNEY_PRESENTATION,
    customization: { bride: 'Tên cô dâu', groom: 'Tên chú rể', date: '2028-03-21', ...data }, ...options,
  }));
  const { configuredInvitationFamilies } = await vite.ssrLoadModule('/src/utils/invitationSide.ts');
  const families = configuredInvitationFamilies({
    groomWeddingDate: '2028-03-22', groomCeremonyTime: '13:30', groomAddress: 'Địa chỉ nhà trai kiểm thử',
    brideWeddingDate: '2028-03-21', brideCeremonyTime: '09:30', brideAddress: 'Địa chỉ nhà gái kiểm thử',
  });
  const family = renderJourney('lua-son', { families }, { sideOverride: 'groom' });
  assert(family.includes('22 · 03 · 2028') && family.includes('21 · 03 · 2028'));
  assert(family.indexOf('data-invite-side="groom"') < family.indexOf('data-invite-side="bride"'));
  const familyPrivate = renderJourney('lua-son', { families, hiddenSections: ['venue'] });
  assert(!familyPrivate.includes('Địa chỉ nhà trai kiểm thử') && !familyPrivate.includes('id="dia-diem"'));
  const familyOneSide = renderJourney('lua-son', { families: { bride: families.bride } });
  assert(!familyOneSide.includes('data-invite-side="groom"') && !familyOneSide.includes('Sảnh Hoa Sen'));
  const garden = renderJourney('vuon-olive', {
    scheduleNote: '16:45 | Khách đến\n17:20 | Vào lễ', dressCode: 'Màu be', receptionAddress: 'Địa chỉ vườn thử',
  });
  assert.equal((garden.match(/Khách đến/g) || []).length, 1);
  assert(garden.includes('Màu be') && garden.includes('Địa chỉ vườn thử') && !garden.includes('Trao lời hẹn ước'));
  const gardenHidden = renderJourney('vuon-olive', {
    scheduleNote: '17:20 | Vào lễ', dressCode: 'Màu be', hiddenSections: ['timeline'], receptionTime: '19:00',
  });
  assert(!gardenHidden.includes('Vào lễ') && gardenHidden.includes('Màu be') && gardenHidden.includes('19:00'));
  const keepsakeData = {
    story: 'Lời mời riêng\nMùa mưa | Một ngày gặp gỡ | Kỷ niệm đầu tiên',
    hero: '/fixture/cover.jpg', gallery: ['/fixture/one.jpg', '/fixture/two.jpg', '/fixture/three.jpg'],
  };
  const keepsake = renderJourney('thu-gui-ngay-xua', keepsakeData);
  assert(keepsake.includes('Lời mời riêng') && keepsake.includes('Một ngày gặp gỡ') && keepsake.includes('id="album-tiep"'));
  assert.equal((keepsake.match(/id="album"/g) || []).length, 1);
  const keepsakeNoAlbum = renderJourney('thu-gui-ngay-xua', { ...keepsakeData, hiddenSections: ['album'] });
  assert(!keepsakeNoAlbum.includes('id="album"') && !keepsakeNoAlbum.includes('/fixture/one.jpg') && keepsakeNoAlbum.includes('Kỷ niệm đầu tiên'));
  console.log('PASS: distinct Studio journeys, two family schedules, ordered guest sides and archived presentations.');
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
  const {existsSync,readFileSync}=await import('node:fs');
  const sitemap=readFileSync('public/sitemap.xml','utf8');
  assert.equal(guideArticles.length,8);assert.equal(weddingFaq.length,10);
  for(const article of guideArticles){
    assert(internal.some(t=>t.id===article.templateId),`Unrecognized guide template: ${article.templateId}`);
    assert(sitemap.includes('/huong-dan/'+article.slug),`Missing guide sitemap: ${article.slug}`);
  }
  assert(renderToStaticMarkup(createElement(PricingComparison)).includes('199.000đ'));
  assert(renderToStaticMarkup(createElement(ServiceFaq)).includes('Link thiệp hoạt động trong bao lâu?'));
  assert(renderToStaticMarkup(createElement(GuidePreview)).includes('/huong-dan/cach-tao-thiep-cuoi-online'));
  const { giftGuidePath } = await vite.ssrLoadModule('/src/data/weddingGifts.ts');
  const { WeddingGiftGuideContent } = await vite.ssrLoadModule('/src/components/gifts/WeddingGiftGuidePage.tsx');
  const giftGuide = renderToStaticMarkup(createElement(WeddingGiftGuideContent));
  assert(sitemap.includes(giftGuidePath + '</loc>'), 'Missing public gift guide in sitemap');
  for (const id of ['chon-qua', 'live-board', 'photo-booth', 'tuong-anh']) {
    assert(giftGuide.includes('href="#' + id + '"') && giftGuide.includes('id="' + id + '"'), 'Missing gift guide section ' + id);
  }
  assert(giftGuide.includes('href="/yeu-cau-thiep"') && giftGuide.includes('Lời nhắn hoặc yêu cầu'));
  const illustratedAssets = [...giftGuide.matchAll(/src="(\/images\/[^"]+)"/g)].map(([, path]) => path);
  assert(illustratedAssets.length >= 3 && illustratedAssets.every(path => existsSync('public' + path)));
  assert(giftGuide.includes('wm-frame__ornaments') && giftGuide.includes('LITTLE NOTES, BIG LOVE') && (giftGuide.match(/class="wm-frame__window"/g) ?? []).length === 3);
  assert.equal(covers.size, internal.length, 'Every template must have a distinct cover layout');
  assert.equal(styles.size, 18, 'Expected 18 individual entrance directions');
  const newConcepts={
    'little-big-day':['doodle-card','doodle','mp-doodle-paper-border'],
    'velvet-nocturne':['velvet-locket','locket','mp-velvet-frame'],
    'love-on-a-roll':['receipt-roll','receipt','mp-receipt-printer'],
    'garden-ballad':['garden-ballroom','ballroom','mp-garden-frame'],
  };
  for(const [id,[layout,entrance,ornament]] of Object.entries(newConcepts)) {
    const template=internal.find(item=>item.id===id);
    assert(template?.isNew,'Missing new concept marker: '+id);
    const preview=renderToStaticMarkup(createElement(SignatureDemo,{id}));
    const exported=renderSignatureInvitation(id,{},[]);
    assert(preview.includes('data-opening-style="'+entrance+'"')&&preview.includes('data-cover-layout="'+layout+'"')&&exported.includes(ornament),'Missing original composition: '+id);
    assert(sitemap.includes('/demo/'+id),'Missing sitemap: '+id);
    if (layout==='doodle-card'||layout==='garden-ballroom') {
      assert(preview.includes('mp-wedding-timeline')&&preview.includes('Dress code'),'Missing illustrative guest guide: '+id);
      const official=renderToStaticMarkup(createElement(SignatureDemo,{id,official:true,customization:{bride:'Test A',groom:'Test B'}}));
      assert(!official.includes('mp-wedding-timeline'),'Demo itinerary cannot appear on official invitation: '+id);
    }
  }
  const collectionCss=readFileSync('src/styles/collection-design.css','utf8');
  const experienceCss=readFileSync('src/styles/invitation-experience.css','utf8');
  const studioCss=readFileSync('src/styles/invitation-studio.css','utf8');
  assert(!collectionCss.includes('.signature-rsvp form button {'),'Legacy RSVP rule still overrides shared form');
  assert(experienceCss.includes('.signature-rsvp .experience-rsvp__form > button.experience-rsvp__submit')&&experienceCss.includes('background:var(--sig-ink);color:var(--sig-paper)!important;border:1px solid var(--sig-ink)'), 'Submit button needs matching ink/paper palette');
  for(const theme of ['champagne','blush','emerald']) {
    const block=studioCss.match(new RegExp('\\.signature-demo\\.signature-demo--theme-'+theme+'\\s*\\{([^}]+)\\}'))?.[1];
    const paper=block?.match(/--sig-paper:\s*(#[a-f0-9]{6})/i)?.[1],ink=block?.match(/--sig-ink:\s*(#[a-f0-9]{6})/i)?.[1];
    assert(paper&&ink&&contrast(paper,ink)>=4.5, 'Insufficient customized RSVP contrast: '+theme);
  }
  console.log('PASS: four original covers/gates, demo-only guest guide, recommendation, 60 template palettes, and three custom themes.');
  console.log(`Passed ${internal.length} templates in demo, studio and static-export modes; ${styles.size} entrance styles.`);
} finally {
  await vite.close();
}
