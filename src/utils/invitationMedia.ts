export interface AlbumPhoto { src: string; position?: string }

/** Preserve the selected order and focal point, without repeating the same source. */
export function uniqueAlbumPhotos(photos: readonly AlbumPhoto[]): AlbumPhoto[] {
  const seen = new Set<string>();
  return photos.flatMap(photo => {
    const src = photo.src?.trim();
    if (!src || seen.has(src)) return [];
    seen.add(src);
    return [{...photo,src}];
  });
}

export interface WishLike {id?: string; name: string; message: string; side?: 'groom' | 'bride' | null}
export function distinctWishes<T extends WishLike>(wishes: readonly T[]): T[] {
  const seenIds=new Set<string>(),seenText=new Set<string>();
  const normalize=(s:string)=>s.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
  return wishes.filter(wish=>{
    const key=JSON.stringify([normalize(wish.name),normalize(wish.message),wish.side??'']);
    if((wish.id&&seenIds.has(wish.id))||seenText.has(key))return false;
    if(wish.id)seenIds.add(wish.id);
    seenText.add(key);return true;
  });
}
