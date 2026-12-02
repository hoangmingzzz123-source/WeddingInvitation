import { useEffect, useRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { boothArtworkColors, drawBoothArtwork } from './boothArtwork';
import { boothCaption, boothDimensions, boothSlots, boothWindow, type BoothFrame, type BoothLayout } from './boothFrames';

export function BoothFramePreview({ frame, layout = 'single', names = [], date = '', renderSlot, miniature = false }: {
  frame: BoothFrame; layout?: BoothLayout; names?: string[]; date?: string;
  renderSlot?: (index: number) => ReactNode; miniature?: boolean;
}) {
  const art = useRef<HTMLCanvasElement>(null);
  const size = boothDimensions(layout);
  const caption = boothCaption(frame, layout, names, date);
  const opening = boothWindow(frame, layout);
  const { x, y, width, height } = opening;
  const colors = boothArtworkColors(frame);
  const heightPx = miniature ? 240 : 900;
  const widthPx = Math.round(heightPx / size.height * size.width);
  useEffect(() => {
    const context = art.current?.getContext('2d', { alpha: false });
    if (!context) return;
    context.setTransform(widthPx / size.width, 0, 0, heightPx / size.height, 0, 0);
    drawBoothArtwork(context, size, opening, frame);
  }, [frame, layout, widthPx, heightPx]);

  const pct = (value: number, total: number) => (value / total * 100) + '%';
  const captionLeft = pct(caption.centerX, size.width);
  return <div className="wm-frame" data-layout={layout}
    style={{ backgroundColor: colors.base, color: colors.type, aspectRatio: `${size.width} / ${size.height}` }}>
    <canvas className="wm-frame__art" width={widthPx} height={heightPx} ref={art} aria-hidden="true"/>
    <div className="wm-frame__mat" style={{
      left: pct(x, size.width), top: pct(y, size.height),
      width: pct(width, size.width), height: pct(height, size.height), backgroundColor: colors.mat,
    }}/>
    {boothSlots(frame, layout).map((slot, index) => <div key={index} className="wm-frame__window" style={{
      left: pct(slot.x, size.width), top: pct(slot.y, size.height),
      width: pct(slot.width, size.width), height: pct(slot.height, size.height),
    }}>{renderSlot?.(index)}</div>)}
    {(caption.name || caption.date) && <div className="wm-frame__caption">
      {caption.name && <strong style={{ left: captionLeft, top: pct(caption.nameY, size.height), fontSize: `${caption.nameSize / size.width * 100}cqi`, maxWidth: pct(caption.maxWidth, size.width) }}>{caption.name}</strong>}
      {caption.date && <time style={{ left: captionLeft, top: pct(caption.dateY, size.height), fontSize: `${caption.dateSize / size.width * 100}cqi` }}>{caption.date}</time>}
    </div>}
  </div>;
}

export function BoothFramePicker({ frames, layout, selected, onSelect, disabled = false, compact = false }: {
  frames: BoothFrame[]; layout: BoothLayout; selected: BoothFrame['variant'];
  onSelect: (variant: BoothFrame['variant']) => void; disabled?: boolean; compact?: boolean;
}) {
  return <div className={compact ? 'wm-frame-picker wm-frame-picker--compact' : 'wm-frame-picker'}
    role="group" aria-label="Chọn mẫu khung Photo Booth">
    {frames.map(frame => {
      const active = frame.variant === selected;
      const { base, metal } = boothArtworkColors(frame);
      return <button key={frame.variant} type="button" aria-pressed={active} onClick={() => onSelect(frame.variant)} disabled={disabled}>
        <span className="wm-frame-picker__sample" aria-hidden="true">
          {compact ? <span className="wm-frame-picker__swatch" style={{ backgroundColor: base, borderColor: metal }}/>
            : <BoothFramePreview frame={frame} layout={layout} miniature/>}
          {active && <Check size={14} aria-hidden="true"/>}
        </span>
        <span>{frame.label}</span>
      </button>;
    })}
  </div>;
}
