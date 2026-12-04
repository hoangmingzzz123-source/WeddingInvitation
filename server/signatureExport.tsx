import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { presentationForTemplate, type PresentationVersion } from '../src/data/presentationVersions.js';
import { SignatureDemo, type SignatureDemoCustomization, type SignatureRsvpQuestion } from '../src/components/demos/SignatureDemos.js';

export function renderSignatureInvitation(
  templateId: string,
  customization: SignatureDemoCustomization,
  rsvpQuestions: SignatureRsvpQuestion[],
  presentationVersion: PresentationVersion = presentationForTemplate(templateId),
) {
  const content = renderToStaticMarkup(createElement(SignatureDemo, {
    id: templateId,
    customization,
    rsvpQuestions,
    embedded: true,
    staticExport: true,
    presentationVersion,
    official: Boolean(customization.bride || customization.groom),
    showPhotoDisclaimer: !(customization.bride || customization.groom),
  }));
  return `<div id="root"><div class="demo-page-content demo-page-content--signature" data-template="${templateId}">${content}</div></div>`;
}
