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
  if (compact) return { across: width >= 540 ? 2 : 1, bands: 1 };
  if (width >= 1450) return { across: 4, bands: height >= 398 ? 2 : 1 };
  if (width >= 980) return { across: 3, bands: height >= 445 ? 2 : 1 };
  return { across: width >= 650 ? 2 : 1, bands: 1 };
}

export interface WishSpace {
  left: number;
  top: number;
  width: number;
  height: number;
}

function horizontalGaps(occupied: WishSpace[], top: number, height: number) {
  const crossing = occupied.filter(box => box.top < top + height && top < box.top + box.height)
    .sort((a, b) => a.left - b.left);
  const gaps: Array<[number, number]> = [];
  let edge = 0;
  for (const box of crossing) {
    if (box.left > edge) gaps.push([edge, box.left]);
    edge = Math.max(edge, box.left + box.width);
  }
  if (edge < 1) gaps.push([edge, 1]);
  return gaps;
}

export function openWishSpace(across: number, bands: number, occupied: WishSpace[], tall: boolean, random = Math.random) {
  const shortWidth = across === 1 ? 1 : .81 / across;
  const width = tall ? .97 / across : shortWidth;
  const height = tall ? 1 : 1 / bands;
  const bandCount = tall ? 1 : bands;
  let best: WishSpace | undefined;
  let bestScore = -Infinity;

  for (let band = 0; band < bandCount; band++) {
    const top = band * height;
    for (const [start, end] of horizontalGaps(occupied, top, height)) {
      if (end - start < width - 1e-8) continue;
      const extraSlots = Math.floor((end - start - width + 1e-8) / shortWidth);
      // Sample positions that leave room for more wishes on either side of this path.
      for (let slot = 0; slot <= extraSlots; slot++) {
        const min = start + slot * shortWidth;
        const max = Math.max(min, end - width - (extraSlots - slot) * shortWidth);
        const candidate = { left: min + random() * (max - min), top, width, height };
        const reserved = [...occupied, candidate];
        let capacity = 0;
        for (let row = 0; row < bands; row++) {
          capacity += horizontalGaps(reserved, row / bands, 1 / bands)
            .reduce((sum, [a, b]) => sum + Math.floor((b - a + 1e-8) / shortWidth), 0);
        }
        const centerBias = occupied.length ? 0 : 2 * Math.abs(candidate.left + width / 2 - .5);
        const score = Math.min(across * bands - occupied.length - 1, capacity) - centerBias + random() * .22;
        if (score > bestScore) {
          best = candidate;
          bestScore = score;
        }
      }
    }
  }
  return best;
}
