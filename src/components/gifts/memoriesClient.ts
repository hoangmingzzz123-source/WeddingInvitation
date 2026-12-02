import { GiftRequestError } from './giftClient';

export interface MemoryFeatures {
  memoryWall: boolean;
  photoBooth: boolean;
}

export interface MemoriesInfo extends MemoryFeatures {
  names: string[];
  templateId: string;
  date: string;
}

export interface MemoryPhoto {
  id: string;
  name: string;
  caption: string;
  createdAt: string;
  state: 'pending' | 'approved' | 'hidden';
  url: string;
}

export type PhotoPage = { photos: MemoryPhoto[]; next: number | null };
export type BoothTake = { download: string; expiresAt: string };

export const memoriesPath = (slug: string) => '/gifts/memories/' + encodeURIComponent(slug);

export async function uploadMemory<T>(action: 'take' | 'share', photo: Blob, values: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.append(key, value);
  body.append('photo', photo, 'wedding-photo.jpg');
  const res = await fetch('/api/wedding-gifts?action=memories-' + action, { method: 'POST', body, cache: 'no-store', signal });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) throw new GiftRequestError(res.status, result?.message || 'Không gửi được ảnh. Vui lòng thử lại.');
  return result;
}
