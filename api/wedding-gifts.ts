import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { weddingMemoriesAction, weddingMemoryAccess } from '../server/weddingMemories.js';
import { MediaError, db, requireAdmin, supabase } from '../server/customerMedia.js';
import { defaultGiftLetter, type GiftInvitation, type GiftWish, type LiveGiftSettings, type ReviewableGiftWish } from '../src/data/weddingGifts.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hexToken = /^[0-9a-f]{64}$/;
const feature = 'live_board';
const boardPage = 100;
const reviewPage = 25;

interface Publication {
  demo_id: string;
  customer_id: string;
  slug: string;
  expires_at: string | null;
}

interface Grant {
  demo_id: string;
  enabled: boolean;
  expires_at: string | null;
  max_visible: number;
  interval_seconds: number;
  team_letter: string;
  display_token_hash: string | null;
  feed_revision: number;
  auto_approve_wishes?: boolean;
}

interface BoardGrant extends Pick<Grant, 'enabled' | 'expires_at' | 'max_visible' | 'interval_seconds' | 'feed_revision'> {
  published_invitations: Publication & { customers: { status: string } };
}

interface WishRow {
  id: string;
  guest_name: string;
  message: string;
  created_at: string;
  live_consent: boolean | null;
  live_state: ReviewableGiftWish['state'];
}

const headers = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
};
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });

function id(value: unknown) {
  if (typeof value !== 'string' || !uuidPattern.test(value)) throw new MediaError(400, 'Mã thiệp hoặc lời chúc không hợp lệ.');
  return value.toLowerCase();
}
function slug(value: unknown) {
  if (typeof value !== 'string' || value.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))
    throw new MediaError(400, 'Đường dẫn thiệp không hợp lệ.');
  return value;
}
function digest(purpose: string, value: string) {
  const key = process.env.UPLOAD_ABUSE_SECRET || process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new MediaError(503, 'Wedding Gifts chưa được cấu hình.');
  return createHmac('sha256', key).update(purpose + ':' + value).digest('hex');
}
const hashLink = (token: string) => createHash('sha256').update(token).digest('hex');
const notExpired = (value: string | null) => value === null || Date.parse(value) > Date.now();
const grantPath = (demoId: string) => `invitation_gift_grants?demo_id=eq.${demoId}&feature=eq.${feature}`;

