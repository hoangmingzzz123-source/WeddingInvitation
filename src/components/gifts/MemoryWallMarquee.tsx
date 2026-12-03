import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { MemoryPhoto } from './memoriesClient';

export type PhotoRatios = Readonly<Record<string, number>>;
export type PhotoSize = { width: number; height: number };

export function photoSize(ratio: number, height: number, maxWidth: number): PhotoSize {
  const width = Math.min(height * ratio, maxWidth);
  return { width, height: width / ratio };
}

export function photoLabel(photo: MemoryPhoto) {
  const author = photo.name === 'Khách mời' ? '' : photo.name;
  return { author, caption: photo.caption };
}

type CardProps = {
  photo: MemoryPhoto;
  size: PhotoSize;
  order: number;
  onOpen: (id: string) => void;
  onRatio: (id: string, ratio: number) => void;
  eager?: boolean;
  spotlight?: boolean;
};

export function MemoryWallCard({ photo, size, order, onOpen, onRatio, eager, spotlight }: CardProps) {
  const { author, caption } = photoLabel(photo);
  const angle = [-2, 1.1, -.7, 1.9, -.9][order % 5];
  return <figure className="wm-wallboard__photo" data-spotlight={spotlight || undefined}
    style={{ width: size.width, height: size.height, '--wall-tilt': angle + 'deg', '--wall-rise': Math.abs(angle) * (order % 2 ? 4 : -3) + 'px' } as CSSProperties}>
    <button type="button" onClick={() => onOpen(photo.id)} aria-label={author ? `Mở ảnh của ${author}` : 'Mở ảnh kỷ niệm'}>
      <img src={photo.url} alt={caption || (author ? `Ảnh của ${author}` : 'Ảnh kỷ niệm ngày cưới')}
        loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={event => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          if (naturalWidth && naturalHeight) onRatio(photo.id, naturalWidth / naturalHeight);
        }}/>
    </button>
    {(author || caption) && <figcaption title={[author, caption].filter(Boolean).join(' · ')}>
      {author && <strong>{author}</strong>}{caption && <span>{caption}</span>}
    </figcaption>}
  </figure>;
}

type LaneItem = { photo: MemoryPhoto; key: number };
type LaneProps = {
  photos: MemoryPhoto[];
  available: Set<string>;
  ratios: PhotoRatios;
  width: number;
  height: number;
  cap: number;
  gap: number;
  reverse?: boolean;
  priorityId?: string;
  paused: boolean;
  onOpen: CardProps['onOpen'];
  onRatio: CardProps['onRatio'];
};

// Move a single composited layer. Recycle a card only once its trailing edge is
// outside the lane, and carry the fractional offset into the next frame.
export function MemoryWallLane({ photos, available, ratios, width, height, cap, gap, reverse = false, priorityId, paused, onOpen, onRatio }: LaneProps) {
  const [items, setItems] = useState<LaneItem[]>(() => photos.slice(0, cap).map((photo, key) => ({ photo, key })));
  const [interacting, setInteracting] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const serial = useRef(items.length);
  const cursor = useRef(items.at(-1)?.photo.id);
  const waiting = useRef(false);
  const promoted = useRef<string | undefined>(undefined);
  const cardSize = (photo: MemoryPhoto) => photoSize(ratios[photo.id] ?? .72, height, width * .66);
  const distance = items.length ? cardSize(items[0].photo).width + gap : 0;
  const direction = reverse ? 1 : -1;

  useLayoutEffect(() => {
    waiting.current = false;
    if (track.current) track.current.style.transform = `translate3d(${offset.current * direction}px,0,0)`;
  }, [items, direction]);

  useLayoutEffect(() => {
    if (items.length >= cap || items.length >= photos.length) return;
    const present = new Set(items.map(item => item.photo.id));
    const extra = photos.filter(photo => !present.has(photo.id)).slice(0, cap - items.length);
    if (extra.length) {
      cursor.current = extra.at(-1)?.id;
      setItems([...items, ...extra.map(photo => ({ photo, key: serial.current++ }))]);
    }
  }, [cap, items, photos]);

  useLayoutEffect(() => {
    if (paused || interacting || !photos.length || !distance) return;
    let previous: number | undefined;
    let frame: number;
    function step(now: number) {
      if (previous !== undefined && !waiting.current && track.current) {
        offset.current += Math.min(48, now - previous) * (reverse ? .020 : .024);
        track.current.style.transform = `translate3d(${offset.current * direction}px,0,0)`;
        if (offset.current >= distance) {
          offset.current -= distance;
          waiting.current = true;
          const start = photos.findIndex(photo => photo.id === cursor.current);
          const visible = new Set(items.slice(1).map(item => item.photo.id));
          const priority = priorityId && promoted.current !== priorityId && !visible.has(priorityId)
            ? photos.find(photo => photo.id === priorityId) : undefined;
          const next = priority ?? Array.from({ length: photos.length }, (_, i) => photos[(start + 1 + i) % photos.length])
            .find(photo => !visible.has(photo.id)) ?? photos[(start + 1) % photos.length];
          if (priority) promoted.current = priority.id;
          cursor.current = next.id;
          setItems([...items.slice(1), { photo: next, key: serial.current++ }]);
        }
      }
      previous = now;
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [direction, distance, interacting, items, paused, photos, priorityId, reverse]);

  return <div className="wm-wall-lane" data-direction={reverse ? 'right' : 'left'} style={{ height: height + 26 }}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setInteracting(true); }}
    onPointerLeave={() => setInteracting(false)}
    onFocus={event => { if (event.target.matches(':focus-visible')) setInteracting(true); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
    <div className="wm-wall-lane__track" ref={track} style={{ gap }}>
      {items.map(item => {
        const size = cardSize(item.photo);
        return <div className="wm-wall-lane__item" style={size} key={item.key}>
          {available.has(item.photo.id) && <MemoryWallCard photo={item.photo} size={size} order={item.key} onOpen={onOpen} onRatio={onRatio}/>}
        </div>;
      })}
    </div>
  </div>;
}
