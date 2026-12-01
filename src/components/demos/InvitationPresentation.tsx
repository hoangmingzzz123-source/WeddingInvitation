import { createContext, useContext } from 'react';
import { LEGACY_PRESENTATION, type PresentationVersion } from '../../data/presentationVersions';

export const InvitationPresentation = createContext<PresentationVersion>(LEGACY_PRESENTATION);
export const useInvitationPresentation = () => useContext(InvitationPresentation);
