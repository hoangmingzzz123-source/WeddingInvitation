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

export function takeWishBatch(queue: WishQueue, limit: number): GiftWish[] {
  const priorityCount = Math.min(2, Math.floor(limit / 2));
  const ids = new Set(queue.priority.slice(0, priorityCount));
  for (const id of queue.order) {
    if (ids.size >= limit) break;
    ids.add(id);
  }
  queue.order = [...queue.order.filter(id => !ids.has(id)), ...ids];
  queue.priority = queue.priority.filter(id => !ids.has(id));
  return [...ids].map(id => queue.wishes.get(id)!);
}

export function liveSlotCount(width: number, height: number, requested: number) {
  const mobile = width < 700;
  const reserve = mobile ? 295 : 250;
  const perRail = Math.max(1, Math.floor((height - reserve) / (mobile ? 81 : 68)));
  return Math.max(2, Math.min(requested, perRail * 2, mobile ? 6 : 20));
}
