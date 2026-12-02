export class GiftRequestError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function requestGift<T>(action: string, body: object, options?: { signal?: AbortSignal; accessToken?: string }): Promise<T> {
  const response = await fetch('/api/wedding-gifts?action=' + action, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.accessToken ? { Authorization: 'Bearer ' + options.accessToken } : {}),
    },
    body: JSON.stringify(body),
    signal: options?.signal,
    cache: 'no-store',
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload)
    throw new GiftRequestError(response.status, payload?.message || 'Không thể kết nối Wedding Gifts. Vui lòng thử lại.');
  return payload;
}

export function giftError(error: unknown) {
  return error instanceof Error ? error.message : 'Có lỗi khi xử lý Wedding Gifts.';
}

export const guestGiftPath = (slug: string) => '/gifts/guest/' + encodeURIComponent(slug);

export function weddingDateText(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value + 'T12:00:00+07:00');
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'long', timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}
