import { getSignatureV6Concept } from './signatureExperience.js';
import manifest from './releases/signature-v1.json' with { type: 'json' };
import { getTemplateDesign, type TemplateDesign } from './templateDesigns.js';
import { getStudioEdition } from './studioEditions.js';
import type { TemplateTier } from './templates';

export const LEGACY_PRESENTATION = 'signature-v1' as const;
export const ILLUSTRATED_PRESENTATION = 'signature-v2' as const;
export const ART_DIRECTED_PRESENTATION = 'signature-v3' as const;
export const RASTER_PRESENTATION = 'signature-v4' as const;
export const REFINED_PRESENTATION = 'signature-v5' as const;
export const EXPERIENCE_PRESENTATION = 'signature-v6' as const;
// A visual refresh is a new pin, not a modification of an existing handover.
export const PHOTO_PRESENTATION = 'signature-v7' as const;
export const TOUCH_PRESENTATION = 'signature-v8' as const;
export const ENTRANCE_PRESENTATION = 'signature-v9' as const;
// A minor visual refinement still gets a new immutable pin.
export const ENTRANCE_REFINEMENT_PRESENTATION = 'signature-v9.1' as const;
export const RECEIPT_PRINT_PRESENTATION = 'signature-v9.2' as const;
export const UNIFIED_ENTRANCE_PRESENTATION = 'signature-v9.3' as const;
export const PORTRAIT_ENTRANCE_PRESENTATION = 'signature-v9.4' as const;
export const STATIONERY_ENTRANCE_PRESENTATION = 'signature-v9.5' as const;
export const STUDIO_JOURNEY_PRESENTATION = 'signature-v9.6' as const;
export type StudioJourneyId = 'vuon-olive' | 'lua-son' | 'thu-gui-ngay-xua';
export function studioJourneyId(id: string): StudioJourneyId | undefined {
  return id === 'vuon-olive' || id === 'lua-son' || id === 'thu-gui-ngay-xua' ? id : undefined;
}
export function presentationForTemplate(id: string): PresentationVersion {
  return studioJourneyId(id) ? STUDIO_JOURNEY_PRESENTATION : LATEST_PRESENTATION;
}
export const LATEST_PRESENTATION = STATIONERY_ENTRANCE_PRESENTATION;
export const hasPortraitEntrancePresentation = (value: PresentationVersion) =>
  value === PORTRAIT_ENTRANCE_PRESENTATION || value === STATIONERY_ENTRANCE_PRESENTATION || value === STUDIO_JOURNEY_PRESENTATION;
export const hasUnifiedEntrancePresentation = (value: PresentationVersion) =>
  value === UNIFIED_ENTRANCE_PRESENTATION || hasPortraitEntrancePresentation(value);
export const hasReceiptPrintPresentation = (value: PresentationVersion) =>
  value === RECEIPT_PRINT_PRESENTATION || hasUnifiedEntrancePresentation(value);
export const hasRefinedEntrancePresentation = (value: PresentationVersion) =>
  value === ENTRANCE_REFINEMENT_PRESENTATION || hasReceiptPrintPresentation(value);
export const hasEntrancePresentation = (value: PresentationVersion) => value === ENTRANCE_PRESENTATION || hasRefinedEntrancePresentation(value);
export const hasTouchPresentation = (value: PresentationVersion) => value === TOUCH_PRESENTATION || hasEntrancePresentation(value);
export const hasPhotoPresentation = (value: PresentationVersion) => value === PHOTO_PRESENTATION || hasTouchPresentation(value);
export const hasExperiencePresentation = (value: PresentationVersion) => value === EXPERIENCE_PRESENTATION || hasPhotoPresentation(value);
export type PresentationVersion = typeof LEGACY_PRESENTATION | typeof ILLUSTRATED_PRESENTATION | typeof ART_DIRECTED_PRESENTATION | typeof RASTER_PRESENTATION | typeof REFINED_PRESENTATION | typeof EXPERIENCE_PRESENTATION | typeof PHOTO_PRESENTATION | typeof TOUCH_PRESENTATION | typeof ENTRANCE_PRESENTATION | typeof ENTRANCE_REFINEMENT_PRESENTATION | typeof RECEIPT_PRINT_PRESENTATION | typeof UNIFIED_ENTRANCE_PRESENTATION | typeof PORTRAIT_ENTRANCE_PRESENTATION | typeof STATIONERY_ENTRANCE_PRESENTATION | typeof STUDIO_JOURNEY_PRESENTATION;
export const hasIllustratedPresentation = (value: PresentationVersion) => value === ILLUSTRATED_PRESENTATION || hasArtDirection(value);
export const hasArtDirection = (value: PresentationVersion) => value === ART_DIRECTED_PRESENTATION || hasRasterPresentation(value);
export const hasRasterPresentation = (value: PresentationVersion) => value === RASTER_PRESENTATION || hasRefinedPresentation(value);
export const hasRefinedPresentation = (value: PresentationVersion) => value === REFINED_PRESENTATION || hasExperiencePresentation(value);

interface ReleasedProfile { tier: TemplateTier; label: string; design: TemplateDesign; legacyRenderSha256: string }
const profiles = manifest.profiles as unknown as Record<string, ReleasedProfile>;

/** Missing metadata (previous DB schema) must never silently opt into a redesign. */
export function publishedPresentation(value: unknown): PresentationVersion {
  return value === STUDIO_JOURNEY_PRESENTATION || value === STATIONERY_ENTRANCE_PRESENTATION || value === PORTRAIT_ENTRANCE_PRESENTATION || value === UNIFIED_ENTRANCE_PRESENTATION || value === RECEIPT_PRINT_PRESENTATION || value === ENTRANCE_REFINEMENT_PRESENTATION || value === ENTRANCE_PRESENTATION || value === TOUCH_PRESENTATION || value === PHOTO_PRESENTATION || value === EXPERIENCE_PRESENTATION || value === REFINED_PRESENTATION || value === RASTER_PRESENTATION || value === ART_DIRECTED_PRESENTATION || value === ILLUSTRATED_PRESENTATION ? value : LEGACY_PRESENTATION;
}

/** v2 changes illustration/choreography only; it intentionally keeps the same
 * immutable 48 profile definitions. Add a separate manifest for new profiles. */
export function releasedTemplateProfile(id: string): ReleasedProfile | undefined {
  if (Object.prototype.hasOwnProperty.call(profiles,id)) return profiles[id];
  const edition = getStudioEdition(id);
  if (edition) return { tier: edition.tier, label: edition.name, design: getTemplateDesign(id), legacyRenderSha256: '' };
  const concept=getSignatureV6Concept(id);
  return concept ? {tier:concept.tier,label:concept.style.toLocaleUpperCase('vi'),design:concept.design,legacyRenderSha256:''} : undefined;
}
