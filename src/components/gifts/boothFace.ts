function startWorker() {
  if (!import.meta.env.DEV) return new Worker(new URL('./boothFace.worker.ts', import.meta.url));

  // Vite serves ES imports in development, while the MediaPipe loader needs
  // importScripts in a classic worker. Load the development module from it.
  const entry = new URL(`${import.meta.env.BASE_URL}src/components/gifts/boothFace.worker.ts`, location.origin);
  const bootstrap = new Blob([`
    const ready = import(${JSON.stringify(entry.href)});
    const load = event => ready.then(() => self.onmessage(event)).catch(() => self.postMessage({ unavailable: true }));
    self.onmessage = load;
  `], { type: 'application/javascript' });
  const url = URL.createObjectURL(bootstrap);
  try { return new Worker(url); }
  finally { URL.revokeObjectURL(url); }
}

export function createBoothFaceSession() {
  const worker = startWorker();
  let closed = false;
  let complete: ((image?: ImageData) => void) | undefined;

  function close() {
    if (closed) return;
    closed = true;
    worker.terminate();
    complete?.();
  }

  worker.onmessage = ({ data }: MessageEvent<{ image?: ImageData; unavailable?: boolean }>) => {
    if (data.unavailable) close();
    else complete?.(data.image);
  };
  worker.onerror = close;
  worker.onmessageerror = close;

  async function retouch(canvas: HTMLCanvasElement) {
    if (closed || complete) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const snapshot = context.getImageData(0, 0, canvas.width, canvas.height);
    const image = await new Promise<ImageData | undefined>(resolve => {
      const deadline = window.setTimeout(close, 12_000);
      complete = value => {
        window.clearTimeout(deadline);
        complete = undefined;
        resolve(value);
      };
      try { worker.postMessage(snapshot, [snapshot.data.buffer]); }
      catch { close(); }
    });
    if (image && !closed) context.putImageData(image, 0, 0);
  }

  return { close, retouch };
}
