import { LEGACY_PRESENTATION, type PresentationVersion } from './presentationVersions';

export const presentationStylesHref = (version:PresentationVersion) =>
  version===LEGACY_PRESENTATION ? undefined : `/invitation-styles/${version}.css`;
