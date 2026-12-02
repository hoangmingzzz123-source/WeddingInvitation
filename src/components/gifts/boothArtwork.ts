import type { BoothFrame } from './boothFrames';

type Size = { width: number; height: number };
type Window = Size & { x: number; y: number };

function channels(color: string) {
  const value = Number.parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function blend(from: string, to: string, weight: number) {
  const end = channels(to);
  return '#' + channels(from).map((channel, i) =>
    Math.round(channel * (1 - weight) + end[i] * weight).toString(16).padStart(2, '0')).join('');
}

function luminance(color: string) {
  return channels(color).reduce((sum, channel, i) => {
    const value = channel / 255;
    const linear = value < .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
    return sum + linear * [.2126, .7152, .0722][i];
  }, 0);
}

export function boothArtworkColors(frame: BoothFrame) {
  const { paper, ink, accent, support, variant } = frame;
  const pale = '#fff9ed';
  const deep = '#151118';
  const darkTheme = luminance(paper) < .22;
  const base = [
    darkTheme ? blend(pale, accent, .16) : blend(pale, paper, .72),
    blend(pale, darkTheme ? accent : support, .52),
    darkTheme ? blend(paper, support, .16) : blend(deep, ink, .62),
  ][variant];
  const light = luminance(base) > .19;
  const candidate = light && darkTheme ? paper : ink;
  const a = luminance(base) + .05;
  const b = luminance(candidate) + .05;
  const type = Math.max(a, b) / Math.min(a, b) >= 5 ? candidate : light ? deep : pale;
  const metal = blend(accent, type, light ? .34 : .15);
  return {
    base, type, metal,
    shade: blend(base, light ? support : metal, light ? .19 : .09),
    mat: blend(pale, accent, .12),
  };
}

function star(ctx: CanvasRenderingContext2D, radius = 1) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const width = i % 2 ? radius * .24 : radius;
    ctx.lineTo(Math.sin(angle) * width, -Math.cos(angle) * width);
  }
  ctx.closePath();
  ctx.fill();
}

