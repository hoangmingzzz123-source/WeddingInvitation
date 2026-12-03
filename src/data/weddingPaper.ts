export const doodlePaper = {
  paper: '#f5efe6',
  ink: '#4a1c2a',
  edge: '#dfc6a5',
  dots: '#9a7656',
  headline: 'LITTLE NOTES, BIG LOVE',
  subtitle: 'Tụi mình cưới rồi!',
  rings: '/images/releases/signature-v2/doodle-rings.webp',
  toast: '/images/releases/signature-v2/doodle-toast.webp',
} as const;

/** Alternating pen strokes with rounded corners, at the scale of the surface. */
export function wavyPaperPath(width: number, height: number, inset: number, wave: number, amplitude: number) {
  const corner = amplitude * 2;
  const right = width - inset;
  const bottom = height - inset;
  const sides = [
    [inset + corner, inset, right - corner, inset, right, inset, right, inset + corner],
    [right, inset + corner, right, bottom - corner, right, bottom, right - corner, bottom],
    [right - corner, bottom, inset + corner, bottom, inset, bottom, inset, bottom - corner],
    [inset, bottom - corner, inset, inset + corner, inset, inset, inset + corner, inset],
  ];
  return `M${inset + corner},${inset}` + sides.map(([x, y, endX, endY, cornerX, cornerY, nextX, nextY]) => {
    const length = Math.hypot(endX - x, endY - y);
    const steps = 2 * Math.max(1, Math.round(length / wave));
    const dx = (endX - x) / steps;
    const dy = (endY - y) / steps;
    const point = (px: number, py: number) => `${+px.toFixed(2)},${+py.toFixed(2)}`;
    let part = '';
    for (let i = 0; i < steps; i++) {
      const sign = i % 2 ? -1 : 1;
      const mx = x + (i + .5) * dx - sign * amplitude * (endY - y) / length;
      const my = y + (i + .5) * dy + sign * amplitude * (endX - x) / length;
      part += `Q${point(mx, my)} ${point(x + (i + 1) * dx, y + (i + 1) * dy)}`;
    }
    return part + `Q${cornerX},${cornerY} ${nextX},${nextY}`;
  }).join('') + 'Z';
}