async function ownerDemo(body: Record<string, unknown>) {
  const token = typeof body.token === 'string' && uuidPattern.test(body.token) ? body.token.toLowerCase() : '';
  const proof = typeof body.ownerProof === 'string' ? body.ownerProof : '';
  if (!token || !hexToken.test(proof) || !timingSafeEqual(Buffer.from(proof), Buffer.from(digest('tracking-owner-v1', token))))
    throw new MediaError(403, 'Link quản lý không hợp lệ.');
  const [share] = await db<Array<{ demo_id: string }>>(`invitation_rsvp_shares?token=eq.${token}&select=demo_id&limit=1`);
  if (!share) throw new MediaError(404, 'Link quản lý đã được thay mới.');
  return id(share.demo_id);
}
async function publication(filter: string) {
  const [row] = await db<Publication[]>(`published_invitations?${filter}&select=demo_id,customer_id,slug,expires_at&limit=1`);
  if (!row) throw new MediaError(404, 'Thiệp chưa được xuất bản.');
  return row;
}
async function readGrant(demoId: string) {
  const [grant] = await db<Grant[]>(grantPath(demoId) + '&select=*&limit=1');
  return grant;
}
async function activePublication(row: Publication) {
  if (!notExpired(row.expires_at)) throw new MediaError(410, 'Link thiệp đã hết hạn.');
  const [customer] = await db<Array<{ status: string }>>(`customers?id=eq.${row.customer_id}&select=status&limit=1`);
  if (!customer || !['confirmed', 'completed'].includes(customer.status)) throw new MediaError(404, 'Thiệp không còn được xuất bản.');
  return row;
}
async function activeGift(row: Publication, grant?: Grant) {
  if (!grant?.enabled || !notExpired(grant.expires_at))
    throw new MediaError(410, 'Live Board chưa được mở hoặc đã hết hạn.');
  return activePublication(row);
}
async function invitationInfo(row: Publication): Promise<GiftInvitation> {
  const [demo] = await db<Array<{ payload: Record<string, unknown> }>>(`invitation_demos?id=eq.${row.demo_id}&select=payload&limit=1`);
  if (!demo) throw new MediaError(404, 'Thiệp không tồn tại.');
  const payload = demo.payload ?? {};
  const refs = Array.isArray(payload.photos) ? payload.photos : [];
  const cover = refs.find(ref => ref?.role === 'cover' && typeof ref.photoId === 'string' && uuidPattern.test(ref.photoId));
  return {
    slug: row.slug,
    couple: [payload.brideName, payload.groomName].map((name, index) =>
      typeof name === 'string' && name.trim() ? name.trim().slice(0, 100) : (index ? 'Chú rể' : 'Cô dâu'),
    ).join(' & '),
    date: typeof payload.weddingDate === 'string' ? payload.weddingDate.slice(0, 45) : '',
    cover: cover ? `/api/customer-media?action=invitation-photo&slug=${encodeURIComponent(row.slug)}&photoId=${cover.photoId}` : null,
  };
}
function settings(row: Publication | undefined, grant: Grant | undefined): LiveGiftSettings {
  const enabled = Boolean(row && grant?.enabled && notExpired(row.expires_at) && notExpired(grant.expires_at));
  return {
    enabled,
    expiresAt: grant?.expires_at ?? null,
    maxVisible: grant?.max_visible ?? 8,
    intervalSeconds: grant?.interval_seconds ?? 10,
    letter: grant?.team_letter || defaultGiftLetter,
    linkActive: enabled && Boolean(grant?.display_token_hash),
    autoApprove: grant?.auto_approve_wishes === true,
    autoApproveAvailable: typeof grant?.auto_approve_wishes === 'boolean',
  };
}
const publicWish = (row: WishRow): GiftWish => ({ id: row.id, name: row.guest_name, message: row.message, submittedAt: row.created_at });
const integer = (value: unknown, minimum: number, maximum: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= minimum && value <= maximum;

async function adminAction(request: Request, action: string, body: Record<string, unknown>) {
  await requireAdmin(request);
  if (action === 'admin-list') {
    const offset = integer(body.offset, 0, 1_000_000) ? Number(body.offset) : 0;
    const filter = body.slug ? 'slug=eq.' + slug(body.slug) + '&' : '';
    const rows = await db<Array<Publication & { created_at: string }>>(
      `published_invitations?${filter}select=demo_id,slug,expires_at,created_at&order=created_at.desc,demo_id.desc&offset=${offset}&limit=31`,
    );
    return reply({ invitations: rows.slice(0, 30).map(row => ({ demoId: row.demo_id, slug: row.slug, expiresAt: row.expires_at })), hasMore: rows.length > 30 });
  }
  const demoId = id(body.demoId);
  const row = await publication('demo_id=eq.' + demoId);
  const grant = await readGrant(demoId);
  if (action === 'admin-config') return reply({
    invitation: await invitationInfo(row),
    ...settings(row, grant),
    configured: Boolean(grant?.enabled),
    memories: await weddingMemoryAccess(demoId),
    letterOverride: grant?.team_letter ?? '',
  });

  if (typeof body.enabled !== 'boolean' || !integer(body.maxVisible, 2, 20) || !integer(body.intervalSeconds, 6, 24)
    || typeof body.letter !== 'string' || body.letter.length > 1200)
    throw new MediaError(400, 'Cấu hình Live Board không hợp lệ.');
  const expiresAt = body.expiresAt;
  if (expiresAt !== null && (typeof expiresAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(expiresAt)
    || !Number.isFinite(Date.parse(expiresAt)) || new Date(expiresAt).toISOString() !== expiresAt)) throw new MediaError(400, 'Hạn sử dụng không hợp lệ.');
  if (body.enabled) {
    await activePublication(row);
    if (!notExpired(expiresAt as string | null)) throw new MediaError(400, 'Hạn sử dụng phải ở tương lai.');
  }
  await supabase('/rest/v1/invitation_gift_grants?on_conflict=demo_id,feature', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      demo_id: demoId, feature, enabled: body.enabled, source: 'manual', expires_at: expiresAt,
      max_visible: body.maxVisible, interval_seconds: body.intervalSeconds, team_letter: body.letter.trim(),
      ...(!body.enabled || (grant && !notExpired(grant.expires_at)) ? { display_token_hash: null } : {}),
    }),
  });
  return reply({ ok: true });
}

