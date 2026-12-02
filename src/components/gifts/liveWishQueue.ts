import type { GiftWish } from '../../data/weddingGifts';

export const shortWishDuration = 18_500;

export interface WishQueue {
  order: string[];
  priority: string[];
  wishes: Map<string, GiftWish>;
  waiting: Map<string, number>;
  reservation?: { id: string; path: WishPath };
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
    waiting: new Map([...(previous?.waiting ?? [])].filter(([id]) => next.has(id))),
    reservation: previous?.reservation && next.has(previous.reservation.id) ? previous.reservation : undefined,
  };
}

export function takeNextWish(queue: WishQueue, active: ReadonlySet<string>, prioritize: boolean,
  canShow?: (wish: GiftWish) => boolean,
) {
  const tried = new Set<string>();
  const isEligible = (id: string) => {
    if (active.has(id) || tried.has(id)) return false;
    tried.add(id);
    const wish = queue.wishes.get(id);
    return Boolean(wish && (!canShow || canShow(wish)));
  };

  const fresh = prioritize ? queue.priority.find(isEligible) : undefined;
  const id = fresh ?? queue.order.find(isEligible);
  if (id !== undefined) return launchWish(queue, id);
  return null;
}

function launchWish(queue: WishQueue, id: string) {
  const wish = queue.wishes.get(id)!;
  const orderIndex = queue.order.indexOf(id);
  const priorityIndex = queue.priority.indexOf(id);
  if (orderIndex !== -1) {
    queue.order.splice(orderIndex, 1);
    queue.order.push(id);
  }
  if (priorityIndex !== -1) queue.priority.splice(priorityIndex, 1);
  queue.waiting.delete(id);
  if (queue.reservation?.id === id) queue.reservation = undefined;
  return { wish, isNew: priorityIndex !== -1 };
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
    start = Math.max(start, path.left + path.width);
  }
  return best;
}

export function chooseWishPath(
  across: number, stagger: boolean, active: ScheduledWishPath[], now: number, long: boolean,
  random = Math.random, reserved?: WishPath,
): WishPath | undefined {
  const paths = new Map<number, ScheduledWishPath>();
  const crowded = new Set<number>();
  for (const wish of active) {
    if (paths.has(wish.left)) crowded.add(wish.left);
    else paths.set(wish.left, wish);
  }
  if (paths.size < across) {
    const occupied = [...paths.values()];
    const empty = openWishPath(across, reserved ? [...occupied, reserved] : occupied, long, random);
    if (empty) return empty;
  }
  if (!stagger || long) return;

  // Short wishes share the same vertical speed. Leave room for one whole bubble plus a gap.
  const reusable = [...paths.values()].filter(path => !path.long && !crowded.has(path.left)
    && now - path.startedAt >= path.duration * .38 && (!reserved || !overlaps(path, reserved)));
  const next = reusable[Math.floor(random() * reusable.length)];
  if (next) return { left: next.left, width: next.width };
}


function overlaps(a: WishPath, b: WishPath) {
  return a.left < b.left + b.width - 1e-8 && b.left < a.left + a.width - 1e-8;
}

function needsReadingRoom(wish: GiftWish) {
  return wish.message.length > 125 || wish.name.length > 34;
}

export function scheduleWish(
  queue: WishQueue, flights: Array<ScheduledWishPath & { wish: GiftWish }>,
  { across, stagger, now, prioritize }: { across: number; stagger: boolean; now: number; prioritize: boolean },
) {
  if (!stagger) {
    queue.waiting.clear();
    queue.reservation = undefined;
  }
  const active = new Set(flights.map(flight => flight.wish.id));
  const oldest = queue.waiting.entries().next().value;
  if (!queue.reservation && oldest && now - oldest[1] >= shortWishDuration) {
    // Reserve a wide path at the first expiry that can make room. Other paths can still refill.
    const endings = [...new Set(flights.map(flight => flight.startedAt + flight.duration))].sort((a, b) => a - b);
    for (const time of [now, ...endings]) {
      const remaining = flights.filter(flight => flight.startedAt + flight.duration > time);
      const path = chooseWishPath(across, false, remaining, time, true);
      if (path) {
        queue.reservation = { id: oldest[0], path };
        break;
      }
    }
  }

  const reserved = queue.reservation;
  if (reserved && !flights.some(flight => overlaps(flight, reserved.path))) {
    return { ...launchWish(queue, reserved.id), path: reserved.path, long: true };
  }

  const candidates = new Map<boolean, WishPath | undefined>();
  let path: WishPath | undefined;
  let long = false;
  const selected = takeNextWish(queue, active, prioritize, wish => {
    if (wish.id === reserved?.id) return false;
    long = !stagger || needsReadingRoom(wish);
    if (!candidates.has(long)) {
      candidates.set(long, chooseWishPath(across, stagger, flights, now, long, Math.random, reserved?.path));
    }
    path = candidates.get(long);
    if (!path && stagger && long && !queue.waiting.has(wish.id)) queue.waiting.set(wish.id, now);
    return Boolean(path);
  });
  return selected && path ? { ...selected, path, long } : null;
}
