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
      for (const section of ['video', 'mung-cuoi', 'loi-chuc']) assert(html.includes(`id="${section}"`), `Missing premium section ${section}: ${id}`);
    }
    console.log(`PASS ${id.padEnd(30)} ${style}`);
  }
  assert.equal(covers.size, internal.length, 'Every template must have a distinct cover layout');
  assert.equal(styles.size, 12, 'Expected 12 individual entrance directions');
  console.log(`Passed ${internal.length} templates in demo, studio and static-export modes; ${styles.size} entrance styles.`);
} finally {
  await vite.close();
}
