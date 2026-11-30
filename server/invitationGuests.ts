import { createHash } from 'node:crypto';

const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export interface PrivateInvitationGuest {
  id: string;
  name: string;
  greeting: 'formal' | 'friendly';
  side?: 'bride' | 'groom';
  group?: string;
}

// The guest list remains in the private studio payload. Only the guest selected
// by an opaque UUID is returned to the corresponding published invitation.
export function findInvitationGuest(studio: unknown, guestId: unknown): PrivateInvitationGuest | undefined {
  if (typeof guestId !== 'string' || !uuidPattern.test(guestId) || !studio || typeof studio !== 'object') return;
  const config = studio as Record<string, unknown>;
  if (!['159k', '199k'].includes(String(config.packageTier)) || !Array.isArray(config.guests)) return;
  const guest = config.guests.find(item => item && typeof item.id === 'string' && item.id.toLowerCase() === guestId.toLowerCase());
  const name = typeof guest?.name === 'string' ? guest.name.trim().slice(0, 80) : '';
  if (!name) return;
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
