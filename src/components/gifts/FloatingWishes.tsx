import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { GiftWish } from '../../data/weddingGifts';
import { openWishSlot, reconcileWishQueue, takeNextWish, wishGrid, type WishQueue, type WishSlot } from './liveWishQueue';

const stickers = ['♥', '✦', '❀', '✧'];
const droplets = ['pearl', 'dew', 'glint', 'rose', 'shine', 'mist'];

interface Flight extends WishSlot {
  key: number;
  wish: GiftWish;
  endsAt: number;
  duration: number;
  sway: number;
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
  const rise = Math.max(0, height - fittedHeight - 38);
  return <div className={`wg-flight wg-flight--${shape}`} style={{
    '--wg-flight-time': `${flight.duration}ms`,
    '--wg-sway-time': `${flight.sway}ms`,
    '--wg-rise': `${rise}px`,
    '--wg-sway-shift': `${flight.column % 2 === 0 ? 7 : -7}px`,
    '--wg-fit': Math.max(0, scale),
    height: fittedHeight,
    visibility: contentHeight ? undefined : 'hidden',
  } as CSSProperties}>
    <div className="wg-flight__sway">
      <div className="wg-flight__fit" ref={content}>
        <article className={`wg-flight__card${flight.isNew ? ' wg-flight__card--new' : ''}`} data-tint={flight.tint}>
          <strong><span aria-hidden="true">{flight.sticker}</span>{flight.wish.name}</strong>
          <p>{message}</p>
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
  const { columns, rows } = wishGrid(width, height, compact);
  const limit = Math.min(8, columns * rows, maxVisible);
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
    const next = state.flights.filter(flight => state.queue?.wishes.has(flight.wish.id)
      && flight.column < columns && flight.row + flight.span <= rows).slice(0, limit);
    if (next.length !== state.flights.length) {
      state.flights = next;
      setFlights(next);
    }
  }, [wishes, columns, rows, limit]);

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
        let slot: WishSlot | undefined;
        const result = takeNextWish(state.queue, new Set(next.map(flight => flight.wish.id)), state.serial % 3 !== 2, wish => {
          const needsBothRows = wish.message.length > 125 || wish.name.length > 34;
          slot = openWishSlot(columns, rows, next, needsBothRows ? rows : 1);
          return Boolean(slot);
        });
        if (result && slot) {
          const readingTime = result.wish.message.trim().length * 25;
          const duration = Math.min(28_000, 13_500 + readingTime + Math.random() * 2500);
          next.push({
            ...result,
            key: ++state.serial,
            ...slot,
            endsAt: state.time + duration,
            duration,
            sway: 2300 + Math.random() * 2100,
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
  }, [active, wishes.length, intervalSeconds, columns, rows, limit]);

  const stageClass = [
    'wg-flight-stage',
    active ? '' : 'wg-flight-stage--still',
    compact ? 'wg-flight-stage--compact' : '',
  ].filter(Boolean).join(' ');
  return <div ref={stage} className={stageClass}
    style={{ '--wg-columns': columns, '--wg-rows': rows } as CSSProperties}
    aria-label={compact ? 'Lời chúc minh họa' : 'Lời chúc đã duyệt'}>
    {wishes.length > 0 && <div className="wg-flight-shimmer" aria-hidden="true">
      {droplets.map(droplet => <span key={droplet} className={`wg-flight-droplet wg-flight-droplet--${droplet}`}/>)}
    </div>}
    {flights.filter(flight => flight.column < columns && flight.row + flight.span <= rows).map(flight =>
      <div className="wg-flight-lane" key={flight.key} style={{ gridColumn: flight.column + 1, gridRow: `${flight.row + 1} / span ${flight.span}` }}>
        <WishBubble flight={flight} height={height * flight.span / rows}/>
      </div>
    )}
    {!wishes.length && !compact && <p className="wg-board__empty">Quét QR để gửi lời chúc đầu tiên.</p>}
  </div>;
}
