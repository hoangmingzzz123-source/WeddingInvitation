import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

// Face Mesh contours. Lip paths include a second contour to leave teeth and the
// inside of the mouth untouched, even when a guest is smiling.
const oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const lip = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const mouth = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const features = [
  [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
  [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249],
  [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
  lip,
];

function imageContext(width: number, height: number) {
  const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Photo canvas unavailable');
  return ctx;
}

function softLight(value: number, tint: number) {
  const base = value / 255;
  if (tint <= .5) return value - 255 * (1 - 2 * tint) * base * (1 - base);
  const highlight = base <= .25 ? ((16 * base - 12) * base + 4) * base : Math.sqrt(base);
  return value + 255 * (2 * tint - 1) * (highlight - base);
}

const lipTones = [.94, .24, .4].map(tint => Float32Array.from({ length: 256 }, (_, value) => softLight(value, tint)));

export function retouchBoothFaces(image: OffscreenCanvasRenderingContext2D, faces: NormalizedLandmark[][]) {
  const { width, height } = image.canvas;
  let changed = false;
  for (const face of faces) {
    if (!face[466]) continue;
    const points = face.map(({ x, y }) => [x * width, y * height]);
    const xs = oval.map(index => points[index][0]);
    const ys = oval.map(index => points[index][1]);
    const left = Math.max(0, Math.floor(Math.min(...xs)));
    const top = Math.max(0, Math.floor(Math.min(...ys)));
    const w = Math.min(width, Math.ceil(Math.max(...xs))) - left;
    const h = Math.min(height, Math.ceil(Math.max(...ys))) - top;
    if (w < 28 || h < 32) continue;

    function trace(path: Path2D, contour: number[]) {
      const [first, ...rest] = contour;
      path.moveTo(points[first][0] - left, points[first][1] - top);
      for (const index of rest) path.lineTo(points[index][0] - left, points[index][1] - top);
      path.closePath();
      return path;
    }

    const skinPath = trace(new Path2D(), oval);
    const detailsPath = features.reduce(trace, new Path2D());
    const lipPath = trace(trace(new Path2D(), lip), mouth);
    const mask = imageContext(w, h);
    const feather = Math.max(2, Math.min(w, h) * .048);
    mask.fill(skinPath);
    mask.globalCompositeOperation = 'destination-out';
    mask.lineJoin = 'round';
    for (const scale of [2, 1.3, .65]) {
      mask.lineWidth = feather * scale;
      mask.globalAlpha = .43;
      mask.stroke(skinPath);
      mask.stroke(detailsPath);
    }
    mask.globalAlpha = 1;
    mask.fill(detailsPath);
    const skin = mask.getImageData(0, 0, w, h).data;

    mask.clearRect(0, 0, w, h);
    mask.globalCompositeOperation = 'source-over';
    mask.fill(lipPath, 'evenodd');
    mask.globalCompositeOperation = 'destination-out';
    mask.globalAlpha = .68;
    mask.lineWidth = Math.max(1.2, feather * .26);
    mask.stroke(lipPath);
    const lips = mask.getImageData(0, 0, w, h).data;

    // Bilinear resampling removes small texture. Limit its blend on high
    // contrast pixels so the nose contour, hair and facial detail stay sharp.
    const smoothing = Math.max(3, Math.min(w, h) * .018);
    const reduced = imageContext(Math.round(w / smoothing), Math.round(h / smoothing));
    reduced.drawImage(image.canvas, left, top, w, h, 0, 0, reduced.canvas.width, reduced.canvas.height);
    mask.globalAlpha = 1;
    mask.globalCompositeOperation = 'copy';
    mask.drawImage(reduced.canvas, 0, 0, w, h);
    const softened = mask.getImageData(0, 0, w, h).data;
    const patch = image.getImageData(left, top, w, h);
    const pixels = patch.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const difference = Math.max(Math.abs(pixels[i] - softened[i]), Math.abs(pixels[i + 1] - softened[i + 1]), Math.abs(pixels[i + 2] - softened[i + 2]));
      const blend = .48 * skin[i + 3] / 255 * Math.max(0, 1 - difference / 44);
      const tint = .17 * lips[i + 3] / 255;
      for (let c = 0; c < 3; c++) {
        const value = pixels[i + c];
        pixels[i + c] = value + blend * (softened[i + c] - value) + tint * (lipTones[c][value] - value);
      }
    }
    image.putImageData(patch, left, top);
    changed = true;
  }
  return changed;
}
