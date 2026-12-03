import { getSignatureEntrance, stationeryScene, type EntranceMode } from '../../data/signatureEntrance';
import type { TemplateDesign } from '../../data/templateDesigns';
import { doodlePaper, wavyPaperPath } from '../../data/weddingPaper';
import type { BoothFrame, BoothLayout } from './boothFrames';
import { boothStationery, type BoothLettering, type BoothSurface } from './boothStationery';
import { drawPaperSurface } from './boothPaperSurface';
import illustrations from './boothSignatureArtwork.json';

const trimByEntrance = {
  envelope: 'envelope', wax: 'envelope', fold: 'envelope', vellum: 'vellum',
  doors: 'heritage', scroll: 'scroll', ribbon: 'ribbon', locket: 'locket',
  book: 'book', newspaper: 'press', press: 'press', type: 'editorial',
  postcard: 'postmark', passport: 'postmark', trail: 'trail', sunset: 'postmark',
  ticket: 'ticket', receipt: 'receipt', curtain: 'curtain', shutter: 'curtain',
  filmstrip: 'film', projector: 'film', stack: 'scrapbook', doodle: 'doodle',
  arch: 'botanical', petals: 'botanical', leaf: 'botanical', wash: 'botanical',
  popup: 'botanical', split: 'editorial', crystal: 'orbit', orbit: 'orbit',
  stars: 'orbit', chrome: 'orbit', grid: 'modern', slide: 'modern', vinyl: 'vinyl',
} as const satisfies Record<EntranceMode, string>;

type Trim = typeof trimByEntrance[EntranceMode];

export interface BoothSignature {
  paper: string;
  support: string;
  accent: string;
  trim: Trim;
  headline: string;
  subtitle: string;
  lettering: BoothLettering;
  surface: BoothSurface;
  art:
    | { sheet: string; parts: readonly OrnamentCrop[] }
    | { stickers: readonly [string, string] };
}

// Corners run clockwise from top left. Each box is the visible artwork
// inside its atlas tile, with a small allowance for translucent edges.
type OrnamentCrop = readonly [x: number, y: number, width: number, height: number, corner: number];
const ornamentAtlas = illustrations as unknown as Record<string, readonly [number, OrnamentCrop, OrnamentCrop]>;

export function signatureDetails(templateId: string, design: TemplateDesign): BoothSignature & { ink: string } {
  const [paper, ink, accent, , support] = design.palette;
  const [sheet, ...parts] = Object.hasOwn(ornamentAtlas, templateId) ? ornamentAtlas[templateId] : ornamentAtlas['classic-minimalist'];
  const profile = getSignatureEntrance(design.layout);
  const garden = stationeryScene(design, profile.mode) === 'garden';
  const trim = garden ? 'botanical' : trimByEntrance[profile.mode];
  const art = { sheet: `/images/photo-booth/signature/illustrations-${sheet}.webp`, parts };
  if (trim === 'doodle') return {
    paper: doodlePaper.paper, ink: doodlePaper.ink, accent: doodlePaper.ink, support: doodlePaper.edge,
    art: { stickers: [doodlePaper.rings, doodlePaper.toast] }, trim, lettering: 'doodle', surface: 'scrapbook',
    headline: doodlePaper.headline, subtitle: doodlePaper.subtitle,
  };
  const stationery = boothStationery[templateId] ?? boothStationery['classic-minimalist'];
  const [background, text, shade] = stationery.colors ?? [paper, ink, support];
  return {
    paper: background, ink: text, support: shade, accent, art, trim,
    headline: stationery.headline, subtitle: stationery.subtitle,
    lettering: stationery.lettering, surface: stationery.surface,
  };
}

export function signatureSlots(layout: BoothLayout): BoothFrame['slots'] {
  if (layout === 'single') return [{ x: 92, y: 173, width: 1016, height: 1008 }];
  if (layout === 'strip') return [161, 508, 855].map(y => ({ x: 48, y, width: 474, height: 328 }));
  return [173, 688].flatMap(y => [82, 613].map(x => ({ x, y, width: 505, height: 492 })));
}

export function signatureRadius(frame: BoothFrame) {
  const trim = frame.signature?.trim;
  const radius = trim === 'doodle' ? 34 : trim === 'orbit' ? 96 : trim === 'botanical' || trim === 'ribbon' ? 28 : 8;
  return trim ? (frame.layout === 'strip' ? Math.round(radius * .66) : radius) : 0;
}

