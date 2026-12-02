import type { ReactNode } from 'react';
import { boothCaption, boothDimensions, boothFrames, boothSlots, boothWindow, frameImage, type BoothFrame, type BoothLayout } from './boothFrames';

export function BoothFramePreview({ frame, layout = 'single', names, date, renderSlot, lazy = false }: {
  frame: BoothFrame; layout?: BoothLayout; names: string[]; date: string;
  renderSlot: (index: number) => ReactNode; lazy?: boolean;
}) {
  const config = boothFrames[frame];
  const size = boothDimensions(layout);
  const caption = boothCaption(frame, layout, names, date);
  const { x, y, width, height } = boothWindow(frame, layout);
  const pct = (value: number, total: number) => (value / total * 100) + '%';
  const captionLeft = pct(caption.centerX, size.width);
  return <div className="wm-frame" data-layout={layout} style={{ color: config.color, aspectRatio: `${size.width} / ${size.height}` }}>
    <img className="wm-frame__art" src={frameImage(frame)} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" {...size}/>
    <div className="wm-frame__mat" style={{
      left: pct(x, size.width), top: pct(y, size.height),
      width: pct(width, size.width), height: pct(height, size.height),
    }}/>
    {boothSlots(frame, layout).map((slot, index) => <div key={index} className="wm-frame__window" style={{
      left: pct(slot.x, size.width), top: pct(slot.y, size.height),
      width: pct(slot.width, size.width), height: pct(slot.height, size.height),
    }}>{renderSlot(index)}</div>)}
    <div className="wm-frame__caption">
      <strong style={{ left: captionLeft, top: pct(caption.nameY, size.height), fontSize: `${caption.nameSize / size.width * 100}cqi`, maxWidth: pct(caption.maxWidth, size.width) }}>{caption.name}</strong>
      {caption.date && <time style={{ left: captionLeft, top: pct(caption.dateY, size.height), fontSize: `${caption.dateSize / size.width * 100}cqi` }}>{caption.date}</time>}
    </div>
  </div>;
}
