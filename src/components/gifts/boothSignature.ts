import type { TemplateDesign } from '../../data/templateDesigns';
import type { BoothFrame, BoothLayout } from './boothFrames';
import illustrations from './boothSignatureArtwork.json';

export interface BoothSignature {
  paper: string;
  accent: string;
  artwork: { src: string; x: number; y: number };
  trim: 'letterpress' | 'film' | 'ticket' | 'postcard' | 'foliage';
}

const tileWidth = 640;
const tileHeight = 230;
const rowsPerSheet = 7;

export function signatureDetails(templateId: string, design: TemplateDesign): BoothSignature & { ink: string } {
  const [paper, ink, accent] = design.palette;
  const order = illustrations as Record<string, number>;
  const index = Object.hasOwn(order, templateId) ? order[templateId] : order['classic-minimalist'];
  const sheet = Math.floor(index / rowsPerSheet);
  const cinema = design.family === 'cinema';
  return {
    // Cinematic signatures keep their own accent and illustration on light stationery.
    paper: cinema ? '#fff4df' : paper,
    ink: cinema ? '#4c3323' : ink,
    accent,
    artwork: {
      src: `/images/photo-booth/signature/illustrations-${sheet + 1}.webp`,
      x: 0,
      y: (index % rowsPerSheet) * tileHeight,
    },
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
  const { paper, accent, artwork } = signature;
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

  if (art) {
    const tileHalf = tileWidth / 2;
    const drawOrnament = (crop: number, x: number, y: number, targetHeight: number, direction = 'top-left') => {
      const targetWidth = targetHeight * tileHalf / tileHeight;
      const flipX = direction.endsWith('right');
      const flipY = direction.startsWith('bottom');
      context.save();
      context.translate(x + (flipX ? targetWidth : 0), y + (flipY ? targetHeight : 0));
      context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      context.drawImage(art, artwork.x + crop * tileHalf, artwork.y, tileHalf, tileHeight,
        0, 0, targetWidth, targetHeight);
      context.restore();
    };
    if (strip) {
      drawOrnament(1, 187, 20, 137);
      drawOrnament(0, 20, 1387, 80, 'bottom-left');
    } else if (frame.layout === 'grid') {
      drawOrnament(1, width - 248, 22, 137, 'top-right');
      drawOrnament(0, 34, 1193, 142, 'bottom-left');
    } else {
      drawOrnament(0, 34, 18, 140);
      drawOrnament(1, width - 243, 1318, 145, 'bottom-right');
    }
  }
  context.restore();
}