function roundedOutline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawMotif(ctx: CanvasRenderingContext2D, motif: BoothFrame['motif'], x: number, y: number, size: number, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  ctx.lineWidth = .045;
  ctx.beginPath();
  switch (motif) {
    case 'botanical':
    case 'romantic': {
      ctx.moveTo(-.8, .64);
      ctx.quadraticCurveTo(-.15, .25, .75, -.65);
      ctx.stroke();
      const petal = motif === 'romantic';
      for (let i = 0; i < 5; i++) {
        const offset = i * .28;
        ctx.beginPath();
        ctx.ellipse(-.61 + offset, .35 - offset * .92, .10, petal ? .22 : .29, -.95, 0, Math.PI * 2);
        ctx.ellipse(-.35 + offset, .52 - offset * .92, .08, petal ? .19 : .24, .65, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'heritage':
      for (const angle of [0, Math.PI / 3, 2 * Math.PI / 3]) ctx.ellipse(0, 0, .32, .86, angle, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, .17, 0, 2 * Math.PI);
      ctx.fill();
      break;
    case 'cinema':
      ctx.strokeRect(-.86, -.59, 1.72, 1.18);
      for (const offset of [-.59, -.19, .21, .61]) {
        ctx.fillRect(offset - .07, -.46, .14, .15);
        ctx.fillRect(offset - .07, .31, .14, .15);
      }
      ctx.moveTo(-.19, -.24);
      ctx.lineTo(.24, 0);
      ctx.lineTo(-.19, .24);
      ctx.closePath();
      ctx.fill();
      break;
    case 'sealed':
      roundedOutline(ctx, -.82, -.55, 1.64, 1.1, .12);
      ctx.moveTo(-.79, -.47);
      ctx.lineTo(0, .15);
      ctx.lineTo(.79, -.47);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, .15, .20, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'receipt':
      ctx.strokeRect(-.73, -.59, 1.46, 1.18);
      ctx.setLineDash([.09, .09]);
      ctx.moveTo(-.6, 0);
      ctx.lineTo(.6, 0);
      ctx.stroke();
      ctx.lineDashOffset = 0;
      break;
    case 'destination':
    case 'orbit':
      ctx.ellipse(0, 0, .92, motif === 'orbit' ? .34 : .83, -.32, 0, 2 * Math.PI);
      ctx.stroke();
      star(ctx, .61);
      if (motif === 'orbit') {
        ctx.beginPath();
        ctx.arc(.74, -.38, .12, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'playful':
      star(ctx, .84);
      ctx.beginPath();
      ctx.arc(-.65, .49, .13, 0, 2 * Math.PI);
      ctx.arc(.62, -.48, .11, 0, 2 * Math.PI);
      ctx.fill();
      break;
    case 'modern':
      ctx.strokeRect(-.53, -.53, 1.06, 1.06);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-.53, -.53, 1.06, 1.06);
      star(ctx, .37);
      break;
    case 'editorial':
      ctx.moveTo(0, -.75);
      ctx.lineTo(.58, 0);
      ctx.lineTo(0, .75);
      ctx.lineTo(-.58, 0);
      ctx.closePath();
      ctx.stroke();
      star(ctx, .33);
      break;
  }
  ctx.restore();
}

export function drawBoothArtwork(ctx: CanvasRenderingContext2D, size: Size, opening: Window, frame: BoothFrame) {
  const { width, height } = size;
  const { x, y, width: windowWidth, height: windowHeight } = opening;
  const { motif, variant } = frame;
  const colors = boothArtworkColors(frame);
  const { base, metal, shade } = colors;
  const strip = width < height / 2;
  const trim = strip ? 14 : 22;
  const center = width / 2;
  ctx.save();
  const paper = ctx.createLinearGradient(0, 0, width, height);
  paper.addColorStop(0, shade);
  paper.addColorStop(.42, base);
  paper.addColorStop(.76, base);
  paper.addColorStop(1, shade);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = metal;
  ctx.strokeStyle = metal;
  ctx.lineWidth = 2;

  if (variant === 0) {
    ctx.strokeRect(trim, trim, width - 2 * trim, height - 2 * trim);
    ctx.globalAlpha = .5;
    ctx.strokeRect(trim + 6, trim + 6, width - 2 * (trim + 6), height - 2 * (trim + 6));
    for (const direction of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(center + direction * 45, 67);
      ctx.lineTo(center + direction * (center - x - 15), 67);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    drawMotif(ctx, motif, center, 67, 24);
  } else if (variant === 1) {
    ctx.lineWidth = 2.8;
    const left = trim * 1.35;
    const span = Math.min(width * .19, 162);
    for (const [a, b, dx, dy] of [[left, left, 1, 1], [width - left, left, -1, 1],
      [left, height - left, 1, -1], [width - left, height - left, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(a, b + dy * 75);
      ctx.quadraticCurveTo(a + dx * 2, b + dy * 2, a + dx * span, b);
      ctx.stroke();
      drawMotif(ctx, motif, a + dx * 33, b + dy * 52, 27, dx * dy * -.30);
    }
    drawMotif(ctx, motif, center, 76, 34);
    ctx.globalAlpha = .58;
    drawMotif(ctx, motif, center - 70, 76, 15);
    drawMotif(ctx, motif, center + 70, 76, 15);
  } else {
    const band = strip ? 24 : 45;
    ctx.globalAlpha = .2;
    ctx.fillRect(0, 0, band, height);
    ctx.fillRect(width - band, 0, band, height);
    ctx.globalAlpha = .62;
    for (let step = 41; step < height - 25; step += motif === 'cinema' || motif === 'receipt' ? 45 : 82) {
      if (motif === 'cinema' || motif === 'receipt') {
        ctx.fillRect(band * .28, step, band * .44, 19);
        ctx.fillRect(width - band * .72, step, band * .44, 19);
      } else {
        drawMotif(ctx, motif, band / 2, step, band * .29);
        drawMotif(ctx, motif, width - band / 2, step, band * .29);
      }
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    roundedOutline(ctx, center - 74, 37, 148, 88, 35);
    ctx.stroke();
    drawMotif(ctx, motif, center, 81, 37);
  }

  ctx.globalAlpha = .8;
  ctx.lineWidth = variant === 2 ? 3.5 : 2;
  ctx.strokeRect(x - 6, y - 6, windowWidth + 12, windowHeight + 12);
  ctx.globalAlpha = .65;
  drawMotif(ctx, motif, center, 1456, variant === 0 ? 12 : 17);
  ctx.restore();
  return colors;
}
