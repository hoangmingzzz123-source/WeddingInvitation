import type { TemplateDesign } from '../../data/templateDesigns';
import { getSignatureV6Concept } from '../../data/signatureExperience';
import type { BoothFrame, BoothLayout } from './boothFrames';

export interface BoothSignature {
  paper: string;
  accent: string;
  title: string;
  illustration: string;
  trim: 'letterpress' | 'film' | 'ticket' | 'postcard' | 'foliage';
}

export function signatureDetails(design: TemplateDesign): BoothSignature & { ink: string } {
  const [paper, ink, accent] = design.palette;
  const illustration = getSignatureV6Concept(design.layout)?.art.thumbnail ?? (
    design.layout === 'doodle-card' ? '/images/releases/signature-v2/doodle-bouquet.webp'
    : design.layout === 'garden-ballroom' ? '/images/releases/signature-v2/garden-flowers.webp'
    : `/images/releases/signature-v4/${design.layout}.webp`
  );
  const cinema = design.family === 'cinema';
  return {
    // Cinematic signatures keep their own accent and illustration on light stationery.
    paper: cinema ? '#fff4df' : paper,
    ink: cinema ? '#4c3323' : ink,
    accent,
    title: design.storyTitle,
    illustration,
    trim: design.layout === 'receipt-roll' ? 'ticket' : cinema ? 'film'
      : design.family === 'destination' ? 'postcard'
      : ['botanical', 'romantic'].includes(design.family) ? 'foliage' : 'letterpress',
  };
}

export function signatureSlots(layout: BoothLayout): BoothFrame['slots'] {
  if (layout === 'single') return [{ x: 88, y: 168, width: 1024, height: 1010 }];
  if (layout === 'strip') return [161, 508, 855].map(y => ({ x: 48, y, width: 474, height: 328 }));
  return [172, 686].flatMap(y => [80, 611].map(x => ({ x, y, width: 509, height: 492 })));
}

export function drawSignaturePaper(context: CanvasRenderingContext2D, frame: BoothFrame, width: number, height: number, art: HTMLImageElement | null) {
  const signature = frame.signature;
  if (!signature) return;
  const { paper, accent, title } = signature;
  const strip = frame.layout === 'strip';
  const trim = strip ? 15 : 22;
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, paper);
  gradient.addColorStop(.46, paper);
  gradient.addColorStop(1, accent);
  context.save();
  context.fillStyle = paper;
  context.fillRect(0, 0, width, height);
  context.globalAlpha = .12;
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.globalAlpha = .72;
  context.strokeStyle = accent;
  context.lineWidth = 3;
  context.strokeRect(trim, trim, width - trim * 2, height - trim * 2);
  context.globalAlpha = .34;
  context.lineWidth = 1.5;
  context.strokeRect(trim + 10, trim + 10, width - (trim + 10) * 2, height - (trim + 10) * 2);
  if (signature.trim !== 'letterpress') {
    context.fillStyle = accent;
    context.globalAlpha = .68;
    for (const edge of [trim + 4, width - trim - 11]) {
      for (let y = 166; y < 1165; y += signature.trim === 'film' ? 36 : 55) {
        if (signature.trim === 'film' || signature.trim === 'ticket') {
          context.fillRect(edge, y, 7, signature.trim === 'film' ? 15 : 4);
        } else {
          context.beginPath();
          context.ellipse(edge + 3, y, 3, 10, (y % 2 ? -1 : 1) * .43, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
  }
  context.globalAlpha = 1;
  for (const slot of frame.slots) {
    context.fillStyle = '#fffaf3';
    context.fillRect(slot.x, slot.y, slot.width, slot.height);
    context.strokeStyle = accent;
    context.lineWidth = 2;
    context.strokeRect(slot.x - 4, slot.y - 4, slot.width + 8, slot.height + 8);
  }

  const ornamentWidth = strip ? 118 : frame.layout === 'grid' ? 142 : 170;
  if (art) {
    const scale = Math.min(ornamentWidth / art.naturalWidth, (strip ? 100 : 120) / art.naturalHeight);
    const w = art.naturalWidth * scale;
    const h = art.naturalHeight * scale;
    const artX = strip ? (width - w) / 2 : trim + 42;
    const artY = strip ? 34 + (85 - h) / 2 : 1210 + (118 - h) / 2;
    context.drawImage(art, artX, artY, w, h);
  }

  context.fillStyle = frame.ink;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `500 ${strip ? 27 : 47}px "Booth Date", sans-serif`;
  context.fillText(title, width / 2, strip ? 128 : 96, width - (strip ? 106 : 220));
  context.restore();
}