async function ownerAction(action: string, body: Record<string, unknown>) {
  const demoId = await ownerDemo(body);
  const [row, grant] = await Promise.all([publication('demo_id=eq.' + demoId), readGrant(demoId)]);
  if (action === 'owner-state') {
    const view = settings(row, grant);
    const memories = await weddingMemoryAccess(demoId);
    if (view.enabled || memories.memoryWall || memories.photoBooth) await activePublication(row);
    return reply({
      memories,
      memoriesSlug: memories.memoryWall || memories.photoBooth ? row.slug : undefined,
      ...view,
      guestSlug: view.enabled ? row.slug : undefined,
      linkKey: view.linkActive ? grant?.display_token_hash?.slice(0, 16) : undefined,
    });
  }

  await activeGift(row, grant);
  if (action === 'owner-auto-approve') {
    if (typeof body.enabled !== 'boolean') throw new MediaError(400, 'Cấu hình tự động duyệt không hợp lệ.');
    if (typeof grant?.auto_approve_wishes !== 'boolean')
      throw new MediaError(409, 'Cần cập nhật cơ sở dữ liệu để bật tự động duyệt.');
    const response = await supabase('/rest/v1/' + grantPath(demoId) + '&enabled=eq.true&select=auto_approve_wishes', {
      method: 'PATCH', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ auto_approve_wishes: body.enabled }),
    });
    const [updated] = await response.json();
    if (!updated) throw new MediaError(410, 'Live Board đã được đóng.');
    return reply({ autoApprove: updated.auto_approve_wishes === true });
  }
  if (action === 'owner-link' || action === 'owner-revoke') {
    const token = action === 'owner-link' ? randomBytes(32).toString('hex') : null;
    const response = await supabase('/rest/v1/' + grantPath(demoId) + '&enabled=eq.true', {
      method: 'PATCH', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ display_token_hash: token ? hashLink(token) : null }),
    });
    if (!(await response.json()).length) throw new MediaError(410, 'Live Board đã được đóng.');
    return reply(token ? { path: '/gifts/live/' + token, linkKey: hashLink(token).slice(0, 16) } : { ok: true });
  }
  if (action === 'owner-wishes') {
    const offset = integer(body.offset, 0, 1_000_000) ? Number(body.offset) : 0;
    const filter = body.filter;
    const scope = filter === 'approved' || filter === 'pending' || filter === 'hidden' ? `&live_state=eq.${filter}` : '';
    const rows = await db<WishRow[]>(
      `invitation_wishes?demo_id=eq.${demoId}&select=id,guest_name,message,created_at,live_consent,live_state&order=created_at.desc,id.desc&offset=${offset}&limit=${reviewPage + 1}${scope}`,
    );
    return reply({ wishes: rows.slice(0, reviewPage).map(row => ({ ...publicWish(row), consent: row.live_consent, state: row.live_state })), hasMore: rows.length > reviewPage });
  }
  const input = body.wishIds ?? [body.wishId];
  if (!Array.isArray(input) || input.length === 0 || input.length > reviewPage)
    throw new MediaError(400, 'Chọn từ 1 đến 25 lời chúc.');
  const ids = [...new Set(input.map(id))];
  const approve = body.state === 'approved';
  if (!approve && body.state !== 'hidden') throw new MediaError(400, 'Trạng thái kiểm duyệt không hợp lệ.');
  const consentFilter = !approve ? '' : body.confirmedConsent === true
    ? '&or=(live_consent.eq.true,live_consent.is.null)' : '&live_consent=eq.true';
  const response = await supabase(`/rest/v1/invitation_wishes?demo_id=eq.${demoId}&id=in.(${ids.join(',')})&select=id&live_state=neq.${body.state}${consentFilter}`, {
    method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ live_state: body.state }),
  });
  const changed = await response.json() as Array<{ id: string }>;
  if (!changed.length) throw new MediaError(409, 'Không thể cập nhật lời chúc đã chọn. Hãy làm mới danh sách và kiểm tra quyền trình chiếu.');
  return reply({ ok: true, updated: changed.length, skipped: ids.length - changed.length });
}

