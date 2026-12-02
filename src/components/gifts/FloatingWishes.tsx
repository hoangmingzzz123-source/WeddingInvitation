import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { GiftWish } from '../../data/weddingGifts';
import { reconcileWishQueue, takeNextWish, wishLaneCount, type WishQueue } from './liveWishQueue';

const stickers = ['♥', '✦', '❀', '✧'];

interface Flight {
  key: number;
  wish: GiftWish;
  lane: number;
  endsAt: number;
  duration: number;
  sway: number;
  size: number;
  sticker: string;
  isNew: boolean;
}

function WishBubble({ flight, height }: { flight: Flight; height: number }) {
  const content = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    const node = content.current;
    if (!node) return;
    const measure = () => setContentHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, (height - 14) / Math.max(1, contentHeight));
  return <div className="wg-flight" style={{
    '--wg-flight-time': `${flight.duration}ms`,
    '--wg-sway-time': `${flight.sway}ms`,
    '--wg-size': `${flight.size}%`,
    '--wg-fit': scale,
    height: contentHeight ? contentHeight * scale : undefined,
  } as CSSProperties}>
    <div className="wg-flight__sway">
      <div className="wg-flight__fit" ref={content}>
        <article className={flight.isNew ? 'wg-flight__card wg-flight__card--new' : 'wg-flight__card'}>
          <strong><span aria-hidden="true">{flight.sticker}</span>{flight.wish.name}</strong>
          <p>{flight.wish.message.replace(/\s+/g, ' ').trim()}</p>
        </article>
      </div>
    </div>
  </div>;
}

export function FloatingWishes({ wishes, maxVisible, intervalSeconds, paused, compact = false }: {
  wishes: GiftWish[];
  maxVisible: number;
  intervalSeconds: number;
  paused: boolean;
  compact?: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef({ time: 0, next: 0, serial: 0, flights: [] as Flight[], queue: null as WishQueue | null });
  const [flights, setFlights] = useState<Flight[]>([]);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const [inView, setInView] = useState(!compact);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const laneCount = wishLaneCount(width, compact);
  const limit = Math.min(laneCount, maxVisible);
  const active = inView && pageVisible && !paused && height > 20;

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const resize = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    resize.observe(node);
    if (!compact) return () => resize.disconnect();
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    visibility.observe(node);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, [compact]);

  useEffect(() => {
    const sync = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  useEffect(() => {
    const state = clock.current;
    state.queue = reconcileWishQueue(state.queue, wishes);
    if (state.queue.priority.length) state.next = Math.min(state.next, state.time + 250);
    const next = state.flights.filter(flight => state.queue?.wishes.has(flight.wish.id) && flight.lane < laneCount);
    if (next.length !== state.flights.length) {
      state.flights = next;
      setFlights(next);
    }
  }, [wishes, laneCount]);

  useEffect(() => {
    if (!active || !wishes.length) return;
    const state = clock.current;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      state.time += now - last;
      last = now;
      const next = state.flights.filter(flight => flight.endsAt > state.time);
      if (state.queue && next.length < limit && state.next <= state.time) {
        const result = takeNextWish(state.queue, new Set(next.map(flight => flight.wish.id)), state.serial % 3 !== 2);
        if (result) {
          const free = Array.from({ length: laneCount }, (_, lane) => lane).filter(lane => !next.some(flight => flight.lane === lane));
          const duration = 12_000 + Math.random() * 6_000;
          next.push({
            ...result,
            key: ++state.serial,
            lane: free[Math.floor(Math.random() * free.length)],
            endsAt: state.time + duration,
            duration,
            sway: 2300 + Math.random() * 2100,
            size: 88 + Math.random() * 12,
            sticker: stickers[Math.floor(Math.random() * stickers.length)],
          });
          state.next = state.time + Math.max(850, intervalSeconds * 1000 / limit) * (0.82 + Math.random() * 0.36);
        }
      }
      if (next.length !== state.flights.length || next.some((flight, index) => flight !== state.flights[index])) {
        state.flights = next;
        setFlights(next);
      }
    };
    tick();
    const timer = window.setInterval(tick, 140);
    return () => window.clearInterval(timer);
  }, [active, wishes.length, intervalSeconds, laneCount, limit]);

  const wings = laneCount > 1 && !compact;
  const gap = wings ? ' minmax(24%, 1fr) ' : ' ';
  const tracks = wings
    ? [`repeat(${laneCount / 2}, minmax(0, 1fr))`, `repeat(${laneCount / 2}, minmax(0, 1fr))`].join(gap)
    : `repeat(${laneCount}, minmax(0, 1fr))`;
  return <div ref={stage} className={`wg-flight-stage${active ? '' : ' wg-flight-stage--still'}${compact ? ' wg-flight-stage--compact' : ''}`}
    aria-label={compact ? 'Lời chúc minh họa' : 'Lời chúc đã duyệt'}
    style={{ gridTemplateColumns: tracks, '--wg-flight-height': `${height}px` } as CSSProperties}>
    {flights.filter(flight => flight.lane < laneCount).map(flight =>
      <div className="wg-flight-lane" key={flight.key}
        style={{ gridColumn: flight.lane + 1 + Number(wings && flight.lane >= laneCount / 2) }}>
        <WishBubble flight={flight} height={height}/>
      </div>
    )}
    {!wishes.length && !compact && <p className="wg-board__empty">Quét QR để gửi lời chúc đầu tiên.</p>}
  </div>;
}
