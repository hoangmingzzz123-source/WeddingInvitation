import type { InvitationStudioConfig } from '../types/admin';

export interface InvitationSideDetails {
  venue: string;
  ceremonyTitle: string;
  receptionTitle: string;
  heroKicker: string;
  ceremonyTime: string;
  receptionTime: string;
  weddingDate: string;
  ceremonyDate: string;
  receptionDate: string;
  ceremonyAddress: string;
  receptionAddress: string;
}

const brideSides = new Set(['bride', 'gai', 'nha-gai', 'nhà-gái', 'female']);
const groomSides = new Set(['groom', 'trai', 'nha-trai', 'nhà-trai', 'male']);

function currentSideValue() {
  return typeof window === 'undefined'
    ? ''
    : new URLSearchParams(window.location.search).get('side')?.trim().toLowerCase() ?? '';
}

export function isGroomInvitationSide(sideValue = currentSideValue()) {
  return groomSides.has(sideValue.trim().toLowerCase());
}

export function currentInvitationSide(sideValue = currentSideValue()): 'groom' | 'bride' | null {
  const normalizedSide = sideValue.trim().toLowerCase();
  if (groomSides.has(normalizedSide)) return 'groom';
  if (brideSides.has(normalizedSide)) return 'bride';
  return null;
}

export function orderedInvitationNames(bride: string, groom: string, sideValue = currentSideValue()): [string, string] {
  return currentInvitationSide(sideValue) === 'groom' ? [groom, bride] : [bride, groom];
}

export function resolveInvitationSide(
  studio?: Partial<InvitationStudioConfig>,
  sideValue = currentSideValue(),
): InvitationSideDetails | null {
  const normalizedSide = sideValue.trim().toLowerCase();

  if (brideSides.has(normalizedSide)) {
    const ceremonyAddress = studio?.brideAddress || '';
    return {
      venue: studio?.brideVenue || '',
      ceremonyTitle: studio?.brideCeremonyTitle || 'Lễ Vu Quy',
      receptionTitle: studio?.brideReceptionTitle || 'Đón khách nhà gái',
      heroKicker: studio?.brideHeroKicker || 'Lễ Vu Quy',
      ceremonyTime: studio?.brideCeremonyTime || studio?.ceremonyTime || '',
      receptionTime: studio?.brideReceptionTime || studio?.receptionTime || '',
      weddingDate: studio?.brideWeddingDate || '',
      ceremonyDate: studio?.brideCeremonyDate || studio?.brideWeddingDate || '',
      receptionDate: studio?.brideReceptionDate || studio?.brideWeddingDate || '',
      ceremonyAddress,
      receptionAddress: studio?.brideReceptionAddress || ceremonyAddress,
    };
  }

  if (groomSides.has(normalizedSide)) {
    const ceremonyAddress = studio?.groomAddress || '';
    return {
      venue: studio?.groomVenue || '',
      ceremonyTitle: studio?.groomCeremonyTitle || 'Lễ Thành Hôn',
      receptionTitle: studio?.groomReceptionTitle || 'Tiệc mừng thân mật',
      heroKicker: studio?.groomHeroKicker || 'Lễ Thành Hôn',
      ceremonyTime: studio?.groomCeremonyTime || studio?.ceremonyTime || '',
      receptionTime: studio?.groomReceptionTime || studio?.receptionTime || '',
      weddingDate: studio?.groomWeddingDate || '',
      ceremonyDate: studio?.groomCeremonyDate || studio?.groomWeddingDate || '',
      receptionDate: studio?.groomReceptionDate || studio?.groomWeddingDate || '',
      ceremonyAddress,
      receptionAddress: studio?.groomReceptionAddress || ceremonyAddress,
    };
  }

  return null;
}

export type InvitationFamilies = Partial<Record<'bride' | 'groom', InvitationSideDetails>>;

export function configuredInvitationFamilies(
  studio?: Partial<InvitationStudioConfig>,
  shared?: { address?: string; venue?: string; weddingDate?: string },
): InvitationFamilies {
  if (!studio) return {};
  const families: InvitationFamilies = {};
  for (const side of ['bride', 'groom'] as const) {
    const values = [studio[`${side}Venue`], studio[`${side}Address`], studio[`${side}ReceptionAddress`],
      studio[`${side}WeddingDate`], studio[`${side}CeremonyDate`], studio[`${side}ReceptionDate`],
      studio[`${side}CeremonyTime`], studio[`${side}ReceptionTime`]];
    if (values.some(value => typeof value === 'string' && value.trim())) {
      const details = resolveInvitationSide(studio, side);
      if (details) families[side] = {
        ...details,
        venue: details.venue || shared?.venue || '',
        ceremonyDate: details.ceremonyDate || shared?.weddingDate || '',
        receptionDate: details.receptionDate || shared?.weddingDate || '',
        ceremonyAddress: details.ceremonyAddress || shared?.address || '',
        receptionAddress: details.receptionAddress || details.ceremonyAddress || shared?.address || '',
      };
    }
  }
  return families;
}