async function board(body: Record<string, unknown>) {
  if (typeof body.token !== 'string' || !hexToken.test(body.token)) throw new MediaError(404, 'Link trình chiếu không hợp lệ.');
  const fields = 'enabled,expires_at,max_visible,interval_seconds,feed_revision,published_invitations!inner(demo_id,customer_id,slug,expires_at,customers!inner(status))';
  const [grant] = await db<BoardGrant[]>(
    `invitation_gift_grants?display_token_hash=eq.${hashLink(body.token)}&feature=eq.${feature}&select=${fields}&limit=1`,
  );
  if (!grant) throw new MediaError(404, 'Link trình chiếu đã được thay mới hoặc thu hồi.');
  if (!grant.enabled || !notExpired(grant.expires_at)) throw new MediaError(410, 'Live Board chưa được mở hoặc đã hết hạn.');
  const row = grant.published_invitations;
  if (!notExpired(row.expires_at)) throw new MediaError(410, 'Link thiệp đã hết hạn.');
  if (!['confirmed', 'completed'].includes(row.customers.status))
    throw new MediaError(404, 'Thiệp không còn được xuất bản.');
  const revision = [grant.feed_revision, grant.max_visible, grant.interval_seconds].join(':');
  const after = body.after ? id(body.after) : null;
  if (after && body.revision !== revision) return reply({ revision, reset: true });
  if (!after && body.revision === revision) return reply({ revision, unchanged: true });

  const rows = await db<WishRow[]>(
    `invitation_wishes?demo_id=eq.${row.demo_id}&live_state=eq.approved&select=id,guest_name,message,created_at&order=id.asc&limit=${boardPage + 1}${after ? '&id=gt.' + after : ''}`,
  );
  return reply({
    revision, next: rows.length > boardPage ? rows[boardPage - 1].id : null,
    wishes: rows.slice(0, boardPage).map(publicWish),
    ...(!after ? { invitation: await invitationInfo(row), maxVisible: grant.max_visible, intervalSeconds: grant.interval_seconds } : {}),
  });
}

async function guest(action: string, body: Record<string, unknown>, request: Request) {
  const row = await publication('slug=eq.' + slug(body.slug));
  if (action === 'guest-info') {
    await activeGift(row, await readGrant(row.demo_id));
    const [invitation, memories] = await Promise.all([invitationInfo(row), weddingMemoryAccess(row.demo_id)]);
    return reply({ ...invitation, memories });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || name.length > 80 || !message || message.length > 500 || typeof body.consent !== 'boolean')
    throw new MediaError(400, 'Vui lòng nhập tên và lời chúc hợp lệ.');
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim().slice(0, 64) || 'unknown';
  const status = await db<number>('rpc/submit_gift_guest_wish', {
    p_demo: row.demo_id, p_id: id(body.requestId), p_name: name, p_message: message,
    p_consent: body.consent, p_visitor: digest('gift-wish-limiter-v1', ip),
  });
  if (status === 429) throw new MediaError(429, 'Có nhiều lời chúc được gửi cùng lúc. Vui lòng thử lại sau ít phút.');
  if (status !== 200) throw new MediaError(410, 'Trang gửi lời chúc đã đóng.');
  return reply({ ok: true });
}

export default {
  async fetch(request: Request) {
    try {
      const action = new URL(request.url).searchParams.get('action') ?? '';
      if (action.startsWith('memories-')) {
        return await weddingMemoriesAction(request, action, { publication, activePublication, ownerDemo, id, slug, digest });
      }
      if (request.method !== 'POST') throw new MediaError(405, 'Phương thức không hợp lệ.');
      if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
        throw new MediaError(415, 'Yêu cầu phải dùng JSON.');
      const text = await request.text();
      if (text.length > 6000) throw new MediaError(413, 'Yêu cầu quá lớn.');
      let body: Record<string, unknown>;
      try { body = JSON.parse(text); } catch { throw new MediaError(400, 'Yêu cầu không hợp lệ.'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new MediaError(400, 'Yêu cầu không hợp lệ.');

      if (['admin-list', 'admin-config', 'admin-save'].includes(action)) return await adminAction(request, action, body);
      if (['owner-state', 'owner-link', 'owner-revoke', 'owner-wishes', 'owner-moderate', 'owner-auto-approve'].includes(action)) return await ownerAction(action, body);
      if (action === 'board') return await board(body);
      if (action === 'guest-info' || action === 'guest-submit') return await guest(action, body, request);
      throw new MediaError(404, 'Chức năng không tồn tại.');
    } catch (error) {
      if (error instanceof MediaError) return reply({ message: error.message }, error.status);
      return reply({ message: 'Không thể kết nối Wedding Gifts. Vui lòng thử lại.' }, 502);
    }
  },
};
