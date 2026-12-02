import { db, MediaError, supabase } from './customerMedia.js';

const bucket = 'studio-draft-images';
const grace = 3 * 3600_000;
const batchSize = 20;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
type DraftPhoto = { id: string; original_path: string; web_path: string; original_size: number; expires_at: string };

export async function cleanupStudioDraftImages(dryRun: boolean, now = Date.now()) {
  const cutoff = new Date(now - grace).toISOString();
  const scope = `studio_draft_images?expires_at=lte.${cutoff}`;
  const rows = await db<DraftPhoto[]>(
    `${scope}&select=id,original_path,web_path,original_size,expires_at&order=expires_at.asc,id.asc&limit=${batchSize + 1}`,
  );
  const batch = rows.slice(0, batchSize);
  const eligible = batch.filter(row => uuid.test(row.id) && Date.parse(row.expires_at) <= Date.parse(cutoff)
    && ['jpg', 'png', 'webp'].some(ext => row.original_path === `${row.id}/original.${ext}`)
    && row.web_path === `${row.id}/preview.webp`);
  let removed = 0;
  if (!dryRun && eligible.length) {
    // Remove only from the draft bucket. Keep DB rows if Storage reports a failure so a retry can finish.
    const objects = await supabase(`/storage/v1/object/${bucket}`, {
      method: 'DELETE',
      body: JSON.stringify({ prefixes: eligible.flatMap(row => [row.original_path, row.web_path]) }),
    });
    const result = await objects.json().catch(() => null);
    if (!Array.isArray(result)) throw new MediaError(502, 'Kho ảnh chưa xác nhận dọn tệp bản nháp.');
    const deleted = await supabase(`/rest/v1/${scope}&id=in.(${eligible.map(row => row.id).join(',')})&select=id`, {
      method: 'DELETE', headers: { Prefer: 'return=representation' },
    });
    removed = ((await deleted.json()) as Array<{ id: string }>).length;
  }
  return { dryRun, cutoff, eligible: eligible.length, skipped: batch.length - eligible.length,
    originalBytes: eligible.reduce((size, row) => size + row.original_size, 0), removed,
    hasMore: rows.length > batchSize,
    ...(dryRun ? { candidates: eligible.map(({ id, expires_at, original_size }) => ({ id, expiresAt: expires_at, originalBytes: original_size })) } : {}),
  };
}
