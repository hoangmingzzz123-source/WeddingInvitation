import {getStudioEdition} from '../data/studioEditions';
import type {WeddingTemplate} from '../data/templates';
import {getTemplateDesign} from '../data/templateDesigns';
import {getSignatureEntrance,entranceModeLabels,stationeryScene} from '../data/signatureEntrance';
// Only change the public catalogue label for built-in V9 previews.
// Real/external templates keep their existing metadata.
export function latestEntranceLabel(template:WeddingTemplate):string|undefined{
  if(!template.route||template.externalUrl)return template.motionEffect;
  const edition=getStudioEdition(template.id);
  if(edition)return edition.action;
  const design=getTemplateDesign(template.id);
  const {mode}=getSignatureEntrance(design.layout);
  const scene=stationeryScene(design,mode);
  if(scene==='garden')return 'Mở thiệp hoa';
  if(scene==='orbit')return 'Xoay quỹ đạo';
  if(scene==='curtain')return 'Mở rèm sân khấu';
  return entranceModeLabels[mode];
}
