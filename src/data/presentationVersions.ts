import manifest from './releases/signature-v1.json';
import type { TemplateDesign } from './templateDesigns';
import type { TemplateTier } from './templates';

export const LEGACY_PRESENTATION = 'signature-v1' as const;
export const LATEST_PRESENTATION = 'signature-v2' as const;
export type PresentationVersion = typeof LEGACY_PRESENTATION | typeof LATEST_PRESENTATION;

interface ReleasedProfile { tier: TemplateTier; label: string; design: TemplateDesign; legacyRenderSha256: string }
const profiles = manifest.profiles as unknown as Record<string, ReleasedProfile>;

/** Missing metadata (previous DB schema) must never silently opt into a redesign. */
export function publishedPresentation(value: unknown): PresentationVersion {
  return value === LATEST_PRESENTATION ? LATEST_PRESENTATION : LEGACY_PRESENTATION;
}

/** v2 changes illustration/choreography only; it intentionally keeps the same
 * immutable 48 profile definitions. Add a separate manifest for new profiles. */
export function releasedTemplateProfile(id: string): ReleasedProfile | undefined {
  return Object.prototype.hasOwnProperty.call(profiles, id) ? profiles[id] : undefined;
}
