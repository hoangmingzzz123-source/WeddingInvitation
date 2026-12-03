import { useEffect, useRef, type ReactNode } from 'react';
import { boothCaption, boothDimensions, boothFrameSets, drawBoothBackdrop, drawBoothSignatureFront, type BoothFrame, type BoothFrameSet } from './boothFrames';
import { signatureRadius } from './boothSignature';

export function BoothFrameSetPicker({ selected, onChange, disabled }: {
  selected: BoothFrameSet; onChange: (set: BoothFrameSet) => void; disabled?: boolean;
}) {
  return <div className="wg-actions wm-frame-sets" role="group" aria-label="Chọn bộ khung Photo Booth">
    {(Object.keys(boothFrameSets) as BoothFrameSet[]).map(set =>
      <button key={set} type="button" aria-pressed={selected === set} onClick={() => onChange(set)} disabled={disabled}>
        {boothFrameSets[set]}
      </button>)}
  </div>;
}

export function BoothFramePreview({ frame, names, date, renderSlot, lazy = false }: {
  frame: BoothFrame; names: string[]; date: string; lazy?: boolean;
  renderSlot: (index: number) => ReactNode;
}) {
  const size = boothDimensions(frame.layout);
  const caption = boothCaption(frame, names, date);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const radius = signatureRadius(frame);
  useEffect(() => {
    const canvas = backdrop.current;
    if (!frame.signature || !canvas) return;
    const context = canvas.getContext('2d', { alpha: false });
    if (context) void drawBoothBackdrop(context, frame);
  }, [frame]);
  useEffect(() => {
    const context = overlay.current?.getContext('2d');
    if (!frame.signature || !context) return;
    let current = true;
    context.clearRect(0, 0, size.width, size.height);
    void drawBoothSignatureFront(context, frame, names, date, () => current);
    return () => { current = false; };
  }, [frame, names, date, size.width, size.height]);
  const pct = (value: number, total: number) => (value / total * 100) + '%';
  const captionLeft = pct(caption.centerX, size.width);
  return <div className="wm-frame" data-layout={frame.layout}
    style={{ color: frame.ink, backgroundColor: frame.signature?.paper, aspectRatio: `${size.width} / ${size.height}` }}>
    {frame.signature
      ? <canvas className="wm-frame__art" ref={backdrop} aria-hidden="true" {...size}/>
      : <img key={frame.src} className="wm-frame__art" src={frame.src} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" {...size}/>}
    {frame.slots.map((slot, index) => <div key={index} className="wm-frame__window" style={{
      left: pct(slot.x, size.width), top: pct(slot.y, size.height),
      width: pct(slot.width, size.width), height: pct(slot.height, size.height), borderRadius: `${radius / size.width * 100}cqi`,
    }}>{renderSlot(index)}</div>)}
    {frame.signature && <>
      <canvas className="wm-frame__art wm-frame__ornaments" ref={overlay} aria-hidden="true" {...size}/>
      <span className="wm-frame__accessible">{[frame.signature.headline, caption.name, frame.signature.subtitle, caption.date].filter(Boolean).join(' — ')}</span>
    </>}
    {!frame.signature && (caption.name || caption.date) && <div className="wm-frame__caption">
      {caption.name && <strong style={{ left: captionLeft, top: pct(caption.nameY, size.height), fontSize: `${caption.nameSize / size.width * 100}cqi`, maxWidth: pct(caption.maxWidth, size.width) }}>{caption.name}</strong>}
      {caption.date && <time style={{ left: captionLeft, top: pct(caption.dateY, size.height), fontSize: `${caption.dateSize / size.width * 100}cqi` }}>{caption.date}</time>}
    </div>}
  </div>;
}
