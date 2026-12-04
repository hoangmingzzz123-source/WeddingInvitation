import { applyBoothNaturalFilter } from './boothNaturalFilter';
import type { BoothCopy } from '../../data/boothCopy';
import { getTemplateDesign, type DesignFamily } from '../../data/templateDesigns';
import { weddingDateText } from './giftClient';
import artwork from './boothFrameArtwork.json';
import type { BoothLettering } from './boothStationery';
import { drawSignatureOrnaments, drawSignaturePaper, signatureDetails, signatureRadius, signatureSlots, type BoothSignature } from './boothSignature';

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

export function boothFrameFor(templateId: string, layout: BoothLayout, set: BoothFrameSet = 'themed', copy?: BoothCopy): BoothFrame {
  const design = getTemplateDesign(templateId);
  const theme = specialTheme[design.layout] ?? (design.motion === 'orbit' ? 'orbital' : familyTheme[design.family]);
  const { slots, ink, footer } = artwork[theme][layout];
  const src = layout === 'single'
    ? `/images/photo-booth/${theme}.webp`
    : `/images/photo-booth/layouts/${theme}-${layout}.webp`;
  if (set === 'signature') {
    const { ink: signatureInk, ...signature } = signatureDetails(templateId, design);
    signature.headline = copy?.headline.trim() || signature.headline;
    signature.subtitle = copy?.subtitle.trim() || signature.subtitle;
    const strip = layout === 'strip';
    return {
      theme, layout, src: 'sheet' in signature.art ? signature.art.sheet : signature.art.stickers[0],
      ink: signatureInk, signature, slots: signatureSlots(layout),
      footer: [boothDimensions(layout).width / 2, ...(signature.trim === 'doodle' ? [1297, 1428] : [1275, 1408]), strip ? 455 : 780],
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
  const displayNames = names.map(value => value.trim()).filter(Boolean);
  const style = frame.signature && signatureLettering[frame.signature.lettering];
  const parts = style && style.uppercase ? displayNames.map(value => value.toLocaleUpperCase('vi-VN')) : displayNames;
  const name = parts.join(' & ');
  const [centerX, nameY, dateY, maxWidth] = frame.footer;
  const estimatedWidth = Math.max(1, Array.from(name).length) * .54;
  return {
    name,
    parts,
    date: compactDate,
    centerX,
    nameY: compactDate || frame.signature ? nameY : (nameY + dateY) / 2,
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
    drawSignaturePaper(context, frame, width, height);
    return;
  }
  const art = await loadImage(frame.src);
  if (art.naturalWidth !== width || art.naturalHeight !== height) throw new Error('Kích thước khung ảnh không hợp lệ.');
  context.drawImage(art, 0, 0);
}

const signatureFaces = {
  sans: '400 {size}px "Booth Date", system-ui, sans-serif',
  bold: '700 {size}px "Booth Date", system-ui, sans-serif',
  serif: '400 {size}px "Booth Upright", Georgia, serif',
  masthead: '700 {size}px "Booth Upright", Georgia, serif',
  italic: 'italic 400 {size}px "Booth Serif", Georgia, serif',
  classic: '400 {size}px Georgia, "Times New Roman", serif',
  mono: '700 {size}px "Courier New", monospace',
  script: '500 {size}px "Booth Script", cursive',
};
type Face = keyof typeof signatureFaces;
const signatureLettering: Record<BoothLettering, {
  headline: Face; name: Face; subtitle: Face; date: Face;
  uppercase: boolean; tracking: number; titleSize: number;
}> = {
  modern: { headline: 'bold', name: 'bold', subtitle: 'sans', date: 'bold', uppercase: true, tracking: 3.4, titleSize: 1 },
  editorial: { headline: 'masthead', name: 'serif', subtitle: 'italic', date: 'sans', uppercase: false, tracking: 2, titleSize: 1.22 },
  romantic: { headline: 'sans', name: 'italic', subtitle: 'script', date: 'sans', uppercase: false, tracking: 3.5, titleSize: .96 },
  formal: { headline: 'classic', name: 'classic', subtitle: 'italic', date: 'classic', uppercase: false, tracking: 3.8, titleSize: 1.10 },
  cinema: { headline: 'bold', name: 'serif', subtitle: 'sans', date: 'mono', uppercase: false, tracking: 6, titleSize: 1.06 },
  mono: { headline: 'mono', name: 'mono', subtitle: 'mono', date: 'mono', uppercase: false, tracking: 2.5, titleSize: .99 },
  handwritten: { headline: 'sans', name: 'script', subtitle: 'italic', date: 'sans', uppercase: false, tracking: 2.5, titleSize: .98 },
  doodle: { headline: 'sans', name: 'bold', subtitle: 'script', date: 'bold', uppercase: true, tracking: 4.2, titleSize: 1 },
};

const letteringFont = (face: Face, size: number) => signatureFaces[face].replace('{size}', String(size));
const frameFonts = new Map<string, Promise<FontFace[]>>();

function loadFrameFont(font: string, content: string) {
  if (!document.fonts || !content) return;
  if (!frameFonts.has(font)) frameFonts.set(font, document.fonts.load(font, content).catch(() => []));
  return frameFonts.get(font);
}

function drawLetterspaced(context: CanvasRenderingContext2D, content: string, x: number, y: number, gap: number, maxWidth: number) {
  const characters = Array.from(content.normalize('NFC'));
  const widths = characters.map(letter => context.measureText(letter).width);
  const textWidth = widths.reduce((sum, width) => sum + width, 0) + gap * (characters.length - 1);
  const scale = Math.min(1, maxWidth / textWidth);
  context.save();
  context.translate(x - textWidth * scale / 2, y);
  context.scale(scale, 1);
  context.textAlign = 'left';
  let cursor = 0;
  characters.forEach((letter, index) => {
    context.fillText(letter, cursor, 0);
    cursor += widths[index] + gap;
  });
  context.restore();
}

function drawSignatureCaption(context: CanvasRenderingContext2D, frame: BoothFrame, names: string[], date: string) {
  const signature = frame.signature!;
  const caption = boothCaption(frame, names, date);
  const strip = frame.layout === 'strip';
  const center = caption.centerX;
  const lettering = signatureLettering[signature.lettering];
  const headlineWidth = center * (signature.trim === 'doodle' ? 1.62 : 1.30);
  const nominalSize = strip ? 49 : 70;
  const nameFont = (size: number) => letteringFont(lettering.name, size);

  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = frame.ink;
  context.font = letteringFont(lettering.headline, (strip ? 25 : 32) * lettering.titleSize);
  drawLetterspaced(context, signature.headline, center, 92, lettering.tracking * (strip ? .65 : 1), headlineWidth);

  context.font = nameFont(nominalSize);
  const width = context.measureText(caption.name).width;
  if (caption.name) {
    const wrapped = caption.parts.length === 2 && width > caption.maxWidth * 1.26;
    const lines = wrapped ? [caption.parts[0], '& ' + caption.parts[1]] : [caption.name];
    const maxSize = wrapped ? nominalSize * .69 : nominalSize;
    context.font = nameFont(maxSize);
    const lineWidth = Math.max(...lines.map(line => context.measureText(line).width));
    const lineSize = Math.min(maxSize, maxSize * caption.maxWidth / lineWidth);
    context.font = nameFont(lineSize);
    const firstNameY = wrapped ? caption.nameY - lineSize * .5 : caption.nameY;
    lines.forEach((line, index) => context.fillText(line, center, firstNameY + index * lineSize * 1.09, caption.maxWidth));
  }

  let subtitleSize = lettering.subtitle === 'script' ? (strip ? 43 : 57) : (strip ? 27 : 38);
  context.font = letteringFont(lettering.subtitle, subtitleSize);
  const words = signature.subtitle.split(/\s+/u);
  const wrap = words.length > 1 && context.measureText(signature.subtitle).width > caption.maxWidth * 1.20;
  let lines = [signature.subtitle];
  if (wrap) {
    // Split at the space closest to the visual center to leave both lines balanced.
    const half = context.measureText(signature.subtitle).width / 2;
    let split = 1;
    while (split < words.length - 1 && context.measureText(words.slice(0, split + 1).join(' ')).width < half) split++;
    lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
    subtitleSize = Math.min(subtitleSize, strip ? 30 : 34);
    context.font = letteringFont(lettering.subtitle, subtitleSize);
  }
  const subtitleWidth = Math.max(...lines.map(line => context.measureText(line).width));
  context.font = letteringFont(lettering.subtitle, subtitleSize * Math.min(1, caption.maxWidth / subtitleWidth));
  const subtitleY = caption.dateY - (caption.date ? 57 : 38);
  lines.forEach((line, i) => context.fillText(line, center, subtitleY + (i - (lines.length - 1) / 2) * subtitleSize, caption.maxWidth));
  if (caption.date) {
    context.font = letteringFont(lettering.date, caption.dateSize);
    drawLetterspaced(context, caption.date, center, caption.dateY, strip ? 1.55 : 2.35, caption.maxWidth);
  }
  context.restore();
}

export async function drawBoothSignatureFront(context: CanvasRenderingContext2D, frame: BoothFrame, names: string[], date: string, isCurrent = () => true) {
  const signature = frame.signature;
  if (!signature) return;
  const paths = 'sheet' in signature.art ? [signature.art.sheet] : signature.art.stickers;
  const lettering = signatureLettering[signature.lettering];
  const fonts = new Set([lettering.headline, lettering.name, lettering.subtitle, lettering.date]);
  const [images] = await Promise.all([
    Promise.all(paths.map(src => loadImage(src).catch(() => null))),
    ...Array.from(fonts, face => loadFrameFont(letteringFont(face, 32), 'Ảnh cưới Ắ & 20 · 11 · 2027')),
  ]);
  if (!isCurrent()) return;
  drawSignatureOrnaments(context, frame, images);
  drawSignatureCaption(context, frame, names, date);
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

export function takeSnapshot(source: HTMLVideoElement | HTMLImageElement, mirror = false, natural = false, bright = false) {
  const isVideo = source instanceof HTMLVideoElement;
  const sw = isVideo ? source.videoWidth : source.naturalWidth;
  const sh = isVideo ? source.videoHeight : source.naturalHeight;
  if (!sw || !sh) throw new Error('Camera chưa sẵn sàng.');
  const viewport = document.createElement('canvas');
  const scale = Math.min(1, 1400 / Math.max(sw, sh));
  viewport.width = Math.max(1, Math.round(sw * scale));
  viewport.height = Math.max(1, Math.round(sh * scale));
  const selected = viewport.getContext('2d', { alpha: false, willReadFrequently: natural || bright });
  if (!selected) throw new Error('Không thể ghép ảnh trên thiết bị này.');
  if (mirror) { selected.translate(viewport.width, 0); selected.scale(-1, 1); }
  selected.drawImage(source, 0, 0, viewport.width, viewport.height);
  if (natural || bright) {
    const snapshot = selected.getImageData(0, 0, viewport.width, viewport.height);
    applyBoothNaturalFilter(snapshot.data, natural, bright);
    selected.putImageData(snapshot, 0, 0);
  }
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
  const radius = signatureRadius(frame);
  slots.forEach(({ x, y, width, height }, i) => {
    const source = sources[i];
    const scale = Math.max(width / source.width, height / source.height);
    const sw = width / scale;
    const sh = height / scale;
    context.save();
    if (radius) {
      context.beginPath();
      context.roundRect(x, y, width, height, radius);
      context.clip();
    }
    context.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, x, y, width, height);
    context.restore();
  });
  if (frame.signature) {
    await drawBoothSignatureFront(context, frame, names, date);
    return jpeg(canvas, .91);
  }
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
