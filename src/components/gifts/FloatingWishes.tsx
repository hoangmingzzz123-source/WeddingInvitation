import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { GiftWish } from '../../data/weddingGifts';
import { openWishSpace, reconcileWishQueue, takeNextWish, wishLayout, type WishQueue, type WishSpace } from './liveWishQueue';

const stickers = ['♥', '✦', '❀', '✧'];
const droplets = ['pearl', 'dew', 'glint', 'rose', 'shine', 'mist'];

function needsReadingRoom(wish: GiftWish) {
  return wish.message.length > 125 || wish.name.length > 34;
}

interface Flight extends WishSpace {
  key: number;
  wish: GiftWish;
  endsAt: number;
  duration: number;
  sideways: [number, number, number, number, number];
  startAt: number;
  riseBy: number;
  tint: number;
  sticker: string;
  isNew: boolean;
}

function WishBubble({ flight, height }: { flight: Flight; height: number }) {
  const content = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const message = flight.wish.message.replace(/\s+/g, ' ').trim();
  const shape = message.length <= 85 ? 'round' : message.length <= 175 ? 'oval' : 'full';

  useEffect(() => {
    const node = content.current;
    if (!node) return;
    const measure = () => setContentHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, (height - 42) / Math.max(1, contentHeight));
  const fittedHeight = contentHeight * Math.max(0, scale);
  const clearance = Math.max(0, height - fittedHeight - 38);
  const rise = clearance * flight.riseBy;
  const lift = clearance * flight.startAt;
  return <div className={`wg-flight wg-flight--${shape}`} style={{
    '--wg-flight-time': `${flight.duration}ms`,
    '--wg-rise': `${rise}px`,
    '--wg-lift': `${lift}px`,
    '--wg-x-start': flight.sideways[0],
    '--wg-x-first': flight.sideways[1],
    '--wg-x-mid': flight.sideways[2],
    '--wg-x-last': flight.sideways[3],
    '--wg-x-end': flight.sideways[4],
    '--wg-fit': Math.max(0, scale),
    height: fittedHeight,
    visibility: contentHeight ? undefined : 'hidden',
  } as CSSProperties}>
    <div className="wg-flight__fit" ref={content}>
      <article className={`wg-flight__card${flight.isNew ? ' wg-flight__card--new' : ''}`} data-tint={flight.tint}>
        <strong><span aria-hidden="true">{flight.sticker}</span>{flight.wish.name}</strong>
        <p>{message}</p>
      </article>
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
  const { across, bands } = wishLayout(width, height, compact);
  const limit = Math.min(8, across * bands, maxVisible);
  const active = inView && pageVisible && !paused && height > 42;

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
    const next = state.flights.filter(flight => state.queue?.wishes.has(flight.wish.id)).slice(0, limit);
    if (next.length !== state.flights.length) {
      state.flights = next;
      setFlights(next);
    }
  }, [wishes, limit]);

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
        let space: WishSpace | undefined;
        const result = takeNextWish(state.queue, new Set(next.map(flight => flight.wish.id)), state.serial % 3 !== 2, wish => {
          space = openWishSpace(across, bands, next, needsReadingRoom(wish));
          return Boolean(space);
        });
        if (result && space) {
          const readingTime = result.wish.message.trim().length * 25;
          const duration = Math.min(28_000, 13_500 + readingTime + Math.random() * 2500);
          const direction = Math.random() < .5 ? -1 : 1;
          const drift = () => .35 + Math.random() * .65;
          const startAt = Math.random() * .22;
          next.push({
            ...result,
            ...space,
            key: ++state.serial,
            endsAt: state.time + duration,
            duration,
            sideways: [-direction * drift(), direction * drift(), direction * Math.random() * .3, -direction * drift(), direction * drift()],
            startAt,
            riseBy: .72 - startAt + Math.random() * .28,
            tint: Math.floor(Math.random() * 3),
            sticker: stickers[Math.floor(Math.random() * stickers.length)],
          });
          state.next = state.time + Math.max(900, intervalSeconds * 1000 / limit) * (0.9 + Math.random() * 0.2);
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
  }, [active, wishes.length, intervalSeconds, across, bands, limit]);

  const stageClass = [
    'wg-flight-stage',
    active ? '' : 'wg-flight-stage--still',
    compact ? 'wg-flight-stage--compact' : '',
  ].filter(Boolean).join(' ');
  return <div ref={stage} className={stageClass}
    aria-label={compact ? 'Lời chúc minh họa' : 'Lời chúc đã duyệt'}>
    {wishes.length > 0 && <div className="wg-flight-shimmer" aria-hidden="true">
      {droplets.map(droplet => <span key={droplet} className={`wg-flight-droplet wg-flight-droplet--${droplet}`}/>)}
    </div>}
    {flights.map(flight => {
      const maximumDrift = needsReadingRoom(flight.wish) ? (across === 1 ? 9 : 21) : 55;
      const drift = Math.min(maximumDrift, Math.max(8, (width * flight.width - 195) / 3));
      return <div className="wg-flight-space" key={flight.key} style={{
        left: `${flight.left * 100}%`, top: `${flight.top * 100}%`,
        width: `${flight.width * 100}%`, height: `${flight.height * 100}%`,
        '--wg-drift': `${drift}px`,
      } as CSSProperties}>
        <WishBubble flight={flight} height={height * flight.height}/>
      </div>;
    })}
    {!wishes.length && !compact && <p className="wg-board__empty">Quét QR để gửi lời chúc đầu tiên.</p>}
  </div>;
}
