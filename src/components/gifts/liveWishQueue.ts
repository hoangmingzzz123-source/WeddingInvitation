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

export function wishGrid(width: number, height: number, compact: boolean) {
  if (compact) return { columns: width >= 540 ? 2 : 1, rows: 1 };
  if (width >= 1450) return { columns: 4, rows: height >= 398 ? 2 : 1 };
  if (width >= 980) return { columns: 3, rows: height >= 445 ? 2 : 1 };
  return { columns: width >= 650 ? 2 : 1, rows: 1 };
}

export interface WishSlot {
  column: number;
  row: number;
  span: number;
}

export function openWishSlot(columns: number, rows: number, occupied: WishSlot[], span: number): WishSlot | undefined {
  const open = Array.from({ length: columns * rows }, (_, index) => ({
    column: index % columns, row: rows - Math.floor(index / columns) - 1, span,
  })).filter(candidate => candidate.row + span <= rows && !occupied.some(slot => slot.column === candidate.column
    && slot.row < candidate.row + span && candidate.row < slot.row + slot.span));
  // Start in the middle, then spread to unused columns before stacking a second row.
  const center = (columns - 1) / 2;
  open.sort((a, b) => {
    const used = (column: number) => Number(occupied.some(slot => slot.column === column));
    return used(a.column) - used(b.column) || Math.abs(a.column - center) - Math.abs(b.column - center);
  });
  return open[0];
}
