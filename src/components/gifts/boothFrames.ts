import { getTemplateDesign, type DesignFamily } from '../../data/templateDesigns';
import { weddingDateText } from './giftClient';
import artwork from './boothFrameArtwork.json';
import { drawSignaturePaper, signatureDetails, signatureSlots, type BoothSignature } from './boothSignature';

const familyTheme: Readonly<Record<DesignFamily, keyof typeof artwork>> = {
  editorial: 'editorial',
  heritage: 'heritage',
  botanical: 'garden',
  cinema: 'cinematic',
  modern: 'modern',
  romantic: 'garden',
  playful: 'playful',
  destination: 'postcard',
};

const specialTheme: Readonly<Partial<Record<ReturnType<typeof getTemplateDesign>['layout'], keyof typeof artwork>>> = {
  'wax-letter': 'sealed',
  'receipt-roll': 'receipt',
  'moonlit-chrome': 'orbital',
};

export const boothLayouts = {
  single: { label: '1 ảnh', count: 1, width: 1200, height: 1500 },
  strip: { label: '3 ảnh dọc', count: 3, width: 570, height: 1500 },
  grid: { label: '4 ảnh 2×2', count: 4, width: 1200, height: 1500 },
} as const;
export type BoothLayout = keyof typeof boothLayouts;
export const boothFrameSets = { themed: 'Theo chủ đề', signature: 'Riêng mẫu thiệp' } as const;
export type BoothFrameSet = keyof typeof boothFrameSets;
export function boothDimensions(layout: BoothLayout) {
  const { width, height } = boothLayouts[layout];
  return { width, height };
}

export type BoothFrame = {
  theme: keyof typeof artwork;
  layout: BoothLayout;
  src: string;
  slots: { x: number; y: number; width: number; height: number }[];
  ink: string;
  footer: number[];
  signature?: BoothSignature;
};

export function boothFrameFor(templateId: string, layout: BoothLayout, set: BoothFrameSet = 'themed'): BoothFrame {
  const design = getTemplateDesign(templateId);
  const theme = specialTheme[design.layout] ?? (design.motion === 'orbit' ? 'orbital' : familyTheme[design.family]);
  const { slots, ink, footer } = artwork[theme][layout];
  const src = layout === 'single'
    ? `/images/photo-booth/${theme}.webp`
    : `/images/photo-booth/layouts/${theme}-${layout}.webp`;
  if (set === 'signature') {
    const { ink: signatureInk, ...signature } = signatureDetails(design);
    const strip = layout === 'strip';
    return {
      theme, layout, src: signature.illustration,
      ink: signatureInk, signature, slots: signatureSlots(layout),
      footer: [boothDimensions(layout).width / 2, 1283, 1372, strip ? 438 : 700],
    };
  }
  return { theme, layout, src, ink, footer, slots: slots.map(([x, y, width, height]) => ({ x, y, width, height })) };
}

const nameTypeface = '"Booth Serif", Georgia, serif';
const dateTypeface = '"Booth Date", sans-serif';
const nameFont = (size: number) => `italic 400 ${size}px ${nameTypeface}`;

export function boothCaption(frame: BoothFrame, names: string[], date: string) {
  const formatted = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const compactDate = formatted ? [formatted[3], formatted[2], formatted[1]].join(' · ') : weddingDateText(date);
  const strip = frame.layout === 'strip';
  const name = names.map(value => value.trim()).filter(Boolean).join(' & ');
  const [centerX, nameY, dateY, maxWidth] = frame.footer;
  const estimatedWidth = Math.max(1, Array.from(name).length) * .54;
  return {
    name,
    date: compactDate,
    centerX,
    nameY: compactDate ? nameY : (nameY + dateY) / 2,
    dateY,
    nameSize: Math.min(strip ? 56 : 88, maxWidth / estimatedWidth),
    dateSize: strip ? 27 : 33,
    maxWidth,
  };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không mở được ảnh. Hãy thử lại bằng ảnh JPG, PNG hoặc WebP.'));
    img.src = src;
  });
}

