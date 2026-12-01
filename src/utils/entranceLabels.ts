import type {WeddingTemplate} from '../data/templates';
import {getTemplateDesign} from '../data/templateDesigns';
import {getSignatureEntrance,entranceModeLabels} from '../data/signatureEntrance';
// Only change the public catalogue label for built-in V9 previews.
// Real/external templates keep their existing metadata.
export function latestEntranceLabel(template:WeddingTemplate):string|undefined{
  if(!template.route||template.externalUrl)return template.motionEffect;
  return entranceModeLabels[getSignatureEntrance(getTemplateDesign(template.id).layout).mode];
}
