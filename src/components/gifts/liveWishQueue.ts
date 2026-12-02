import type { GiftWish } from '../../data/weddingGifts';

export interface WishQueue {
  order: string[];
  priority: string[];
  wishes: Map<string, GiftWish>;
}

export function reconcileWishQueue(previous: WishQueue | null, wishes: GiftWish[]): WishQueue {
  const next = new Map(wishes.map(wish => [wish.id, wish]));
  const arriving = wishes.filter(wish => !previous?.wishes.has(wish.id))
    .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt) || b.id.localeCompare(a.id))
    .map(wish => wish.id);
  return {
    order: [...(previous?.order.filter(id => next.has(id)) ?? []), ...arriving],
    priority: previous ? [...arriving, ...previous.priority.filter(id => next.has(id))] : [],
    wishes: next,
  };
}

export function takeNextWish(queue: WishQueue, active: ReadonlySet<string>, prioritize: boolean,
  canShow?: (wish: GiftWish) => boolean,
) {
  const fresh = prioritize ? queue.priority.find(id => !active.has(id)) : undefined;
  const id = fresh ?? queue.order.find(id => !active.has(id));
  if (id === undefined) return null;
  const wish = queue.wishes.get(id)!;
  if (canShow && !canShow(wish)) return null;
  const isNew = queue.priority.includes(id);
  queue.order.splice(queue.order.indexOf(id), 1);
  queue.order.push(id);
  if (isNew) queue.priority.splice(queue.priority.indexOf(id), 1);
  return { wish, isNew };
}

export function wishLayout(width: number, height: number, compact: boolean) {
  if (compact) return { across: width >= 540 ? 2 : 1, stagger: false };
  if (width >= 1450) return { across: 4, stagger: height >= 398 };
  if (width >= 980) return { across: 3, stagger: height >= 445 };
  return { across: width >= 650 ? 2 : 1, stagger: false };
}

export interface WishPath {
  left: number;
  width: number;
}

export interface ScheduledWishPath extends WishPath {
  long: boolean;
  startedAt: number;
  duration: number;
}

function openWishPath(across: number, occupied: WishPath[], long: boolean, random: () => number) {
  const shortWidth = across === 1 ? 1 : .81 / across;
  const width = long ? .97 / across : shortWidth;
  const paths = [...occupied].sort((a, b) => a.left - b.left);
  let best: WishPath | undefined;
  let bestScore = -Infinity;
  let start = 0;
  for (const path of [...paths, { left: 1, width: 0 }]) {
    const end = path.left;
    const extraSlots = Math.floor((end - start - width + 1e-8) / shortWidth);
    for (let slot = 0; slot <= extraSlots; slot++) {
      const min = start + slot * shortWidth;
      const max = Math.max(min, end - width - (extraSlots - slot) * shortWidth);
      const left = min + random() * (max - min);
      const centerBias = occupied.length ? 0 : 2 * Math.abs(left + width / 2 - .5);
      const score = extraSlots - centerBias + random() * .22;
      if (score > bestScore) {
        best = { left, width };
        bestScore = score;
      }
    }
    start = path.left + path.width;
  }
  return best;
}

export function chooseWishPath(
  across: number, stagger: boolean, active: ScheduledWishPath[], now: number, long: boolean, random = Math.random,
): WishPath | undefined {
  const paths = new Map<number, ScheduledWishPath>();
  const crowded = new Set<number>();
  for (const wish of active) {
    if (paths.has(wish.left)) crowded.add(wish.left);
    else paths.set(wish.left, wish);
  }
  if (paths.size < across) {
    const empty = openWishPath(across, [...paths.values()], long, random);
    if (empty) return empty;
  }
  if (!stagger || long) return;

  // Short wishes share the same vertical speed. Leave room for one whole bubble plus a gap.
  const reusable = [...paths.values()].filter(path => !path.long && !crowded.has(path.left)
    && now - path.startedAt >= path.duration * .38);
  const next = reusable[Math.floor(random() * reusable.length)];
  if (next) return { left: next.left, width: next.width };
}