export async function drawBoothBackdrop(context: CanvasRenderingContext2D, frame: BoothFrame) {
  const { width, height } = boothDimensions(frame.layout);
  if (frame.signature) {
    const art = await loadImage(frame.src).catch(() => null);
    if (document.fonts) await document.fonts.load('500 40px "Booth Date"', frame.signature.title).catch(() => []);
    drawSignaturePaper(context, frame, width, height, art);
    return;
  }
  const art = await loadImage(frame.src);
  if (art.naturalWidth !== width || art.naturalHeight !== height) throw new Error('Kích thước khung ảnh không hợp lệ.');
  context.drawImage(art, 0, 0);
}

export async function withPhotoFile<T>(file: File, useImage: (img: HTMLImageElement) => Promise<T>) {
  if (file.size > 20 * 1024 * 1024) throw new Error('Ảnh gốc tối đa 20 MiB.');
  const src = URL.createObjectURL(file);
  try { return await useImage(await loadImage(src)); }
  finally { URL.revokeObjectURL(src); }
}

function jpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Không thể tạo ảnh.')), 'image/jpeg', quality));
}

export async function wallUploadImage(file: File) {
  return withPhotoFile(file, async image => {
    const scale = Math.min(1, 1500 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Không thể đọc ảnh của thiết bị.');
    ctx.fillStyle = '#fffaf3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return jpeg(canvas, .86);
  });
}

export function takeSnapshot(source: HTMLVideoElement | HTMLImageElement, mirror = false) {
  const isVideo = source instanceof HTMLVideoElement;
  const sw = isVideo ? source.videoWidth : source.naturalWidth;
  const sh = isVideo ? source.videoHeight : source.naturalHeight;
  if (!sw || !sh) throw new Error('Camera chưa sẵn sàng.');
  const viewport = document.createElement('canvas');
  const scale = Math.min(1, 1400 / Math.max(sw, sh));
  viewport.width = Math.max(1, Math.round(sw * scale));
  viewport.height = Math.max(1, Math.round(sh * scale));
  const selected = viewport.getContext('2d', { alpha: false });
  if (!selected) throw new Error('Không thể ghép ảnh trên thiết bị này.');
  if (mirror) { selected.translate(viewport.width, 0); selected.scale(-1, 1); }
  selected.drawImage(source, 0, 0, viewport.width, viewport.height);
  return viewport;
}

export function boothThumbnail(source: HTMLCanvasElement) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 360 / Math.max(source.width, source.height));
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', .78);
}

export async function createBoothPhoto(sources: HTMLCanvasElement[], frame: BoothFrame, names: string[], date: string) {
  const { slots } = frame;
  if (sources.length !== slots.length) throw new Error('Chưa đủ ảnh để ghép khung.');
  const canvas = document.createElement('canvas');
  const size = boothDimensions(frame.layout);
  Object.assign(canvas, size);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Không thể ghép ảnh trên thiết bị này.');
  await drawBoothBackdrop(context, frame);
  slots.forEach(({ x, y, width, height }, i) => {
    const source = sources[i];
    const scale = Math.max(width / source.width, height / source.height);
    const sw = width / scale;
    const sh = height / scale;
    context.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, x, y, width, height);
  });
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = frame.ink;
  const caption = boothCaption(frame, names, date);
  const center = caption.centerX;
  const dateFont = `500 ${caption.dateSize}px ${dateTypeface}`;
  if (document.fonts) {
    await Promise.allSettled([document.fonts.load(nameFont(caption.nameSize), caption.name), document.fonts.load(dateFont, caption.date)]);
  }
  if (caption.name) {
    context.font = nameFont(caption.nameSize);
    const width = context.measureText(caption.name).width;
    context.font = nameFont(Math.min(caption.nameSize, caption.nameSize * caption.maxWidth / width));
    context.fillText(caption.name, center, caption.nameY, caption.maxWidth);
  }
  if (caption.date) {
    context.font = dateFont;
    context.fillText(caption.date, center, caption.dateY, caption.maxWidth);
    const inner = context.measureText(caption.date).width / 2 + size.width * .03;
    const outer = inner + size.width * .063;
    if (outer < caption.maxWidth / 2) {
      context.save();
      context.strokeStyle = frame.ink;
      context.globalAlpha = .45;
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(center - outer, caption.dateY);
      context.lineTo(center - inner, caption.dateY);
      context.moveTo(center + inner, caption.dateY);
      context.lineTo(center + outer, caption.dateY);
      context.stroke();
      context.restore();
    }
  }
  return jpeg(canvas, .91);
}
