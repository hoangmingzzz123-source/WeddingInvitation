import { createHash, randomUUID } from 'node:crypto';

const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export interface PrivateInvitationGuest {
  id: string;
  name: string;
  greeting: 'formal' | 'friendly';
  side?: 'bride' | 'groom';
  group?: string;
  revoked?: boolean;
}

// The guest list remains in the private studio payload. Only the guest selected
// by an opaque UUID is returned to the corresponding published invitation.
export function findInvitationGuest(studio: unknown, guestId: unknown): PrivateInvitationGuest | undefined {
  if (typeof guestId !== 'string' || !uuidPattern.test(guestId) || !studio || typeof studio !== 'object') return;
  const config = studio as Record<string, unknown>;
  if (!['159k', '199k'].includes(String(config.packageTier)) || !Array.isArray(config.guests)) return;
  const guest = config.guests.find(item => item && typeof item.id === 'string' && item.id.toLowerCase() === guestId.toLowerCase());
  const name = typeof guest?.name === 'string' ? guest.name.trim().slice(0, 80) : '';
  if (!name || guest.revoked === true) return;
  return { id: guest.id.toLowerCase(), name, greeting: guest.greeting === 'formal' ? 'formal' : 'friendly',
    ...(guest.side === 'bride' || guest.side === 'groom' ? { side: guest.side } : {}) };
}

// A stable, namespaced UUID lets PostgreSQL atomically merge an invited
// guest's response using the existing primary key. No schema change is needed.
export function guestRsvpId(demoId: string, guestId: string): string {
  const bytes = createHash('sha256').update('wedding-mp:rsvp:v1\0' + demoId.toLowerCase() + '\0' + guestId.toLowerCase()).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
}

// Preserve identities and historical RSVPs. Revoking is deliberately reversible.
export function readGuestRoster(raw: unknown): { guests: PrivateInvitationGuest[]; invalidCount: number } {
  if (!Array.isArray(raw)) return { guests: [], invalidCount: raw == null ? 0 : 1 };
  const guests: PrivateInvitationGuest[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item.id !== 'string' || !uuidPattern.test(item.id) ||
        typeof item.name !== 'string' || !item.name.trim() || seen.has(item.id.toLowerCase())) continue;
    const id = item.id.toLowerCase();
    seen.add(id);
    guests.push({ id, name: item.name.trim().slice(0,80), greeting: item.greeting === 'formal' ? 'formal' : 'friendly',
      ...(item.side === 'bride' || item.side === 'groom' ? { side: item.side } : {}),
      ...(typeof item.group === 'string' && item.group.trim() ? { group: item.group.trim().slice(0,60) } : {}),
      ...(item.revoked === true ? { revoked: true } : {}) });
  }
  return { guests, invalidCount: raw.length - guests.length };
}

export function reviseGuestRoster(existing: unknown, next: unknown): PrivateInvitationGuest[] {
  const previous = readGuestRoster(existing);
  if (previous.invalidCount) throw new Error('Danh sách cũ có mã khách không hợp lệ. Cần kiểm tra dữ liệu trước khi chỉnh sửa.');
  if (!Array.isArray(next) || next.length > 250) throw new Error('Danh sách tối đa 250 khách (bao gồm khách đã thu hồi).');
  const old = new Set(previous.guests.map(guest => guest.id));
  const seen = new Set<string>();
  const result = next.map((item): PrivateInvitationGuest => {
    if (!item || typeof item !== 'object' || typeof item.name !== 'string' ||
        !item.name.trim() || item.name.trim().length > 80 ||
        (item.group != null && (typeof item.group !== 'string' || item.group.trim().length > 60)) ||
        !['formal','friendly'].includes(item.greeting) ||
        (item.side != null && !['bride','groom'].includes(item.side)) ||
        (item.revoked != null && typeof item.revoked !== 'boolean')) throw new Error('Thông tin khách mời không hợp lệ.');
    const id = item.id == null ? randomUUID() : typeof item.id === 'string' ? item.id.toLowerCase() : '';
    if ((item.id != null && !old.has(id)) || seen.has(id)) throw new Error('Mã khách không thuộc thiệp này hoặc bị trùng.');
    seen.add(id);
    return { id, name: item.name.trim(), greeting: item.greeting,
      ...(item.side ? {side:item.side} : {}), ...(item.group?.trim() ? {group:item.group.trim()} : {}),
      ...(item.revoked === true ? {revoked:true} : {}) };
  });
  if (previous.guests.some(guest => !seen.has(guest.id))) throw new Error('Không xóa khách đã có link. Hãy thu hồi link để giữ lịch sử RSVP.');
  return result;
}
