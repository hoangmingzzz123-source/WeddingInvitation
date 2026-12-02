import { useEffect, useRef, type ReactNode } from 'react';
import { boothCaption, boothDimensions, boothFrameSets, drawBoothBackdrop, type BoothFrame, type BoothFrameSet } from './boothFrames';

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
  useEffect(() => {
    const canvas = backdrop.current;
    if (!frame.signature || !canvas) return;
    const context = canvas.getContext('2d', { alpha: false });
    if (context) void drawBoothBackdrop(context, frame);
  }, [frame]);
  const pct = (value: number, total: number) => (value / total * 100) + '%';
  const captionLeft = pct(caption.centerX, size.width);
  return <div className="wm-frame" data-layout={frame.layout}
    style={{ color: frame.ink, backgroundColor: frame.signature?.paper, aspectRatio: `${size.width} / ${size.height}` }}>
    {frame.signature
      ? <canvas key={frame.src + frame.layout + frame.signature.title} className="wm-frame__art" ref={backdrop} role="img" aria-label={frame.signature.title} {...size}/>
      : <img key={frame.src} className="wm-frame__art" src={frame.src} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" {...size}/>}
    {frame.slots.map((slot, index) => <div key={index} className="wm-frame__window" style={{
      left: pct(slot.x, size.width), top: pct(slot.y, size.height),
      width: pct(slot.width, size.width), height: pct(slot.height, size.height),
    }}>{renderSlot(index)}</div>)}
    {(caption.name || caption.date) && <div className="wm-frame__caption">
      {caption.name && <strong style={{ left: captionLeft, top: pct(caption.nameY, size.height), fontSize: `${caption.nameSize / size.width * 100}cqi`, maxWidth: pct(caption.maxWidth, size.width) }}>{caption.name}</strong>}
      {caption.date && <time style={{ left: captionLeft, top: pct(caption.dateY, size.height), fontSize: `${caption.dateSize / size.width * 100}cqi` }}>{caption.date}</time>}
    </div>}
  </div>;
}
