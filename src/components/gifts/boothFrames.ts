import { getTemplateDesign, type DesignFamily } from '../../data/templateDesigns';
import { weddingDateText } from './giftClient';

const frameArtSize = { width: 1200, height: 1500 };
const stripSize = { width: 570, height: 1500 };
export const boothFrames = {
  editorial: { name: 'Wedding Editorial', window: [107, 133, 985, 1055], color: '#382920' },
  playful: { name: 'Little Big Day', window: [96, 130, 1007, 1075], color: '#661f37' },
  cinematic: { name: 'Wedding Premiere', window: [97, 121, 1006, 1084], color: '#fff1c9' },
  heritage: { name: 'Hỷ Sự Đỏ Son', window: [117, 153, 966, 1025], color: '#ffebac' },
  garden: { name: 'Botanical Garden', window: [103, 128, 992, 1067], color: '#344a3f' },
  postcard: { name: 'Destination Postcard', window: [104, 117, 961, 1073], color: '#264759' },
  modern: { name: 'Cobalt Studio', window: [105, 150, 985, 1048], color: '#233783' },
  receipt: { name: 'Love on a Roll', window: [106, 133, 977, 1045], color: '#342347' },
  sealed: { name: 'Sealed with Love', window: [114, 138, 972, 1050], color: '#563426' },
} as const;

export type BoothFrame = keyof typeof boothFrames;
export const boothLayouts = { single: { label: '1 ảnh', count: 1 }, strip: { label: '3 ảnh dọc', count: 3 }, grid: { label: '2×2', count: 4 } } as const;
export type BoothLayout = keyof typeof boothLayouts;
export const boothDimensions = (layout: BoothLayout) => layout === 'strip' ? stripSize : frameArtSize;
const nameTypeface = '"Booth Serif", Georgia, serif';
const dateTypeface = '"Booth Date", sans-serif';
const nameFont = (size: number) => `italic 400 ${size}px ${nameTypeface}`;

export function boothCaption(frame: BoothFrame, layout: BoothLayout, names: string[], date: string) {
  const formatted = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const compactDate = formatted ? [formatted[3], formatted[2], formatted[1]].join(' · ') : weddingDateText(date);
  const strip = layout === 'strip';
  const besideSeal = frame === 'sealed' && strip;
  const name = names.map(value => value.trim()).filter(Boolean).join(' & ');
  const maxWidth = besideSeal ? 386 : strip ? 450 : 950;
  const estimatedWidth = Math.max(1, Array.from(name).length) * .54;
  return {
    name,
    date: compactDate,
    centerX: besideSeal ? 268 : boothDimensions(layout).width / 2,
    nameY: compactDate ? 1296 : 1334,
    dateY: 1390,
    nameSize: Math.min(strip ? 56 : 88, maxWidth / estimatedWidth),
    dateSize: strip ? 27 : 33,
    maxWidth,
  };
}

export function boothWindow(frame: BoothFrame, layout: BoothLayout) {
  const [x, y, width, height] = boothFrames[frame].window;
  const scale = boothDimensions(layout).width / frameArtSize.width;
  return { x: x * scale, y, width: width * scale, height };
}

const familyFrame: Record<DesignFamily, BoothFrame> = {
  editorial: 'editorial', heritage: 'heritage', botanical: 'garden', cinema: 'cinematic',
  modern: 'modern', romantic: 'garden', playful: 'playful', destination: 'postcard',
};

export function frameFor(templateId: string): BoothFrame {
  const { family, layout } = getTemplateDesign(templateId);
  if (layout === 'receipt-roll') return 'receipt';
  if (layout === 'wax-letter') return 'sealed';
  return familyFrame[family];
}
export const frameImage = (frame: BoothFrame) => `/images/photo-booth/${frame}.webp`;

export function boothSlots(frame: BoothFrame, layout: BoothLayout) {
  const { x, y, width, height } = boothWindow(frame, layout);
  if (layout === 'single') return [{ x, y, width, height }];
  const gutter = 18;
  const columns = layout === 'grid' ? 2 : 1;
  const rows = layout === 'grid' ? 2 : 3;
  const inset = layout === 'strip' ? 8 : gutter;
  const w = (width - 2 * inset - (columns - 1) * gutter) / columns;
  const h = (height - (rows + 1) * gutter) / rows;
  return Array.from({ length: rows * columns }, (_, i) => ({
    x: x + inset + (i % columns) * (w + gutter),
    y: y + gutter + Math.floor(i / columns) * (h + gutter),
    width: w, height: h,
  }));
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không mở được ảnh. Hãy thử lại bằng ảnh JPG, PNG hoặc WebP.'));
    img.src = src;
  });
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

export async function createBoothPhoto(sources: HTMLCanvasElement[], frame: BoothFrame, layout: BoothLayout, names: string[], date: string) {
  const config = boothFrames[frame];
  const slots = boothSlots(frame, layout);
  if (sources.length !== slots.length) throw new Error('Chưa đủ ảnh để ghép khung.');
  const art = await loadImage(frameImage(frame));
  const canvas = document.createElement('canvas');
  const size = boothDimensions(layout);
  Object.assign(canvas, size);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Không thể ghép ảnh trên thiết bị này.');
  context.drawImage(art, 0, 0, size.width, size.height);
  context.fillStyle = '#fffaf4';
  const { x, y, width, height } = boothWindow(frame, layout);
  context.fillRect(x, y, width, height);
  slots.forEach(({ x, y, width, height }, i) => {
    const source = sources[i];
    const scale = Math.max(width / source.width, height / source.height);
    const sw = width / scale;
    const sh = height / scale;
    context.drawImage(source, (source.width - sw) / 2, (source.height - sh) / 2, sw, sh, x, y, width, height);
  });
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = config.color;
  const caption = boothCaption(frame, layout, names, date);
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
      context.strokeStyle = config.color;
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
