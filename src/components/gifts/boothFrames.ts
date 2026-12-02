import { getTemplateDesign, type DesignFamily } from '../../data/templateDesigns';
import { weddingDateText } from './giftClient';
import { drawBoothArtwork } from './boothArtwork';

const frameLook = {
  editorial: ['Viền letterpress', 'Góc dập nổi', 'Bìa tạp chí'],
  heritage: ['Viền chỉ đôi', 'Hoa văn gấm', 'Thiếp sơn mài'],
  botanical: ['Nhánh lá thanh', 'Vườn hoa', 'Dạ tiệc trong vườn'],
  cinema: ['Khung suất chiếu', 'Thước phim', 'Poster đêm chiếu'],
  modern: ['Viền hình học', 'Ánh pha lê', 'Mảng màu studio'],
  romantic: ['Viền đường lụa', 'Cánh hoa', 'Dải lụa dạ tiệc'],
  playful: ['Nét vẽ tay', 'Trang sticker', 'Bìa scrapbook'],
  destination: ['Viền bưu thiếp', 'Dấu hành trình', 'Tem bưu điện'],
  sealed: ['Giấy viết thư', 'Phong thư sáp', 'Dấu niêm phong'],
  receipt: ['Vé kỷ niệm', 'Dải răng cưa', 'Phiếu ảnh'],
  orbit: ['Viền ánh sao', 'Quỹ đạo đôi', 'Bầu trời đêm'],
} as const;

type FrameMotif = DesignFamily | 'sealed' | 'receipt' | 'orbit';
const variants = [0, 1, 2] as const;
const specialMotifs: Readonly<Partial<Record<ReturnType<typeof getTemplateDesign>['layout'], FrameMotif>>> = {
  'wax-letter': 'sealed',
  'receipt-roll': 'receipt',
  celestial: 'orbit',
};
export type BoothFrame = {
  label: string;
  variant: typeof variants[number];
  motif: FrameMotif;
  paper: string;
  ink: string;
  accent: string;
  support: string;
};

export const boothLayouts = {
  single: { label: '1 ảnh', count: 1, width: 1200, height: 1500 },
  strip: { label: '3 ảnh dọc', count: 3, width: 570, height: 1500 },
  grid: { label: '2×2', count: 4, width: 1200, height: 1500 },
} as const;
export type BoothLayout = keyof typeof boothLayouts;
export function boothDimensions(layout: BoothLayout) {
  const { width, height } = boothLayouts[layout];
  return { width, height };
}

export function boothFramesFor(templateId: string) {
  const { family, layout, motion, palette } = getTemplateDesign(templateId);
  const motif = specialMotifs[layout] ?? (motion === 'orbit' ? 'orbit' : family);
  const [paper, ink, accent, , support] = palette;
  return variants.map(variant => ({ label: frameLook[motif][variant], variant, motif, paper, ink, accent, support }));
}

const nameTypeface = '"Booth Serif", Georgia, serif';
const dateTypeface = '"Booth Date", sans-serif';
const nameFont = (size: number) => `italic 400 ${size}px ${nameTypeface}`;

export function boothCaption(frame: BoothFrame, layout: BoothLayout, names: string[], date: string) {
  const formatted = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const compactDate = formatted ? [formatted[3], formatted[2], formatted[1]].join(' · ') : weddingDateText(date);
  const strip = layout === 'strip';
  const name = names.map(value => value.trim()).filter(Boolean).join(' & ');
  const maxWidth = strip ? 454 - frame.variant * 12 : 958 - frame.variant * 30;
  const estimatedWidth = Math.max(1, Array.from(name).length) * .54;
  return {
    name,
    date: compactDate,
    centerX: boothDimensions(layout).width / 2,
    nameY: compactDate ? 1296 : 1334,
    dateY: 1390,
    nameSize: Math.min(strip ? 56 : 88, maxWidth / estimatedWidth),
    dateSize: strip ? 27 : 33,
    maxWidth,
  };
}

export function boothWindow(frame: BoothFrame, layout: BoothLayout) {
  const { width } = boothDimensions(layout);
  const side = width * (layout === 'strip' ? .091 : .08) + frame.variant * (layout === 'strip' ? 6 : 12);
  const top = [121, 144, 162][frame.variant];
  const bottom = [1210, 1200, 1190][frame.variant];
  return { x: side, y: top, width: width - 2 * side, height: bottom - top };
}

export function boothSlots(frame: BoothFrame, layout: BoothLayout) {
  const { x, y, width, height } = boothWindow(frame, layout);
  if (layout === 'single') return [{ x, y, width, height }];
  const gutter = layout === 'strip' ? 20 : 22;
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
  const slots = boothSlots(frame, layout);
  if (sources.length !== slots.length) throw new Error('Chưa đủ ảnh để ghép khung.');
  const canvas = document.createElement('canvas');
  const size = boothDimensions(layout);
  Object.assign(canvas, size);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Không thể ghép ảnh trên thiết bị này.');
  const { x, y, width, height } = boothWindow(frame, layout);
  const palette = drawBoothArtwork(context, size, { x, y, width, height }, frame);
  context.fillStyle = palette.mat;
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
  context.fillStyle = palette.type;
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
      context.strokeStyle = palette.type;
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
