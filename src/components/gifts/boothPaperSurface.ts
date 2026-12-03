import type { BoothSurface } from './boothStationery';

type Paper = { paper: string; support: string; accent: string; surface: BoothSurface };

export function drawPaperSurface(ctx: CanvasRenderingContext2D, { paper, support, accent, surface }: Paper, width: number, height: number) {
  const center = width / 2;
  const gutter = width < 700 ? 46 : 78;
  const footerY = 1205;
  ctx.save();
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  const tint = ctx.createLinearGradient(0, 0, width * .88, height);
  tint.addColorStop(0, support);
  tint.addColorStop(.27, paper);
  tint.addColorStop(.71, paper);
  tint.addColorStop(1, support);
  ctx.globalAlpha = .46;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = support;
  ctx.fillStyle = support;
  ctx.lineWidth = 2;
  ctx.globalAlpha = .37;
  switch (surface) {
    case 'garden':
    case 'watercolor':
    case 'pressed':
    case 'pearl':
      // Soft local washes preserve a quiet center for the caption.
      for (const [x, y, r] of [[gutter / 2, 160, width * .41], [width - gutter / 2, height - 112, width * .36], [width, 584, width * .19]]) {
        const wash = ctx.createRadialGradient(x, y, 1, x, y, r);
        wash.addColorStop(0, surface === 'watercolor' ? accent : support);
        wash.addColorStop(1, 'transparent');
        ctx.fillStyle = wash;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      if (surface === 'pearl' || surface === 'pressed') {
        ctx.beginPath();
        ctx.moveTo(width * .54, 0);
        ctx.bezierCurveTo(width * .93, 245, width * .55, 842, width, 1135);
        ctx.lineTo(width, 0);
        ctx.fillStyle = support;
        ctx.globalAlpha = .19;
        ctx.fill();
      }
      break;

    case 'silk':
    case 'chrome':
    case 'gold': {
      const shine = ctx.createLinearGradient(0, height * .26, width, height * .62);
      shine.addColorStop(0, support);
      shine.addColorStop(.28, paper);
      shine.addColorStop(.42, accent);
      shine.addColorStop(.49, paper);
      shine.addColorStop(.67, paper);
      shine.addColorStop(.83, support);
      shine.addColorStop(1, paper);
      ctx.fillStyle = shine;
      ctx.globalAlpha = surface === 'chrome' ? .36 : .26;
      ctx.fillRect(0, 0, width, height);
      if (surface === 'silk') {
        ctx.beginPath();
        ctx.moveTo(0, 136);
        ctx.bezierCurveTo(width * .44, 77, width * .68, 196, width, 122);
        ctx.moveTo(0, 1408);
        ctx.bezierCurveTo(width * .22, 1475, width * .74, 1415, width, 1500);
        ctx.stroke();
      }
      break;
    }

    case 'curtain':
    case 'spotlight':
    case 'film': {
      const lighting = ctx.createRadialGradient(center, 103, 6, center, 370, width * .60);
      lighting.addColorStop(0, support);
      lighting.addColorStop(1, 'transparent');
      ctx.globalAlpha = surface === 'film' ? .23 : .63;
      ctx.fillStyle = lighting;
      ctx.fillRect(0, 0, width, height);
      if (surface === 'curtain') {
        for (const edge of [0, width - gutter]) {
          const pleat = ctx.createLinearGradient(edge, 0, edge + gutter / 3, 0);
          pleat.addColorStop(0, paper);
          pleat.addColorStop(.58, support);
          pleat.addColorStop(1, paper);
          ctx.globalAlpha = .55;
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.translate(i * gutter / 3, 0);
            ctx.fillStyle = pleat;
            ctx.fillRect(edge, 0, gutter / 3, height);
            ctx.restore();
          }
        }
      }
      break;
    }

    case 'brocade':
    case 'porcelain':
    case 'linen':
    case 'blueprint': {
      const border = surface === 'porcelain' || surface === 'brocade';
      const step = border ? 32 : surface === 'linen' ? 12 : 38;
      ctx.globalAlpha = surface === 'linen' ? .19 : .43;
      ctx.beginPath();
      for (let x = 11; x < width; x += step) {
        if (x < gutter || x > width - gutter) {
          ctx.moveTo(x, 6);
          ctx.lineTo(x, height - 6);
        }
        for (let y = 13; y < height; y += step) {
          const verticalEdge = x < gutter || x > width - gutter;
          if (!verticalEdge && y > 66 && y < height - 57) continue;
          if (surface === 'brocade' || surface === 'porcelain') {
            const r = surface === 'porcelain' ? 6 : 10;
            ctx.moveTo(x - r, y);
            ctx.quadraticCurveTo(x - r * .2, y - r, x, y);
            ctx.quadraticCurveTo(x + r * .2, y + r, x + r, y);
            ctx.moveTo(x, y - r);
            ctx.quadraticCurveTo(x + r, y - r * .2, x, y);
            ctx.quadraticCurveTo(x - r, y + r * .2, x, y + r);
          } else {
            ctx.moveTo(x - step / 2, y);
            ctx.lineTo(x + step / 2, y);
          }
        }
      }
      ctx.stroke();
      break;
    }

    case 'cosmic':
    case 'disco': {
      ctx.strokeStyle = accent;
      for (let i = 0; i < 40; i++) {
        const x = (i * 89 + 137) % width;
        const y = (i * 137 + 51) % height;
        if (x > gutter && x < width - gutter && y > 56 && y < height - 62) continue;
        const size = i % 4 === 0 ? 7 : 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x, y + size);
        ctx.moveTo(x - size, y);
        ctx.lineTo(x + size, y);
        ctx.stroke();
      }
      if (surface === 'disco') {
        for (let radius = 25; radius < width * .37; radius += 14) {
          ctx.beginPath();
          ctx.arc(width - 30, 1508, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }

    case 'letter':
    case 'parchment':
    case 'scrapbook': {
      ctx.beginPath();
      ctx.moveTo(0, footerY);
      ctx.lineTo(width * .43, height);
      ctx.lineTo(0, height);
      ctx.fill();
      ctx.globalAlpha = .23;
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width * .66, 0);
      ctx.lineTo(width, 221);
      ctx.fill();
      if (surface === 'scrapbook') {
        ctx.globalAlpha = .53;
        for (const x of [gutter * .57, width - gutter * .57]) {
          ctx.beginPath();
          for (let y = 188; y < footerY; y += 52) {
            ctx.moveTo(x + 3, y);
            ctx.arc(x, y, 3, 0, Math.PI * 2);
          }
          ctx.stroke();
        }
      }
      break;
    }

    case 'map':
    case 'postcard':
    case 'sunset': {
      ctx.globalAlpha = .46;
      ctx.setLineDash(surface === 'map' ? [7, 8] : []);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 32 + i * 9);
        ctx.bezierCurveTo(width * .20, -15 + i * 11, width * .22, 68 + i * 9, width * .48, 29 + i * 8);
        ctx.moveTo(width, height - 63 + i * 10);
        ctx.bezierCurveTo(width * .77, height - 81 + i * 12, width * .78, height - 6 + i * 9, width * .54, height - 26 + i * 9);
        ctx.stroke();
      }
      if (surface === 'sunset') {
        const horizon = ctx.createLinearGradient(0, footerY, 0, height);
        horizon.addColorStop(0, 'transparent');
        horizon.addColorStop(1, support);
        ctx.fillStyle = horizon;
        ctx.fillRect(0, footerY, width, height - footerY);
      }
      break;
    }

    case 'newsprint':
    case 'magazine':
    case 'thermal':
    case 'ivory':
      ctx.globalAlpha = surface === 'ivory' ? .24 : .47;
      ctx.beginPath();
      for (const y of [57, 126, 1448, 1455]) {
        ctx.moveTo(gutter, y);
        ctx.lineTo(width - gutter, y);
      }
      if (surface === 'newsprint' || surface === 'magazine') {
        ctx.moveTo(center, 160);
        ctx.lineTo(center, 1195);
      }
      if (surface === 'newsprint' || surface === 'thermal') ctx.setLineDash([surface === 'thermal' ? 3 : 10, 7]);
      ctx.stroke();
      break;
  }
  ctx.restore();
}