function dotMargin(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = doodlePaper.dots;
  context.globalAlpha = .45;
  for (let x = 17; x <= width - 17; x += 29) {
    for (let y = 17; y <= height - 17; y += 29) {
      if (Math.min(x, y, width - 17 - x, height - 17 - y) > 18) continue;
      context.beginPath();
      context.arc(x, y, 1.9, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.globalAlpha = 1;
}

let doodleGrain: HTMLCanvasElement | undefined;

function drawDoodleStock(context: CanvasRenderingContext2D, wave: Path2D, width: number, height: number) {
  context.save();
  context.clip(wave);
  for (const [x, y, hue] of [[.04, .14, '#e9ad9f'], [.93, .39, '#f2d095'], [.83, .92, '#e8b4ac']] as const) {
    const radius = width * .73;
    const wash = context.createRadialGradient(width * x, height * y, 0, width * x, height * y, radius);
    wash.addColorStop(0, hue);
    wash.addColorStop(1, 'transparent');
    context.globalAlpha = .43;
    context.fillStyle = wash;
    context.fillRect(0, 0, width, height);
  }
  if (!doodleGrain) {
    doodleGrain = context.canvas.ownerDocument.createElement('canvas');
    doodleGrain.width = doodleGrain.height = 173;
    const grain = doodleGrain.getContext('2d');
    if (grain) {
      const pixels = grain.createImageData(173, 173);
      let seed = 1621;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const speck = seed >>> 24;
        const light = speck > 127;
        pixels.data[i] = light ? 255 : 104;
        pixels.data[i + 1] = light ? 248 : 67;
        pixels.data[i + 2] = light ? 226 : 47;
        pixels.data[i + 3] = speck % 35;
      }
      grain.putImageData(pixels, 0, 0);
    }
  }
  const grain = context.createPattern(doodleGrain, 'repeat');
  if (grain) {
    context.globalAlpha = .63;
    context.fillStyle = grain;
    context.fillRect(0, 0, width, height);
  }
  context.restore();
}

function drawTrim(context: CanvasRenderingContext2D, frame: BoothFrame, signature: BoothSignature, width: number, height: number) {
  const strip = frame.layout === 'strip';
  const inset = strip ? 27 : 36;
  const right = width - inset;
  const bottom = height - inset;
  const center = width / 2;
  const { accent, trim, paper, support } = signature;
  context.strokeStyle = accent;
  context.fillStyle = accent;
  context.lineWidth = 2.5;
  context.globalAlpha = .73;
  if (trim === 'doodle') {
    context.globalAlpha = 1;
    context.fillStyle = support;
    context.fillRect(0, 0, width, height);
    const wave = new Path2D(wavyPaperPath(width, height, inset, strip ? 41 : 53, 8));
    context.fillStyle = paper;
    context.fill(wave);
    drawDoodleStock(context, wave, width, height);
    context.stroke(wave);
    dotMargin(context, width, height);
    return;
  }
  if (trim === 'film' || trim === 'curtain') {
    const rail = strip ? 29 : 49;
    for (const edge of [0, width - rail]) {
      const darkPaper = signature.surface !== 'film' || signature.paper !== '#fff4df';
      context.fillStyle = darkPaper ? support : frame.ink;
      context.fillRect(edge, 0, rail, height);
      context.fillStyle = trim === 'film' && !darkPaper ? paper : accent;
      for (let y = 37; y < height - 35; y += trim === 'film' ? 58 : 11) {
        if (trim === 'film') context.fillRect(edge + rail * .32, y, rail * .36, 17);
        else context.fillRect(edge + rail * .23, y, rail * .54, 2);
      }
    }
    context.strokeRect(rail + 10, 27, width - (rail + 10) * 2, height - 54);
    return;
  }

  context.beginPath();
  context.roundRect(inset, inset, width - inset * 2, height - inset * 2, trim === 'botanical' ? 31 : 7);
  if (trim === 'ticket' || trim === 'receipt' || trim === 'trail' || trim === 'postmark') context.setLineDash([trim === 'receipt' ? 3 : 10, 8]);
  context.stroke();
  context.setLineDash([]);
  context.beginPath();
  switch (trim) {
    case 'botanical':
      context.moveTo(inset + 17, inset + 5);
      context.quadraticCurveTo(center * .61, 81, center, 41);
      context.quadraticCurveTo(width - center * .61, 81, right - 17, inset + 5);
      context.moveTo(inset + 19, bottom - 4);
      context.quadraticCurveTo(center * .6, bottom - 24, center, bottom - 1);
      context.quadraticCurveTo(width - center * .6, bottom - 24, right - 19, bottom - 4);
      break;
    case 'ribbon':
      context.moveTo(inset + 4, 114);
      context.bezierCurveTo(center * .48, -4, width - center * .48, 161, right - 4, 54);
      context.moveTo(inset + 4, bottom - 22);
      context.bezierCurveTo(center * .58, bottom - 97, width - center * .58, bottom + 26, right - 4, bottom - 40);
      break;
    case 'envelope':
    case 'vellum':
      context.moveTo(inset + 9, inset + 10);
      context.lineTo(center, 144);
      context.lineTo(right - 9, inset + 10);
      context.moveTo(inset + 9, bottom - 10);
      context.lineTo(center * .55, bottom - 102);
      context.moveTo(right - 9, bottom - 10);
      context.lineTo(width - center * .55, bottom - 102);
      break;
    case 'orbit':
    case 'vinyl':
      [0, 1, 2].forEach(i => {
        const rx = center * (.64 + i * .10);
        const ry = 12 + i * 4;
        const tilt = -.03;
        context.moveTo(center + rx * Math.cos(tilt), 134 + rx * Math.sin(tilt));
        context.ellipse(center, 134, rx, ry, tilt, 0, Math.PI * 2);
      });
      break;
    case 'heritage':
    case 'scroll':
    case 'locket':
      for (const y of [inset + 12, bottom - 12]) {
        context.moveTo(inset + 8, y);
        context.lineTo(center - 23, y);
        context.lineTo(center, y - 9);
        context.lineTo(center + 23, y);
        context.lineTo(right - 8, y);
      }
      break;
    case 'book':
    case 'press':
    case 'editorial':
      for (const y of [148, 1450]) {
        context.moveTo(center * .54, y);
        context.lineTo(width - center * .54, y);
      }
      break;
    case 'receipt': {
      const teeth = Math.floor((right - inset) / 15);
      const step = (right - inset) / teeth;
      context.moveTo(inset, inset);
      for (let i = 1; i <= teeth; i++) context.lineTo(inset + step * i, inset + (i % 2 ? 8 : 0));
      for (let i = -14; i <= 14; i++) {
        const x = center + i * (strip ? 4 : 6);
        context.moveTo(x, bottom - 30);
        context.lineTo(x, bottom - (i % 3 ? 11 : 7));
      }
      break;
    }
    case 'trail':
    case 'postmark':
    case 'ticket':
      for (const x of [inset + 19, right - 19]) {
        context.moveTo(x + 6, 135);
        context.arc(x, 135, 6, 0, Math.PI * 2);
      }
      context.moveTo(center * .61, bottom - 17);
      context.quadraticCurveTo(center, bottom - 37, width - center * .61, bottom - 17);
      context.setLineDash([4, 7]);
      break;
    case 'modern':
    case 'scrapbook':
      for (const x of [inset + 9, right - 9]) {
        context.moveTo(x, 154);
        context.lineTo(x, bottom - 28);
      }
      break;
  }
  context.stroke();
  context.setLineDash([]);
}

export function drawSignaturePaper(context: CanvasRenderingContext2D, frame: BoothFrame, width: number, height: number) {
  const signature = frame.signature;
  if (!signature) return;
  const { paper, accent, trim } = signature;
  const radius = signatureRadius(frame);
  context.save();
  if (trim !== 'doodle') drawPaperSurface(context, signature, width, height);
  drawTrim(context, frame, signature, width, height);
  for (const { x, y, width: slotWidth, height: slotHeight } of frame.slots) {
    context.globalAlpha = .75;
    context.strokeStyle = accent;
    context.lineWidth = trim === 'doodle' ? 2.5 : 2;
    context.beginPath();
    context.roundRect(x - 4, y - 4, slotWidth + 8, slotHeight + 8, radius + 4);
    context.stroke();
    context.globalAlpha = 1;
    context.fillStyle = paper;
    context.beginPath();
    context.roundRect(x, y, slotWidth, slotHeight, radius);
    context.fill();
  }
  context.restore();
}

export function drawSignatureOrnaments(context: CanvasRenderingContext2D, frame: BoothFrame, images: (HTMLImageElement | null)[]) {
  const art = frame.signature?.art;
  if (!art) return;
  const strip = frame.layout === 'strip';
  if ('stickers' in art) {
    const first = frame.slots[0];
    const last = frame.slots.at(-1)!;
    const [rings, toast] = images;
    if (rings) {
      const w = strip ? 109 : 180;
      context.drawImage(rings, first.x - (strip ? 22 : 46), first.y - (strip ? 41 : 65), w, w * rings.naturalHeight / rings.naturalWidth);
    }
    if (toast) {
      const w = strip ? 112 : 184;
      const h = w * toast.naturalHeight / toast.naturalWidth;
      context.drawImage(toast, last.x + last.width - w + (strip ? 27 : 48), last.y + last.height - h + (strip ? 25 : 34), w, h);
    }
    return;
  }

  const [sheet] = images;
  if (!sheet) return;
  const limit = strip ? 93 : frame.layout === 'grid' ? 139 : 173;
  const overhang = strip ? 10 : 20;
  const first = frame.slots[0];
  const last = frame.slots.at(-1)!;
  art.parts.forEach(([srcX, srcY, srcWidth, srcHeight, sourceCorner], index) => {
    const targetCorner = index * 2;
    const turns = (targetCorner - sourceCorner + 4) % 4;
    const scale = limit / Math.max(srcWidth, srcHeight);
    const w = srcWidth * scale;
    const h = srcHeight * scale;
    const across = turns % 2 ? h : w;
    const down = turns % 2 ? w : h;
    const x = index ? last.x + last.width + overhang - across / 2 : first.x - overhang + across / 2;
    const y = index ? last.y + last.height + overhang - down / 2 : first.y - overhang + down / 2;

    context.save();
    context.translate(x, y);
    context.rotate(turns * Math.PI / 2);
    context.drawImage(sheet, srcX, srcY, srcWidth, srcHeight, -w / 2, -h / 2, w, h);
    context.restore();
  });
}
