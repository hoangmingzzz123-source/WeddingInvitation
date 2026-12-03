import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const directory = new URL('../public/booth-model/0.10.21/', import.meta.url);
const wasm = new URL('./wasm/', import.meta.resolve('@mediapipe/tasks-vision'));
const model = new URL('face_landmarker.task', directory);
const checksum = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff';
const valid = bytes => createHash('sha256').update(bytes).digest('hex') === checksum;

await mkdir(directory, { recursive: true });
if (!valid(await readFile(model).catch(() => Buffer.alloc(0)))) {
  const response = await fetch('https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', {
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`Could not download the MediaPipe model (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!valid(bytes)) throw new Error('MediaPipe model checksum mismatch');
  await writeFile(model, bytes);
}
for (const name of ['vision_wasm_internal', 'vision_wasm_nosimd_internal']) {
  for (const extension of ['js', 'wasm']) {
    const entry = `${name}.${extension}`;
    await copyFile(new URL(entry, wasm), new URL(entry, directory));
  }
}
