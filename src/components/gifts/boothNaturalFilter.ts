const contrast = .86;
const brightness = 1.075;
const saturation = 1.055;

// The preview runs as a CSS effect on the existing video. Use its same linear
// color operations once per snapshot so exporting also works on browsers
// without CanvasRenderingContext2D.filter.
export const naturalBoothPreview = `contrast(${contrast}) brightness(${brightness}) saturate(${saturation})`;

const tone = Float32Array.from({ length: 256 }, (_, value) =>
  ((value - 127.5) * contrast + 127.5) * brightness);

export function applyBoothNaturalFilter(pixels: Uint8ClampedArray) {
  for (let i = 0; i < pixels.length; i += 4) {
    const red = tone[pixels[i]];
    const green = tone[pixels[i + 1]];
    const blue = tone[pixels[i + 2]];
    const luminance = .213 * red + .715 * green + .072 * blue;
    pixels[i] = luminance + saturation * (red - luminance);
    pixels[i + 1] = luminance + saturation * (green - luminance);
    pixels[i + 2] = luminance + saturation * (blue - luminance);
  }
}
