import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { normalizeBoothCopy } from '../src/data/boothCopy.js';
import { db, MediaError, requireAdmin, signAsset, supabase } from './customerMedia.js';

type Publication = { demo_id: string; customer_id: string; slug: string; expires_at: string | null };
type Features = { memoryWall: boolean; photoBooth: boolean };
type MemoryGrant = { feature: string; enabled: boolean; expires_at: string | null; auto_approve_photos?: boolean; team_letter?: string };
type Access = {
  publication: (filter: string) => Promise<Publication>;
  activePublication: (row: Publication) => Promise<Publication>;
  ownerDemo: (body: Record<string, unknown>) => Promise<string>;
  id: (value: unknown) => string;
  slug: (value: unknown) => string;
  digest: (purpose: string, input: string) => string;
};
type Photo = { id: string; demo_id: string; guest_name: string; caption: string; state: 'uploading' | 'pending' | 'approved' | 'hidden' | 'deleting'; created_at: string };

const bucket = 'wedding-memory-wall';
const maxImage = 1_572_864;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const tokenPattern = /^[a-f0-9]{64}$/;
const photoIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const offsetLimit = 20;
const headers = { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' };
const reply = (value: unknown) => Response.json(value, { headers });
const photoPath = (photo: Pick<Photo, 'demo_id' | 'id'>) => `${photo.demo_id}/${photo.id}.jpg`;
const wallGrantPath = (demoId: string) => `invitation_gift_grants?demo_id=eq.${demoId}&feature=eq.memory_wall`;

export function giftCoverLink(photos: unknown, slug: string) {
  const refs = Array.isArray(photos) ? photos : [];
  const cover = refs.find(ref => ref?.role === 'cover' && typeof ref.photoId === 'string' && photoIdPattern.test(ref.photoId));
  return cover ? `/api/customer-media?action=invitation-photo&slug=${encodeURIComponent(slug)}&photoId=${cover.photoId}` : null;
}

function token(value: unknown) {
  if (typeof value !== 'string' || !tokenPattern.test(value)) throw new MediaError(404, 'Link ảnh không hợp lệ.');
  return value;
}

const memoryGrants = (demoId: string) => db<MemoryGrant[]>(
  `invitation_gift_grants?demo_id=eq.${demoId}&feature=in.(memory_wall,photo_booth)&select=feature,enabled,expires_at,team_letter`,
);

function activeFeatures(rows: MemoryGrant[]): Features {
  const active = (name: string) => rows.some(row => row.feature === name && row.enabled
    && (row.expires_at === null || Date.parse(row.expires_at) > Date.now()));
  return { memoryWall: active('memory_wall'), photoBooth: active('photo_booth') };
}

async function features(demoId: string) {
  return activeFeatures(await memoryGrants(demoId));
}

// Each feature has its own grant row. Photo Booth uses the existing editorial
// copy field on its row, separately from the team letter on the Live Board row.
function readBoothCopy(rows: MemoryGrant[]) {
  const saved = rows.find(row => row.feature === 'photo_booth')?.team_letter;
  if (!saved) return undefined;
  try { return normalizeBoothCopy(JSON.parse(saved)) ?? undefined; }
  catch { return undefined; }
}

async function weddingBoothInvitation(row: Publication) {
  const [[demo], [pinned]] = await Promise.all([
    db<Array<{ template_id: string; payload: Record<string, unknown> }>>(
      `invitation_demos?id=eq.${row.demo_id}&select=template_id,payload&limit=1`,
    ),
    db<Array<{ presentation_template_id: string | null }>>(
      `published_invitations?demo_id=eq.${row.demo_id}&select=presentation_template_id&limit=1`,
    ),
  ]);
  if (!demo) throw new MediaError(404, 'Không tìm thấy thiệp cưới.');
  return {
    templateId: pinned?.presentation_template_id || demo.template_id,
    names: [demo.payload?.brideName, demo.payload?.groomName].map(name => typeof name === 'string' ? name.trim().slice(0, 100) : '').filter(Boolean),
    date: typeof demo.payload?.weddingDate === 'string' ? demo.payload.weddingDate.slice(0, 45) : '',
    cover: giftCoverLink(demo.payload?.photos, row.slug),
  };
}

export async function weddingMemoryConfig(row: Publication) {
  const [grants, booth] = await Promise.all([memoryGrants(row.demo_id), weddingBoothInvitation(row)]);
  return { ...activeFeatures(grants), booth, boothCopy: readBoothCopy(grants) };
}

async function photoApprovalSettings(demoId: string) {
  // Reading the grant without a new column projection also works before the migration.
  const [grant] = await db<MemoryGrant[]>(wallGrantPath(demoId) + '&select=*&limit=1');
  return { autoApprove: grant?.auto_approve_photos === true, autoApproveAvailable: typeof grant?.auto_approve_photos === 'boolean' };
}

export async function weddingMemoryAccess(demoId: string) {
  return features(demoId);
}

async function guestScope(slug: unknown, access: Access) {
  const row = await access.activePublication(await access.publication('slug=eq.' + access.slug(slug)));
  const grants = await memoryGrants(row.demo_id);
  return { row, ...activeFeatures(grants), boothCopy: readBoothCopy(grants) };
}

async function normalizePhoto(file: FormDataEntryValue | null) {
  if (!(file instanceof Blob) || file.size < 1 || file.size > maxImage) {
    throw new MediaError(413, 'Ảnh tải lên tối đa 1,5 MiB.');
  }
  try {
    const sharp = (await import('sharp')).default;
    const raw = Buffer.from(await file.arrayBuffer());
    const image = sharp(raw, { limitInputPixels: 24_000_000, failOn: 'warning' });
    const meta = await image.metadata();
    if (!['jpeg', 'png', 'webp'].includes(meta.format ?? '') || (meta.pages ?? 1) !== 1)
      throw new Error('Unsupported image');
    return await image.rotate().resize({ width: 1500, height: 1500, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#fffaf1' }).jpeg({ quality: 88 }).toBuffer();
  } catch {
    throw new MediaError(422, 'Ảnh không hợp lệ. Dùng JPG, PNG hoặc WebP.');
  }
}

async function storageDelete(photo: Pick<Photo, 'demo_id' | 'id'>) {
  await supabase('/storage/v1/object/' + bucket, { method: 'DELETE', body: JSON.stringify({ prefixes: [photoPath(photo)] }) });
}

async function finalizePhoto(photo: Pick<Photo, 'demo_id' | 'id'>) {
  try {
    const state = await db<Photo['state'] | null>('rpc/finalize_wedding_memory_photo', { p_demo: photo.demo_id, p_photo: photo.id });
    if (state === 'pending' || state === 'approved') return state;
    throw new MediaError(410, 'Yêu cầu chia sẻ này đã đóng.');
  } catch (error) {
    if (!(error instanceof MediaError && error.status === 404)) throw error;
    const updated = await supabase(`/rest/v1/wedding_memory_photos?id=eq.${photo.id}&demo_id=eq.${photo.demo_id}&state=eq.uploading&select=id`, {
      method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ state: 'pending' }),
    });
    if (!(await updated.json()).length) throw new MediaError(410, 'Yêu cầu chia sẻ này đã đóng.');
    return 'pending' as const;
  }
}

export async function cleanWeddingMemoryUploads() {
  await db('rpc/purge_expired_wedding_booth', {}).catch(error => {
    if (!(error instanceof MediaError && error.status === 404)) throw error;
  });
  const stale = await db<Pick<Photo, 'demo_id' | 'id'>[]>(
    `wedding_memory_photos?or=(state.eq.deleting,and(state.eq.uploading,created_at.lt.${new Date(Date.now() - 15 * 60_000).toISOString()}))&select=demo_id,id&limit=12`,
  ).catch(error => {
    if (error instanceof MediaError && error.status === 404) return [];
    throw error;
  });
  for (const photo of stale) {
    await storageDelete(photo);
    await supabase(`/rest/v1/wedding_memory_photos?id=eq.${photo.id}&state=in.(uploading,deleting)`, { method: 'DELETE' });
  }
  const queued = await db<Pick<Photo, 'demo_id' | 'id'>[]>(
    `wedding_memory_storage_cleanup?queued_at=lt.${new Date(Date.now() - 15 * 60_000).toISOString()}&select=id,demo_id&order=queued_at&limit=30`,
  ).catch(error => {
    if (error instanceof MediaError && error.status === 404) return [];
    throw error;
  });
  if (queued.length) {
    await supabase('/storage/v1/object/' + bucket, {
      method: 'DELETE', body: JSON.stringify({ prefixes: queued.map(photoPath) }),
    });
    await supabase(`/rest/v1/wedding_memory_storage_cleanup?id=in.(${queued.map(photo => photo.id).join(',')})`, { method: 'DELETE' });
  }
}

async function upload(action: string, request: Request, access: Access) {
  const stated = Number(request.headers.get('content-length'));
  if (stated > maxImage + 16_384) throw new MediaError(413, 'Ảnh tải lên tối đa 1,5 MiB.');
  const form = await request.formData().catch(() => { throw new MediaError(400, 'Không đọc được ảnh tải lên.'); });
  const scope = await guestScope(form.get('slug'), access);
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim().slice(0, 64) || 'unknown';
  const visitor = access.digest('wedding-memories-v1', ip);
  const taking = action === 'memories-take';
  if (!(taking ? scope.photoBooth : scope.memoryWall)) throw new MediaError(410, 'Tính năng này đang tắt.');
  const name = String(form.get('name') ?? '').trim();
  const caption = String(form.get('caption') ?? '').trim();
  if (!taking && (form.get('consent') !== 'true' || name.length > 60 || caption.length > 140)) {
    throw new MediaError(400, 'Cần đồng ý chia sẻ ảnh. Tên tối đa 60 ký tự và ghi chú tối đa 140 ký tự.');
  }
  const asset = await normalizePhoto(form.get('photo'));
  if (asset.length > maxImage) throw new MediaError(413, 'Ảnh vượt dung lượng sau khi xử lý.');
  if (taking) {
    const download = randomBytes(32).toString('hex');
    const expiresAt = await db<string>('rpc/save_wedding_booth_take', {
      p_demo: scope.row.demo_id, p_device: hash(token(form.get('device'))), p_download: hash(download),
      p_image: '\\x' + asset.toString('hex'), p_visitor: visitor,
    });
    return reply({ download: `/api/wedding-gifts?action=memories-download&token=${download}`, expiresAt });
  }

  const photo = { id: randomUUID(), demo_id: scope.row.demo_id };
  await db('rpc/reserve_wedding_memory_photo', {
    p_demo: photo.demo_id, p_id: photo.id, p_size: asset.length,
    p_name: name || 'Khách mời', p_caption: caption, p_visitor: visitor,
  });
  try {
    await supabase(`/storage/v1/object/${bucket}/${photoPath(photo)}`, {
      method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: new Uint8Array(asset),
    });
    const state = await finalizePhoto(photo);
    return reply({ ok: true, state });
  } catch (error) {
    // Leave completed photos intact even when the finalization response was lost.
    await supabase(`/rest/v1/wedding_memory_photos?id=eq.${photo.id}&demo_id=eq.${photo.demo_id}&state=eq.uploading`,
      { method: 'DELETE' }).catch(() => undefined);
    throw error;
  }
}

async function listPhotos(row: Publication, offset: unknown, owner: boolean, limit = offsetLimit) {
  const page = typeof offset === 'number' && Number.isInteger(offset) && offset >= 0 && offset < 200 ? offset : 0;
  const state = owner ? 'state=in.(pending,approved,hidden)' : 'state=eq.approved';
  const photos = await db<Photo[]>(
    `wedding_memory_photos?demo_id=eq.${row.demo_id}&${state}&select=id,demo_id,guest_name,caption,state,created_at&order=created_at.desc,id.desc&offset=${page}&limit=${limit + 1}`,
  );
  const items = await Promise.all(photos.slice(0, limit).map(async photo => ({
    id: photo.id, name: photo.guest_name, caption: photo.caption, createdAt: photo.created_at, state: photo.state,
    url: owner
      ? await signAsset(bucket, photoPath(photo), 300).catch(() => '')
      : `/api/wedding-gifts?action=memories-photo&slug=${encodeURIComponent(row.slug)}&id=${photo.id}`,
  })));
  return reply({ photos: items, next: photos.length > limit ? page + limit : null });
}

const approvedOrder = (demoId: string) => `wedding_memory_photos?demo_id=eq.${demoId}&state=eq.approved&order=created_at.desc,id.desc`;
const wallRevision = (photos: Pick<Photo, 'id'>[]) => hash(photos.map(photo => photo.id).join(','));

async function boardPhotos(row: Publication, revision: unknown) {
  const path = approvedOrder(row.demo_id);
  if (typeof revision === 'string' && tokenPattern.test(revision)) {
    const ids = await db<Pick<Photo, 'id'>[]>(path + '&select=id&limit=200');
    if (wallRevision(ids) === revision) return reply({ unchanged: true, revision });
  }
  const photos = await db<Photo[]>(path + '&select=id,guest_name,caption,state,created_at&limit=200');
  const slug = encodeURIComponent(row.slug);
  return reply({
    revision: wallRevision(photos),
    photos: photos.map(photo => ({
      id: photo.id, name: photo.guest_name, caption: photo.caption, createdAt: photo.created_at, state: photo.state,
      url: `/api/wedding-gifts?action=memories-photo&slug=${slug}&id=${photo.id}`,
    })),
  });
}

async function download(request: Request, action: string, access: Access) {
  const url = new URL(request.url);
  if (action === 'memories-download') {
    const [take] = await db<Array<{ demo_id: string; image: string }>>(
      `wedding_booth_takes?download_hash=eq.${hash(token(url.searchParams.get('token')))}&expires_at=gt.${new Date().toISOString()}&select=demo_id,image&limit=1`,
    );
    if (!take) throw new MediaError(404, 'QR đã hết hạn hoặc đã có ảnh chụp mới.');
    const row = await access.activePublication(await access.publication('demo_id=eq.' + take.demo_id));
    if (!(await features(row.demo_id)).photoBooth) throw new MediaError(410, 'Photo Booth đã đóng.');
    if (!/^\\x[a-f0-9]+$/i.test(take.image)) throw new MediaError(502, 'Ảnh chưa sẵn sàng.');
    return new Response(new Uint8Array(Buffer.from(take.image.slice(2), 'hex')), {
      headers: { ...headers, 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="wedding-photobooth.jpg"' },
    });
  }
  await requireAdminForCleanup(request, action);
  if (action === 'memories-cleanup') {
    await cleanWeddingMemoryUploads();
    return reply({ ok: true });
  }
  const scope = await guestScope(url.searchParams.get('slug'), access);
  if (!scope.memoryWall) throw new MediaError(410, 'Memory Wall đã đóng.');
  const [photo] = await db<Photo[]>(
    `wedding_memory_photos?id=eq.${access.id(url.searchParams.get('id'))}&demo_id=eq.${scope.row.demo_id}&state=eq.approved&select=id,demo_id&limit=1`,
  );
  if (!photo) throw new MediaError(404, 'Ảnh không còn hiển thị.');
  const response = await supabase(`/storage/v1/object/authenticated/${bucket}/${photoPath(photo)}`);
  return new Response(response.body, { headers: { ...headers, 'Content-Type': 'image/jpeg' } });
}

async function requireAdminForCleanup(request: Request, action: string) {
  if (action !== 'memories-cleanup') return;
  const secret = process.env.CRON_SECRET;
  const expected = Buffer.from('Bearer ' + secret);
  const supplied = Buffer.from(request.headers.get('authorization') ?? '');
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) throw new MediaError(401, 'Yêu cầu không hợp lệ.');
}

export async function weddingMemoriesAction(request: Request, action: string, access: Access) {
  if (request.method === 'GET' && ['memories-photo', 'memories-download', 'memories-cleanup'].includes(action)) {
    return download(request, action, access);
  }
  if (request.method !== 'POST') throw new MediaError(405, 'Phương thức không hợp lệ.');
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) throw new MediaError(403, 'Yêu cầu không hợp lệ.');
  if (['memories-share', 'memories-take'].includes(action)) return upload(action, request, access);

  const raw = await request.text();
  if (raw.length > 6000) throw new MediaError(413, 'Yêu cầu quá lớn.');
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { throw new MediaError(400, 'Yêu cầu không hợp lệ.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new MediaError(400, 'Yêu cầu không hợp lệ.');

  if (action === 'memories-admin-save') {
    await requireAdmin(request);
    const row = await access.publication('demo_id=eq.' + access.id(body.demoId));
    await access.activePublication(row);
    if (typeof body.photoBooth !== 'boolean' || typeof body.memoryWall !== 'boolean')
      throw new MediaError(400, 'Cấu hình Wedding Memories không hợp lệ.');
    const copy = body.boothCopy === undefined ? undefined : normalizeBoothCopy(body.boothCopy);
    if (copy === null) throw new MediaError(400, 'Chữ trên khung Photo Booth vượt giới hạn hoặc không hợp lệ.');
    await db('wedding_memory_photos?select=id&limit=1').catch(error => {
      if (error instanceof MediaError && error.status === 404) throw new MediaError(503, 'Cần chạy migration Wedding Memories trên Supabase.');
      throw error;
    });
    const wallCopy = copy && (await memoryGrants(row.demo_id)).find(grant => grant.feature === 'memory_wall')?.team_letter;
    await supabase('/rest/v1/invitation_gift_grants?on_conflict=demo_id,feature', {
      method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,missing=default,return=minimal' },
      body: JSON.stringify([
        { demo_id: row.demo_id, feature: 'photo_booth', enabled: body.photoBooth, source: 'manual',
          ...(copy ? { team_letter: copy.headline || copy.subtitle ? JSON.stringify(copy) : '' } : {}) },
        { demo_id: row.demo_id, feature: 'memory_wall', enabled: body.memoryWall, source: 'manual',
          ...(copy ? { team_letter: wallCopy ?? '' } : {}) },
      ]),
    });
    return reply(await features(row.demo_id));
  }

  if (['memories-owner-list', 'memories-owner-moderate', 'memories-owner-settings', 'memories-owner-auto-approve'].includes(action)) {
    const demoId = await access.ownerDemo(body);
    const row = await access.activePublication(await access.publication('demo_id=eq.' + demoId));
    if (!(await features(demoId)).memoryWall) throw new MediaError(410, 'Memory Wall đã đóng.');
    if (action === 'memories-owner-settings') return reply(await photoApprovalSettings(demoId));
    if (action === 'memories-owner-auto-approve') {
      if (typeof body.enabled !== 'boolean') throw new MediaError(400, 'Cấu hình tự động duyệt ảnh không hợp lệ.');
      if (!(await photoApprovalSettings(demoId)).autoApproveAvailable) throw new MediaError(409, 'Cần cập nhật cơ sở dữ liệu để bật tự động duyệt ảnh.');
      const response = await supabase('/rest/v1/' + wallGrantPath(demoId)
        + `&enabled=eq.true&or=(expires_at.is.null,expires_at.gt.${new Date().toISOString()})&select=auto_approve_photos`, {
        method: 'PATCH', headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ auto_approve_photos: body.enabled }),
      });
      const [updated] = await response.json() as MemoryGrant[];
      if (!updated) throw new MediaError(410, 'Tường ảnh đã đóng.');
      return reply({ autoApprove: updated.auto_approve_photos === true, autoApproveAvailable: true });
    }
    if (action === 'memories-owner-list') return listPhotos(row, body.offset, true);
    const id = access.id(body.id);
    if (body.state !== 'approved' && body.state !== 'hidden' && body.state !== 'deleting') throw new MediaError(400, 'Trạng thái ảnh không hợp lệ.');
    const states = body.state === 'deleting' ? 'pending,approved,hidden,deleting' : 'pending,approved,hidden';
    const filter = `wedding_memory_photos?id=eq.${id}&demo_id=eq.${demoId}&state=in.(${states})&select=id,demo_id`;
    const result = await supabase('/rest/v1/' + filter, {
      method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ state: body.state }),
    });
    const [photo] = await result.json() as Photo[];
    if (!photo) throw new MediaError(404, 'Không tìm thấy ảnh.');
    if (body.state === 'deleting') {
      await storageDelete(photo);
      await supabase(`/rest/v1/wedding_memory_photos?id=eq.${id}&demo_id=eq.${demoId}&state=eq.deleting`, { method: 'DELETE' });
    }
    return reply({ ok: true });
  }

  const scope = await guestScope(body.slug, access);
  if (action === 'memories-clear') {
    await supabase(`/rest/v1/wedding_booth_takes?demo_id=eq.${scope.row.demo_id}&device_hash=eq.${hash(token(body.device))}`, { method: 'DELETE' });
    return reply({ ok: true });
  }
  if (action === 'memories-list' && scope.memoryWall) return listPhotos(scope.row, body.offset, false);
  if (action === 'memories-board' && scope.memoryWall) return boardPhotos(scope.row, body.revision);
  if (action === 'memories-info' && (scope.photoBooth || scope.memoryWall)) {
    return reply({
      photoBooth: scope.photoBooth, memoryWall: scope.memoryWall,
      ...(await weddingBoothInvitation(scope.row)),
      boothCopy: scope.photoBooth ? scope.boothCopy : undefined,
    });
  }
  throw new MediaError(410, 'Wedding Memories chưa mở cho thiệp này.');
}
