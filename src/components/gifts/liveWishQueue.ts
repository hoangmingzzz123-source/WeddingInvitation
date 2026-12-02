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

export function takeNextWish(queue: WishQueue, active: ReadonlySet<string>, prioritize: boolean) {
  const fresh = prioritize ? queue.priority.find(id => !active.has(id)) : undefined;
  const id = fresh ?? queue.order.find(id => !active.has(id));
  if (id === undefined) return null;
  const isNew = queue.priority.includes(id);
  queue.order.splice(queue.order.indexOf(id), 1);
  queue.order.push(id);
  if (isNew) queue.priority.splice(queue.priority.indexOf(id), 1);
  return { wish: queue.wishes.get(id)!, isNew };
}

export function wishLaneCount(width: number, compact: boolean) {
  if (compact) return width >= 420 ? 2 : 1;
  if (width >= 1580) return 6;
  if (width >= 1080) return 4;
  return width >= 620 ? 2 : 1;
}
