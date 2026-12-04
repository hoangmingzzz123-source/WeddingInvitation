import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { createServer } from 'vite';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const originalFetch = globalThis.fetch;
const env = {
  SUPABASE_URL: 'https://supabase-gifts.invalid',
  SUPABASE_SECRET_KEY: 'fixture-service-only',
  SUPABASE_PUBLISHABLE_KEY: 'fixture-public',
  UPLOAD_ABUSE_SECRET: 'fixture-owner',
};
const originalEnv = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
try {
  const { default: endpoint } = await vite.ssrLoadModule('/api/wedding-gifts.ts');
  const { wishLayout, chooseWishPath, reconcileWishQueue, takeNextWish, scheduleWish, shortWishDuration } = await vite.ssrLoadModule('/src/components/gifts/liveWishQueue.ts');
  const { GiftQr, printableGiftQr } = await vite.ssrLoadModule('/src/components/gifts/GiftQr.tsx');
  const { boothCaption, boothDimensions, boothFrameFor, boothLayouts } = await vite.ssrLoadModule('/src/components/gifts/boothFrames.ts');
  const { applyBoothNaturalFilter, boothPreviewFilter } = await vite.ssrLoadModule('/src/components/gifts/boothNaturalFilter.ts');
  const { memoriesPhotoDownloadPath } = await vite.ssrLoadModule('/src/components/gifts/memoriesClient.ts');
  const { boothStationery } = await vite.ssrLoadModule('/src/components/gifts/boothStationery.ts');
  const { weddingTemplates } = await vite.ssrLoadModule('/src/data/templates.ts');
  const { PhotoBooth } = await vite.ssrLoadModule('/src/components/gifts/PhotoBooth.tsx');
  const { MemoriesIntro } = await vite.ssrLoadModule('/src/components/gifts/MemoriesIntro.tsx');
  const { MemoryWallBoard } = await vite.ssrLoadModule('/src/components/gifts/MemoryWallBoard.tsx');
  const { WeddingGiftGuideContent } = await vite.ssrLoadModule('/src/components/gifts/WeddingGiftGuidePage.tsx');
  const { AdminGiftGuideContent, AdminGiftGuidePage } = await vite.ssrLoadModule('/src/components/gifts/AdminGiftGuidePage.tsx');
  assert.deepEqual(boothDimensions('strip'), { width: 570, height: 1500 });
  const pixels = new Uint8ClampedArray([0, 0, 0, 50, 128, 128, 128, 100, 255, 255, 255, 255]);
  applyBoothNaturalFilter(pixels);
  assert.deepEqual([...pixels], [19, 19, 19, 50, 138, 138, 138, 100, 255, 255, 255, 255]);
  const brightPixels = new Uint8ClampedArray([128, 128, 128, 100, 255, 255, 255, 255]);
  applyBoothNaturalFilter(brightPixels, false, true);
  assert.deepEqual([...brightPixels], [143, 143, 143, 100, 255, 255, 255, 255]);
  applyBoothNaturalFilter(brightPixels, true, true);
  assert(brightPixels[0] > 160 && brightPixels[3] === 100);
  assert.equal(boothPreviewFilter(false, false), undefined);
  assert.equal(boothPreviewFilter(false, true), 'brightness(1.12)');
  const editorial = boothFrameFor('the-wedding-journal', 'strip');
  const caption = boothCaption(editorial, [' Hải Yến ', 'Gia Huy'], '2027-11-20');
  assert.equal(caption.name, 'Hải Yến & Gia Huy');
  assert.equal(caption.date, '20 · 11 · 2027');
  assert(boothCaption(editorial, ['Nguyễn Thị Phương Anh', 'Trần Hoàng Minh Khôi'], '').nameSize < caption.nameSize);
  assert.equal(boothFrameFor('sealed-with-love', 'grid').theme, 'sealed');
  assert.equal(boothFrameFor('love-on-a-roll', 'strip').theme, 'receipt');
  assert.equal(boothFrameFor('lunar-promise', 'single').theme, 'orbital');
  assert.deepEqual(boothFrameFor('older-template', 'single'), boothFrameFor('classic-minimalist', 'single'));
  const assetsChecked = new Set();
  const signatureArt = new Set();
  const signatureSheets = new Map();
  const signatureTrims = new Set();
  const signatureSurfaces = new Set();
  const signatureLettering = new Set();
  const signatureHeadlines = new Set();
  const signatureSubtitles = new Set();
  const localTemplates = weddingTemplates.filter(template => template.route);
  assert.deepEqual(Object.keys(boothStationery).sort(), localTemplates.map(({ id }) => id)
    .filter(id => id !== 'little-big-day').sort(), 'Every other invitation needs its own Photo Booth art direction');
  for (const template of localTemplates) {
    const frames = Object.keys(boothLayouts).map(layout => boothFrameFor(template.id, layout));
    assert.equal(new Set(frames.map(frame => frame.theme)).size, 1, template.id);
    assert.equal(new Set(frames.map(frame => frame.src)).size, 3, template.id);
    const signatures = Object.keys(boothLayouts).map(layout => boothFrameFor(template.id, layout, 'signature'));
    const { art, trim, headline, subtitle, surface, lettering } = signatures[0].signature;
    signatureTrims.add(trim);
    signatureSurfaces.add(surface);
    signatureLettering.add(lettering);
    signatureHeadlines.add(headline);
    signatureSubtitles.add(subtitle);
    assert(headline && subtitle && signatures.every(({ signature }) =>
      signature.trim === trim && signature.headline === headline && signature.subtitle === subtitle
      && signature.surface === surface && signature.lettering === lettering), template.id);
    if ('stickers' in art) {
      assert.equal(template.id, 'little-big-day');
      assert.equal(headline, 'LITTLE NOTES, BIG LOVE');
      assert.equal(signatures[0].signature.subtitle, 'Tụi mình cưới rồi!');
      assert.equal(signatures[0].signature.paper, '#f5efe6');
      assert.equal(signatures[0].ink, '#4a1c2a');
      assert.equal(boothCaption(signatures[0], ['Hải Yến', 'Gia Huy'], '2027-11-20').name, 'HẢI YẾN & GIA HUY');
      assert.deepEqual(art.stickers.map(src => src.split('/').at(-1)), ['doodle-rings.webp', 'doodle-toast.webp']);
      for (const src of art.stickers) assert((await sharp('public' + src).metadata()).hasAlpha, src);
      signatureArt.add(art.stickers.join(':'));
    } else {
      assert(signatures.every(frame => frame.src === art.sheet && JSON.stringify(frame.signature.art.parts) === JSON.stringify(art.parts)), template.id);
      if (!signatureSheets.has(art.sheet)) {
        const sheet = await sharp('public' + art.sheet).metadata();
        assert(sheet.hasAlpha && sheet.format === 'webp' && sheet.width === 640, art.sheet);
        signatureSheets.set(art.sheet, sheet);
      }
      const location = art.sheet + ':' + art.parts[0][1];
      if (!signatureArt.has(location)) {
        for (const [left, top, width, height, corner] of art.parts) {
          assert([0, 1, 2, 3].includes(corner));
          assert(left >= 0 && left + width <= 640 && top >= 0 && top + height <= signatureSheets.get(art.sheet).height, template.id);
          const alpha = await sharp('public' + art.sheet).extract({ left, top, width, height }).extractChannel('alpha').raw().toBuffer();
          assert(alpha.reduce((n, pixel) => n + Number(pixel > 32), 0) > 1000, template.id + ' requires two visible ornaments');
        }
        signatureArt.add(location);
      }
    }
    for (const frame of [...frames, ...signatures]) {
      const { layout, src, slots, signature } = frame;
      const { width, height } = boothDimensions(layout);
      assert.equal(slots.length, boothLayouts[layout].count);
      if (!signature && !assetsChecked.has(src)) {
        const metadata = await sharp('public' + src).metadata();
        assert.deepEqual([metadata.format, metadata.width, metadata.height], ['webp', width, height], src);
        assetsChecked.add(src);
      }
      const caption = boothCaption(frame, ['Hải Yến', 'Gia Huy'], '2027-11-20');
      for (const [index, slot] of slots.entries()) {
        assert(slot.width > 0 && slot.height > 0, src);
        assert(slot.x > 0 && slot.x + slot.width < width, src);
        assert(slot.y > 0 && slot.y + slot.height < caption.nameY - caption.nameSize * .51, src);
        for (const next of slots.slice(index + 1)) {
          assert(slot.x + slot.width <= next.x || slot.y + slot.height <= next.y, src + ' overlapping photo slots');
        }
      }
      if (layout === 'strip') assert(slots.every((slot, i) => i === 0 || slot.y > slots[i - 1].y), src);
      if (layout === 'grid') {
        assert(slots[0].x + slots[0].width < slots[1].x && slots[2].x + slots[2].width < slots[3].x, src);
        assert(slots[0].y + slots[0].height < slots[2].y && slots[1].y + slots[1].height < slots[3].y, src);
      }
    }
  }
  assert.equal(signatureArt.size, localTemplates.length);
  assert.equal(signatureHeadlines.size, localTemplates.length);
  assert.equal(signatureSubtitles.size, localTemplates.length);
  assert.equal(signatureLettering.size, 8);
  assert(signatureSurfaces.size >= 24);
  assert.equal(boothFrameFor('hy-su-do-son', 'strip', 'signature').signature.surface, 'brocade');
  assert.equal(boothFrameFor('lunar-promise', 'grid', 'signature').signature.surface, 'cosmic');
  assert.equal(boothFrameFor('burgundy-cinema-219k', 'single', 'signature').signature.paper, '#4c1729');
  assert(signatureTrims.size >= 15, 'Signature frames should follow the entrance details');
  for (const layout of Object.keys(boothLayouts)) {
    const frame = boothFrameFor('vintage-film', layout);
    const { width } = boothDimensions(layout);
    const pixels = await sharp('public' + frame.src).extract({ left: 0, top: 0, width, height: 90 }).toBuffer();
    const { channels } = await sharp(pixels).stats();
    assert(channels.slice(0, 3).every(channel => channel.mean > 175), 'Cinematic artwork must stay light ' + layout);
    assert.equal(boothFrameFor('vintage-film', layout, 'signature').signature.paper, '#fff4df');
  }
  Object.assign(process.env, env);

  const uuid = n => `aaaaaaaa-1111-4111-8111-${String(n).padStart(12, '0')}`;
  const demoId = uuid(1);
  const customerId = uuid(2);
  const trackingToken = uuid(3);
  const auth = {
    token: trackingToken,
    ownerProof: createHmac('sha256', env.UPLOAD_ABUSE_SECRET).update('tracking-owner-v1:' + trackingToken).digest('hex'),
  };
  const publication = { demo_id: demoId, customer_id: customerId, slug: 'fixture-wedding', expires_at: null };
  const hash = token => createHash('sha256').update(token).digest('hex');
  let grant;
  let memoryGrants = [];
  let photoApprovalMigrated = false;
  let failMemoryUpload = false;
  const takes = new Map();
  const wall = new Map();
  const storage = new Map();
  let customerStatus = 'confirmed';
  let reads = 0;
  const wishes = Array.from({ length: 112 }, (_, i) => ({
    id: uuid(i + 100), demo_id: demoId, guest_name: 'Khách thử ' + i, message: 'Chúc hai bạn hạnh phúc',
    created_at: new Date(2027, 0, i + 1).toISOString(), live_consent: true, live_state: 'approved',
  }));
  const oldWish = { ...wishes[0], id: uuid(300), live_consent: null, live_state: 'pending' };
  const optedOut = { ...oldWish, id: uuid(301), live_consent: false };
  const other = { ...oldWish, id: uuid(302), demo_id: uuid(99), live_consent: true };
  wishes.push(oldWish, optedOut, other);
  const ok = data => Response.json(data);

  globalThis.fetch = async (input, init = {}) => {
    reads++;
    const url = new URL(String(input));
    assert.equal(url.origin, env.SUPABASE_URL);
    const path = url.pathname.split('/').at(-1);
    const q = url.searchParams;
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : {};
    if (path === 'is_admin') return ok(init.headers.Authorization === 'Bearer fixture-admin');
    if (path === 'customers') return ok([{ status: customerStatus }]);
    if (path === 'invitation_demos') return ok([{ template_id: 'sealed-with-love', payload: {
      brideName: 'Cô dâu mẫu', groomName: 'Chú rể mẫu', weddingDate: '2027-02-14',
      address: 'Private test field', photos: [{ role: 'cover', photoId: uuid(4) }],
    } }]);
    if (path === 'invitation_rsvp_shares') return ok(q.get('token') === 'eq.' + trackingToken ? [{ demo_id: demoId }] : []);
    if (path === 'published_invitations') return ok(
      (q.has('slug') && q.get('slug') !== 'eq.' + publication.slug) ||
      (q.has('demo_id') && q.get('demo_id') !== 'eq.' + demoId) ? [] : [publication],
    );
    if (path === 'invitation_gift_grants') {
      if (q.get('feature') === 'in.(memory_wall,photo_booth)') return ok(memoryGrants);
      if (Array.isArray(body)) {
        memoryGrants = body.map(row => ({
          expires_at: null,
          ...memoryGrants.find(previous => previous.feature === row.feature),
          ...row,
        }));
        return new Response(null, { status: 201 });
      }
      if (q.get('feature') === 'eq.memory_wall') {
        assert.equal(q.get('demo_id'), 'eq.' + demoId);
        const photoGrant = memoryGrants.find(row => row.feature === 'memory_wall');
        if (!photoGrant || (init.method === 'PATCH' && !photoGrant.enabled)) return ok([]);
        if (init.method === 'PATCH') Object.assign(photoGrant, body);
        return ok([photoGrant]);
      }
      if (init.method === 'POST') {
        grant = { display_token_hash: null, feed_revision: 0, ...grant, ...body };
        return new Response(null, { status: 201 });
      }
      if (q.has('display_token_hash') && q.get('display_token_hash') !== 'eq.' + grant?.display_token_hash) return ok([]);
      if (init.method === 'PATCH') {
        if (!grant?.enabled) return ok([]);
        Object.assign(grant, body);
      }
      if (q.has('display_token_hash') && grant) {
        assert(q.get('select').includes('published_invitations!inner(') && q.get('select').includes('customers!inner(status)'));
        return ok([{ ...grant, published_invitations: { ...publication, customers: { status: customerStatus } } }]);
      }
      return ok(grant ? [grant] : []);
    }
    if (path === 'save_wedding_booth_take') {
      assert.match(body.p_image, /^\\xffd8/);
      takes.set(body.p_device, { demo_id: demoId, image: body.p_image, hash: body.p_download });
      return ok('2027-01-01T00:00:00Z');
    }
    if (path === 'wedding_booth_takes') {
      if (init.method === 'DELETE') {
        takes.delete(q.get('device_hash').slice(3));
        return new Response(null, { status: 204 });
      }
      return ok([...takes.values()].filter(row => q.get('download_hash') === 'eq.' + row.hash));
    }
    if (path === 'reserve_wedding_memory_photo') {
      assert.equal(body.p_demo, demoId);
      wall.set(body.p_id, { id: body.p_id, demo_id: demoId, guest_name: body.p_name, caption: body.p_caption, state: 'uploading', created_at: '2026-12-02T00:00:00Z' });
      return new Response(null, { status: 200 });
    }
    if (path === 'finalize_wedding_memory_photo') {
      if (!photoApprovalMigrated) return new Response(null, { status: 404 });
      assert.equal(body.p_demo, demoId);
      assert(storage.has(body.p_photo + '.jpg'), 'Complete the file upload before approval');
      const photo = wall.get(body.p_photo);
      if (photo?.state !== 'uploading') return ok(null);
      const photoGrant = memoryGrants.find(row => row.feature === 'memory_wall');
      photo.state = photoGrant?.enabled && photoGrant.auto_approve_photos ? 'approved' : 'pending';
      return ok(photo.state);
    }
    if (path === 'wedding_memory_photos') {
      const rows = [...wall.values()].filter(row => (!q.has('id') || q.get('id') === 'eq.' + row.id)
        && (!q.has('demo_id') || q.get('demo_id') === 'eq.' + row.demo_id)
        && (!q.has('state') || q.get('state') === 'eq.' + row.state || q.get('state').split(/[(),]/).includes(row.state)));
      if (init.method === 'PATCH') rows.forEach(row => { row.state = body.state; });
      if (init.method === 'DELETE') rows.forEach(row => wall.delete(row.id));
      return ok(rows);
    }
    if (url.pathname.includes('/storage/v1/object/sign/wedding-memory-wall/')) {
      return ok({ signedURL: '/object/sign/wedding-memory-wall/' + path + '?test-token' });
    }
    if (url.pathname.includes('/storage/v1/object/') && url.pathname.includes('/wedding-memory-wall')) {
      if (init.method === 'DELETE') {
        body.prefixes.forEach(key => storage.delete(key.split('/').at(-1)));
        return ok([]);
      }
      if (init.method === 'POST') {
        if (failMemoryUpload) return new Response(null, { status: 502 });
        storage.set(path, init.body);
        return ok({ id: path });
      }
      return storage.has(path) ? new Response(storage.get(path)) : new Response(null, { status: 404 });
    }
    if (path === 'invitation_wishes') {
      assert.equal(q.get('demo_id'), 'eq.' + demoId);
      if (init.method === 'PATCH') {
        assert.match(q.get('id'), /^in\.\([a-f0-9,-]+\)$/);
        const ids = q.get('id').slice(4, -1).split(',');
        const matched = wishes.filter(wish => wish.demo_id === demoId && ids.includes(wish.id)
          && q.get('live_state') === 'neq.' + body.live_state
          && wish.live_state !== body.live_state
          && (body.live_state !== 'approved' || wish.live_consent === true || (wish.live_consent === null && q.has('or'))));
        for (const wish of matched) {
          if (wish.live_state === 'approved' || body.live_state === 'approved') grant.feed_revision++;
          wish.live_state = body.live_state;
        }
        return ok(matched.map(wish => ({ id: wish.id })));
      }
      const rows = wishes.filter(row => row.demo_id === demoId && (!q.has('live_state') || q.get('live_state') === 'eq.' + row.live_state)
        && (!q.has('id') || row.id > q.get('id').slice(3)));
      return ok(rows.slice(Number(q.get('offset')), Number(q.get('offset')) + Number(q.get('limit'))));
    }
    if (path === 'submit_gift_guest_wish') {
      assert.equal(body.p_demo, demoId);
      assert.match(body.p_visitor, /^[a-f0-9]{64}$/);
      if (!grant?.enabled || publication.expires_at || !['confirmed', 'completed'].includes(customerStatus)) return ok(410);
      if (!wishes.some(wish => wish.id === body.p_id)) {
        const approved = body.p_consent && grant.auto_approve_wishes;
        wishes.push({
          id: body.p_id, demo_id: demoId, guest_name: body.p_name, message: body.p_message,
          created_at: '2027-02-14T10:00:00Z', live_consent: body.p_consent, live_state: approved ? 'approved' : 'pending',
        });
        if (approved) grant.feed_revision++;
      }
      return ok(200);
    }
    throw new Error('Unexpected database request ' + path);
  };

  async function call(action, body, status = 200, admin = false) {
    const response = await endpoint.fetch(new Request('https://gift-test.invalid/api/wedding-gifts?action=' + action, {
      method: 'POST', headers: {
        'Content-Type': 'application/json',
        ...(admin ? { Authorization: 'Bearer fixture-admin' } : {}),
      },
      body: JSON.stringify(body),
    }));
    const result = await response.json();
    assert.equal(response.status, status, action + ' ' + JSON.stringify(result));
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    return result;
  }

  const config = { demoId, enabled: true, expiresAt: null, maxVisible: 20, intervalSeconds: 10, letter: 'Mừng ngày vui' };
  await call('admin-save', config, 401);
  await call('owner-state', { token: trackingToken }, 403);
  assert.equal((await call('owner-state', auth)).enabled, false);
  await call('guest-info', { slug: publication.slug }, 410);
  await call('owner-link', auth, 410);
  await call('admin-save', { ...config, maxVisible: 21 }, 400, true);
  await call('admin-save', { ...config, expiresAt: '2020-01-01T00:00:00.000Z' }, 400, true);
  await call('admin-save', config, 200, true);
  const owner = await call('owner-state', auth);
  assert.equal(owner.letter, config.letter);
  assert.equal(owner.guestSlug, publication.slug);
  const link = await call('owner-link', auth);
  const first = link.path.split('/').at(-1);
  assert.equal(link.linkKey, (await call('owner-state', auth)).linkKey);
  assert.equal(grant.display_token_hash, hash(first));
  assert.notEqual(grant.display_token_hash, first);
  await call('board', { token: trackingToken }, 404);
  await call('board', { token: grant.display_token_hash }, 404);
  const head = await call('board', { token: first });
  assert.deepEqual(Object.keys(head.invitation).sort(), ['couple', 'cover', 'date', 'slug']);
  assert(head.invitation.cover.includes('action=invitation-photo'));
  assert.equal(head.wishes.length, 100);
  assert.deepEqual(Object.keys(head.wishes[0]).sort(), ['id', 'message', 'name', 'submittedAt']);
  const tail = await call('board', { token: first, revision: head.revision, after: head.next });
  assert.equal(tail.wishes.length, 12);
  assert.equal(tail.next, null);
  const beforePoll = reads;
  const unchanged = await Promise.all(Array.from({ length: 100 }, () =>
    call('board', { token: first, revision: head.revision })));
  assert(unchanged.every(result => result.unchanged));
  assert.equal(reads - beforePoll, 100, 'Each unchanged board poll uses one Supabase request');
  await call('owner-moderate', { ...auth, wishId: oldWish.id, state: 'approved' }, 409);
  await call('owner-moderate', { ...auth, wishId: optedOut.id, state: 'approved', confirmedConsent: true }, 409);
  await call('owner-moderate', { ...auth, wishId: oldWish.id, state: 'approved', confirmedConsent: true });
  assert.equal((await call('board', { token: first, revision: head.revision, after: head.next })).reset, true);

  const guest = { slug: publication.slug, name: 'Khách gửi từ QR', message: 'Chúc mừng!', consent: true, requestId: uuid(400) };
  await call('guest-submit', { ...guest, message: ' ' }, 400);
  await call('guest-submit', guest);
  await call('guest-submit', guest);
  assert.equal(wishes.filter(wish => wish.id === guest.requestId).length, 1);
  const pending = await call('owner-wishes', { ...auth, filter: 'pending' });
  assert(pending.wishes.some(wish => wish.id === guest.requestId && wish.consent));
  assert.equal((await call('owner-state', auth)).autoApproveAvailable, false);
  await call('owner-auto-approve', { ...auth, enabled: true }, 409);
  grant.auto_approve_wishes = false;
  await call('owner-auto-approve', { token: trackingToken, enabled: true }, 403);
  assert.equal((await call('owner-auto-approve', { ...auth, enabled: true })).autoApprove, true);
  assert.equal((await call('owner-state', auth)).autoApprove, true);
  const automatic = { ...guest, requestId: uuid(401) };
  const declined = { ...guest, requestId: uuid(402), consent: false };
  const beforeSubmit = grant.feed_revision;
  await call('guest-submit', automatic);
  await call('guest-submit', automatic);
  await call('guest-submit', declined);
  assert.equal(grant.feed_revision, beforeSubmit + 1);
  assert.equal(wishes.find(wish => wish.id === automatic.requestId).live_state, 'approved');
  assert.equal(wishes.find(wish => wish.id === declined.requestId).live_state, 'pending');
  assert.equal(wishes.find(wish => wish.id === guest.requestId).live_state, 'pending');
  const batch = await call('owner-moderate', {
    ...auth, wishIds: [guest.requestId, optedOut.id, other.id, guest.requestId], state: 'approved',
  });
  assert.deepEqual(batch, { ok: true, updated: 1, skipped: 2 });
  await call('owner-moderate', { ...auth, wishIds: Array.from({ length: 26 }, (_, index) => uuid(index)), state: 'hidden' }, 400);
  assert.equal((await call('owner-moderate', {
    ...auth, wishIds: [automatic.requestId, guest.requestId], state: 'hidden',
  })).updated, 2);
  assert.equal(wishes.find(wish => wish.id === guest.requestId).live_state, 'hidden');
  assert.equal(wishes.find(wish => wish.id === automatic.requestId).live_state, 'hidden');
  await call('owner-auto-approve', { ...auth, enabled: false });
  await call('guest-submit', { ...guest, requestId: uuid(403) });
  assert.equal(wishes.find(wish => wish.id === uuid(403)).live_state, 'pending');

  const second = (await call('owner-link', auth)).path.split('/').at(-1);
  await call('board', { token: first }, 404);
  await call('board', { token: second });
  await call('owner-revoke', auth);
  await call('board', { token: second }, 404);
  const third = (await call('owner-link', auth)).path.split('/').at(-1);
  await call('admin-save', { ...config, enabled: false }, 200, true);
  await call('board', { token: third }, 404);
  await call('guest-submit', guest, 410);
  await call('admin-save', config, 200, true);
  await call('board', { token: third }, 404);
  const fourth = (await call('owner-link', auth)).path.split('/').at(-1);
  publication.expires_at = '2020-01-01T00:00:00Z';
  await call('board', { token: fourth }, 410);
  publication.expires_at = null;
  customerStatus = 'new';
  await call('guest-info', { slug: publication.slug }, 404);

  customerStatus = 'confirmed';
  const memoryScope = { slug: publication.slug };
  await call('memories-info', memoryScope, 410);
  await call('memories-admin-save', { demoId, photoBooth: true, memoryWall: true }, 401);
  const boothCopy = { headline: '  CHÚNG MÌNH  CƯỚI! ', subtitle: 'Cùng lưu ngày vui\n nhé.' };
  await call('memories-admin-save', { demoId, photoBooth: false, memoryWall: true, boothCopy }, 401);
  await call('memories-admin-save', { demoId, photoBooth: false, memoryWall: true, boothCopy: { ...boothCopy, headline: 'A'.repeat(57) } }, 400, true);
  await call('memories-admin-save', { demoId, photoBooth: false, memoryWall: true, boothCopy }, 200, true);
  assert.equal((await call('memories-info', memoryScope)).boothCopy, undefined, 'Draft copy stays private with Photo Booth disabled');
  const savedBooth = (await call('admin-config', { demoId }, 200, true)).memories;
  assert.equal(savedBooth.booth.templateId, 'sealed-with-love');
  assert.deepEqual(savedBooth.boothCopy, { headline: 'CHÚNG MÌNH CƯỚI!', subtitle: 'Cùng lưu ngày vui nhé.' });
  assert.deepEqual(await call('memories-admin-save', { demoId, photoBooth: true, memoryWall: true }, 200, true),
    { photoBooth: true, memoryWall: true });
  assert.equal((await call('owner-state', auth)).memoriesSlug, publication.slug);
  const memoryInfo = await call('memories-info', memoryScope);
  assert(memoryInfo.photoBooth);
  assert.equal(memoryInfo.cover, '/api/customer-media?action=invitation-photo&slug=fixture-wedding&photoId=' + uuid(4));
  assert.deepEqual(memoryInfo.boothCopy, savedBooth.boothCopy, 'The existing save client also preserves the draft');
  const customizedFrame = boothFrameFor(memoryInfo.templateId, 'grid', 'signature', memoryInfo.boothCopy);
  assert.equal(customizedFrame.signature.headline, savedBooth.boothCopy.headline);
  assert.equal(customizedFrame.signature.subtitle, savedBooth.boothCopy.subtitle);
  assert.equal(boothCaption(customizedFrame, memoryInfo.names, memoryInfo.date).date, '14 · 02 · 2027');
  await call('memories-admin-save', { demoId, photoBooth: true, memoryWall: true, boothCopy: { headline: '', subtitle: '' } }, 200, true);
  assert.equal((await call('memories-info', memoryScope)).boothCopy, undefined, 'Reset restores the two template defaults');
  assert.deepEqual(await call('memories-owner-settings', auth), { autoApprove: false, autoApproveAvailable: false });
  await call('memories-owner-auto-approve', { token: trackingToken, enabled: true }, 403);
  await call('memories-owner-auto-approve', { ...auth, enabled: true }, 409);
  const png = await sharp({ create: { width: 12, height: 16, channels: 3, background: '#b8466d' } }).png().toBuffer();
  const upload = async (action, metadata, status = 200, bytes = png) => {
    const form = new FormData();
    form.set('photo', new Blob([bytes], { type: 'image/png' }), 'fixture.png');
    for (const [key, value] of Object.entries({ ...memoryScope, ...metadata })) form.set(key, value);
    const response = await endpoint.fetch(new Request('https://gift-test.invalid/api/wedding-gifts?action=memories-' + action, { method: 'POST', body: form }));
    const result = await response.json();
    assert.equal(response.status, status, action + ' ' + JSON.stringify(result));
    return result;
  };
  const get = path => endpoint.fetch(new Request('https://gift-test.invalid' + path));
  const device = 'd'.repeat(64);
  await upload('take', { device }, 422, Buffer.from('invalid'));
  const take1 = await upload('take', { device });
  const anotherDevice = await upload('take', { device: 'e'.repeat(64) });
  const take2 = await upload('take', { device });
  assert.equal((await get(take1.download)).status, 404);
  const downloadable = await get(take2.download);
  assert.equal(downloadable.status, 200);
  assert.match(downloadable.headers.get('Content-Disposition'), /^attachment/);
  assert.equal(downloadable.headers.get('Cache-Control'), 'private, no-store');
  assert.equal((await sharp(Buffer.from(await downloadable.arrayBuffer())).metadata()).format, 'jpeg');
  await call('memories-clear', { ...memoryScope, device });
  assert.equal((await get(take2.download)).status, 404);
  assert.equal((await get(anotherDevice.download)).status, 200);

  await upload('share', { name: 'Một người bạn' }, 400);
  assert.deepEqual(await upload('share', { name: 'Một người bạn', caption: 'Ngày vui!', consent: 'true' }), { ok: true, state: 'pending' });
  assert.equal((await call('memories-list', memoryScope)).photos.length, 0);
  await call('memories-owner-list', { token: trackingToken }, 403);
  const pendingPhoto = (await call('memories-owner-list', auth)).photos[0];
  assert.equal(pendingPhoto.state, 'pending');
  const photo = '/api/wedding-gifts?action=memories-photo&slug=' + publication.slug + '&id=' + pendingPhoto.id;
  assert.equal((await get(photo)).status, 404);
  await call('memories-owner-moderate', { ...auth, id: pendingPhoto.id, state: 'approved' });
  assert.equal((await get(photo)).status, 200);
  assert.equal((await call('memories-list', memoryScope)).photos[0].caption, 'Ngày vui!');
  await call('memories-owner-moderate', { ...auth, id: pendingPhoto.id, state: 'hidden' });
  assert.equal((await get(photo)).status, 404);
  await call('memories-owner-moderate', { ...auth, id: pendingPhoto.id, state: 'deleting' });
  assert.equal(storage.size, 0);
  assert.equal(wall.size, 0);
  assert.equal((await get('/api/wedding-gifts?action=memories-cleanup')).status, 401);

  photoApprovalMigrated = true;
  const wallGrant = memoryGrants.find(row => row.feature === 'memory_wall');
  wallGrant.auto_approve_photos = false;
  assert.deepEqual(await call('memories-owner-settings', auth), { autoApprove: false, autoApproveAvailable: true });
  assert.equal((await upload('share', { name: 'Khách gửi trước', consent: 'true' })).state, 'pending');
  await call('memories-owner-auto-approve', { ...auth, enabled: 'true' }, 400);
  assert.deepEqual(await call('memories-owner-auto-approve', { ...auth, enabled: true }), { autoApprove: true, autoApproveAvailable: true });
  await upload('share', { name: 'Khách chưa đồng ý', consent: 'false' }, 400);
  assert.equal(wall.size, 1);
  failMemoryUpload = true;
  await upload('share', { name: 'Ảnh lỗi', consent: 'true' }, 502);
  failMemoryUpload = false;
  assert.equal(wall.size, 1);
  assert.equal((await upload('share', { name: 'Khách chia sẻ', caption: 'Ngày vui!', consent: 'true' })).state, 'approved');
  const snapshot = await call('memories-board', memoryScope);
  const projected = snapshot.photos;
  assert.equal(projected.length, 1);
  assert.match(snapshot.revision, /^[a-f0-9]{64}$/);
  assert.deepEqual(await call('memories-board', { ...memoryScope, revision: snapshot.revision }),
    { unchanged: true, revision: snapshot.revision });
  const [approved] = projected;
  assert.deepEqual(Object.keys(approved).sort(), ['id', 'url']);
  const inline = await get(approved.url);
  assert.equal(inline.status, 200);
  assert.equal(inline.headers.get('Content-Disposition'), null);
  const downloadPath = memoriesPhotoDownloadPath(publication.slug, approved.id);
  const attachment = await get(downloadPath);
  assert.equal(attachment.status, 200);
  assert.equal(attachment.headers.get('Content-Type'), 'image/jpeg');
  assert.match(attachment.headers.get('Content-Disposition'), /^attachment/);
  assert.deepEqual(Buffer.from(await attachment.arrayBuffer()), Buffer.from(await inline.arrayBuffer()));
  const ownerPhotos = (await call('memories-owner-list', auth)).photos;
  assert.equal(ownerPhotos.find(row => row.id === approved.id).name, 'Khách chia sẻ');
  assert.equal(ownerPhotos.find(row => row.id === approved.id).caption, 'Ngày vui!');
  assert.equal(ownerPhotos.find(row => row.name === 'Khách gửi trước').state, 'pending');
  await call('memories-owner-moderate', { ...auth, id: approved.id, state: 'hidden' });
  const hiddenSnapshot = await call('memories-board', { ...memoryScope, revision: snapshot.revision });
  assert.equal(hiddenSnapshot.photos.length, 0);
  assert.notEqual(hiddenSnapshot.revision, snapshot.revision);
  assert.equal((await get(approved.url)).status, 404);
  assert.equal((await get(downloadPath)).status, 404);
  assert.equal((await upload('share', { consent: 'true' })).state, 'approved');
  const anonymous = (await call('memories-board', memoryScope)).photos[0];
  assert.deepEqual(Object.keys(anonymous).sort(), ['id', 'url']);
  assert.equal((await call('memories-owner-list', auth)).photos.find(row => row.id === anonymous.id).name, 'Khách mời');
  await call('memories-owner-auto-approve', { ...auth, enabled: false });
  assert.equal((await upload('share', { name: 'Khách gửi sau', consent: 'true' })).state, 'pending');
  await call('memories-admin-save', { demoId, photoBooth: true, memoryWall: false }, 200, true);
  await call('memories-board', memoryScope, 410);
  assert.equal((await get(memoriesPhotoDownloadPath(publication.slug, anonymous.id))).status, 410);
  await call('memories-owner-auto-approve', { ...auth, enabled: true }, 410);

  const boothMarkup = renderToStaticMarkup(createElement(PhotoBooth, { slug: publication.slug, info: memoryInfo }));
  const frameStart = boothMarkup.indexOf('wm-booth__view');
  const cameraControls = boothMarkup.indexOf('wm-booth__capture');
  const consentControl = boothMarkup.indexOf('Đồng ý và gửi ảnh này lên Tường ảnh');
  assert(frameStart >= 0 && frameStart < cameraControls && consentControl === -1);
  assert(boothMarkup.includes('Sáng hơn'));
  assert.match(boothMarkup, /role="switch" aria-checked="true" aria-label="Bộ lọc Tự nhiên"/);
  assert(!boothMarkup.includes('Tên của bạn') && !boothMarkup.includes('Ghi chú'));
  assert(boothMarkup.includes('wm-frame__ornaments') && boothMarkup.includes(savedBooth.boothCopy.headline));
  assert(boothMarkup.includes('4 ảnh 2×2') && boothMarkup.includes('Riêng mẫu thiệp') && boothMarkup.includes('Theo chủ đề'));
  const introMarkup = renderToStaticMarkup(createElement(MemoriesIntro));
  assert(introMarkup.includes('3 ảnh dọc') && introMarkup.includes('2×2') && introMarkup.includes('Chủ đề thiệp'));
  const publicGuide = renderToStaticMarkup(createElement(WeddingGiftGuideContent));
  assert(publicGuide.includes('Chủ thiệp duyệt và trình chiếu ảnh'));
  assert(!publicGuide.includes('quản trị viên') && !publicGuide.includes('/admin/gifts') && !publicGuide.includes('Cấp Live Board cho thiệp này'));
  const adminGuide = renderToStaticMarkup(createElement(AdminGiftGuideContent));
  assert.equal((adminGuide.match(/<figure>/g) ?? []).length, 5);
  assert.equal((adminGuide.match(/<img /g) ?? []).length, 5);
  assert(adminGuide.includes('Lưu cấu hình') && adminGuide.includes('Lưu Wedding Memories') && adminGuide.includes('Tự động duyệt ảnh mới'));
  for (const file of ['choose', 'live-board', 'memories', 'handoff', 'verify']) {
    const { format, width, height } = await sharp('src/components/gifts/admin-guide/' + file + '.webp').metadata();
    assert.deepEqual({ format, width, height }, { format: 'webp', width: 960, height: 660 });
  }
  assert(!renderToStaticMarkup(createElement(AdminGiftGuidePage)).includes('Lưu Wedding Memories'));
  const originalWindow = globalThis.window;
  try {
    globalThis.window = { location: { origin: 'https://gift-test.invalid' } };
    const boardMarkup = renderToStaticMarkup(createElement(MemoryWallBoard, { slug: publication.slug, info: memoryInfo }));
    assert(boardMarkup.includes('https://gift-test.invalid/gifts/memories/fixture-wedding/chup-anh'));
    assert(boardMarkup.includes('Mã QR mở trang chụp và chia sẻ ảnh'));
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }

  const data = Array.from({ length: 513 }, (_, index) => ({ id: String(index), name: 'Khách', message: 'Chúc mừng!', submittedAt: '2027-01-01T00:00:00Z' }));
  let queue = reconcileWishQueue(null, data);
  const seen = new Set();
  for (let i = 0; i < 513; i++) seen.add(takeNextWish(queue, new Set(), true).wish.id);
  assert.equal(seen.size, 513);
  queue = reconcileWishQueue(queue, [...data.slice(1), { ...data[0], id: 'new' }]);
  const next = takeNextWish(queue, new Set(), true);
  assert.equal(next.wish.id, 'new');
  assert.equal(next.isNew, true);
  assert.notEqual(takeNextWish(queue, new Set(['new']), true).wish.id, 'new');
  assert(!queue.wishes.has('0'));
  assert.deepEqual(wishLayout(1836, 470, false), { across: 4, stagger: true });
  assert.deepEqual(wishLayout(390, 470, false), { across: 1, stagger: false });
  assert.deepEqual(wishLayout(480, 240, true), { across: 1, stagger: false });

  const firstLefts = new Set();
  const duration = 18_500;
  for (let seed = 1; seed <= 80; seed++) {
    let state = seed * 7253;
    const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const occupied = [];
    for (let index = 0; index < 4; index++) {
      const long = index === 0 && seed % 2 === 0;
      const path = chooseWishPath(4, true, occupied, 0, long, random);
      assert(path, 'Not enough horizontal space for seed ' + seed);
      assert(path.left >= 0 && path.left + path.width <= 1.000001);
      assert(!occupied.some(other => path.left < other.left + other.width - 1e-8 && other.left < path.left + path.width - 1e-8));
      occupied.push({ ...path, long, startedAt: 0, duration });
    }
    const [first] = occupied;
    assert(first.left + first.width / 2 >= .32 && first.left + first.width / 2 <= .68);
    firstLefts.add(first.left.toFixed(2));
    assert.equal(chooseWishPath(4, true, occupied, 7000, false, random), undefined);
    assert.equal(chooseWishPath(4, false, occupied, 7800, false, random), undefined);
    assert.equal(chooseWishPath(4, true, occupied, 7800, true, random), undefined);
    for (let index = 0; index < (first.long ? 3 : 4); index++) {
      const path = chooseWishPath(4, true, occupied, 7800, false, random);
      assert(path, 'Eligible path should be reusable');
      assert(!first.long || path.left !== first.left);
      occupied.push({ ...path, long: false, startedAt: 7800, duration });
    }
    assert.equal(chooseWishPath(4, true, occupied, 7800, false, random), undefined);
  }
  assert(firstLefts.size >= 10);
  const beforeWait = queue.order.slice();
  assert.equal(takeNextWish(queue, new Set(), true, () => false), null);
  assert.deepEqual(queue.order, beforeWait);
  const longWish = { ...data[0], id: 'long', message: 'Lời chúc dài '.repeat(30) };
  const filler = Array.from({ length: 10 }, (_, index) => ({ ...data[index], id: 'short-' + index }));
  const mixed = reconcileWishQueue(reconcileWishQueue(null, []), [...filler, longWish]);
  mixed.priority = [longWish.id, ...filler.map(wish => wish.id)];
  const flightsAt = (now, clearFirstAt) => [.015, .262, .512, .760].map((left, index) => ({
    left, width: .2025, long: false, wish: { ...data[index], id: 'flying-' + index },
    startedAt: (index === 0 ? clearFirstAt : now + 10_000) - shortWishDuration,
    duration: shortWishDuration,
  }));
  const early = flightsAt(0, 9500);
  const scheduled = scheduleWish(mixed, early, { across: 4, stagger: true, now: 0, prioritize: true });
  assert.equal(scheduled?.wish.id, filler[0].id, 'Blocked long wish must not stall an available short path');
  assert.equal(mixed.priority[0], longWish.id);
  assert.equal(mixed.waiting.get(longWish.id), 0);

  const agedTime = shortWishDuration;
  const occupiedLater = flightsAt(agedTime, agedTime + 4000);
  const otherPaths = scheduleWish(mixed, occupiedLater, { across: 4, stagger: true, now: agedTime, prioritize: false });
  assert.equal(mixed.reservation?.id, longWish.id);
  assert(otherPaths && otherPaths.wish.id !== longWish.id, 'Keep scheduling on unreserved paths');
  assert(otherPaths.path.left >= mixed.reservation.path.left + mixed.reservation.path.width - 1e-8);
  const afterExpiry = occupiedLater.slice(1);
  const launchedLong = scheduleWish(mixed, afterExpiry, { across: 4, stagger: true, now: agedTime + 4000, prioritize: true });
  assert.equal(launchedLong?.wish.id, longWish.id, 'Long wish must take its path before priority traffic refills it');
  assert(launchedLong.long && launchedLong.isNew);
  assert.equal(mixed.reservation, undefined);
  assert(!mixed.waiting.has(longWish.id));
  mixed.waiting.set(longWish.id, agedTime);
  mixed.reservation = { id: longWish.id, path: launchedLong.path };
  const revoked = reconcileWishQueue(mixed, filler);
  assert(!revoked.waiting.has(longWish.id));
  assert.equal(revoked.reservation, undefined);
  const qr = renderToStaticMarkup(createElement(GiftQr, { url: 'https://gift-test.invalid/gifts/guest/fixture-wedding' }));
  assert(qr.includes('Mã QR gửi lời chúc') && qr.includes('<path'));
  assert(printableGiftQr('https://gift-test.invalid/gifts/guest/fixture-wedding').startsWith('data:image/svg+xml'));
  const configJSON = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert(configJSON.headers.some(rule => rule.source.includes('tracking|gifts') && rule.headers.some(header => header.key === 'Referrer-Policy' && header.value === 'no-referrer')));
  console.log('PASS: Wedding Gifts permissions, auto-approval/consent, 513-wish rotation, token/expiry checks, layout-specific Photo Booth artwork at intrinsic dimensions, guest/admin guides, capture controls and Wall QR.');
} finally {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await vite.close();
}
