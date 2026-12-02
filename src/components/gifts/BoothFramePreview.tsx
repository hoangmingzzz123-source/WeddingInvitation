import type { ReactNode } from 'react';
import { boothFrames, boothSize, boothSlots, frameImage, type BoothFrame, type BoothLayout } from './boothFrames';
import { weddingDateText } from './giftClient';

export function BoothFramePreview({ frame, layout = 'single', names, date, renderSlot, lazy = false }: {
  frame: BoothFrame; layout?: BoothLayout; names: string[]; date: string;
  renderSlot: (index: number) => ReactNode; lazy?: boolean;
}) {
  const config = boothFrames[frame];
  const [left, top, width, height] = config.window;
  const pct = (value: number, total: number) => (value / total * 100) + '%';
  return <div className="wm-frame" style={{ color: config.color, fontFamily: config.font }}>
    <img className="wm-frame__art" src={frameImage(frame)} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" width={1200} height={1500}/>
    <div className="wm-frame__mat" style={{
      left: pct(left, boothSize.width), top: pct(top, boothSize.height),
      width: pct(width, boothSize.width), height: pct(height, boothSize.height),
    }}/>
    {boothSlots(frame, layout).map((slot, index) => <div key={index} className="wm-frame__window" style={{
      left: pct(slot.x, boothSize.width), top: pct(slot.y, boothSize.height),
      width: pct(slot.width, boothSize.width), height: pct(slot.height, boothSize.height),
    }}>{renderSlot(index)}</div>)}
    <div className="wm-frame__names"><strong>{names.join(' & ')}</strong>{date && <time>{weddingDateText(date)}</time>}</div>
  </div>;
}
