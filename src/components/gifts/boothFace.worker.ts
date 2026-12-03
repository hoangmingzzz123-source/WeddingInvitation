/// <reference lib="webworker" />

import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { retouchBoothFaces } from './boothFaceRetouch';

const worker = self as unknown as DedicatedWorkerGlobalScope;
const assets = new URL(`${import.meta.env.BASE_URL}booth-model/0.10.21/`, worker.location.origin);

const landmarker = (async () => {
  if (typeof OffscreenCanvas === 'undefined') return undefined;
  const fileset = await FilesetResolver.forVisionTasks(assets.href.slice(0, -1));
  return FaceLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: new URL('face_landmarker.task', assets).href, delegate: 'CPU' },
    runningMode: 'IMAGE', numFaces: 4,
    minFaceDetectionConfidence: .55, minFacePresenceConfidence: .55,
  });
})().catch(() => undefined);

worker.onmessage = async ({ data }: MessageEvent<ImageData>) => {
  try {
    const detector = await landmarker;
    if (!detector) { worker.postMessage({ unavailable: true }); return; }
    const photo = new OffscreenCanvas(data.width, data.height).getContext('2d', { willReadFrequently: true });
    if (!photo) { worker.postMessage({ unavailable: true }); return; }
    photo.putImageData(data, 0, 0);
    const scale = Math.min(1, 768 / Math.max(data.width, data.height));
    const sample = new OffscreenCanvas(Math.max(1, Math.round(data.width * scale)), Math.max(1, Math.round(data.height * scale)));
    const sampleContext = sample.getContext('2d');
    if (!sampleContext) { worker.postMessage({ unavailable: true }); return; }
    sampleContext.drawImage(photo.canvas, 0, 0, sample.width, sample.height);
    const { faceLandmarks } = detector.detect(sample);
    if (!retouchBoothFaces(photo, faceLandmarks)) { worker.postMessage({}); return; }
    const image = photo.getImageData(0, 0, data.width, data.height);
    worker.postMessage({ image }, [image.data.buffer]);
  } catch {
    worker.postMessage({ unavailable: true });
  }
};
