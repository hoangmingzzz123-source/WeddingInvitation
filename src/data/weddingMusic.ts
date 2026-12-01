export type SignatureMusicTrackId = 'piano'|'acoustic'|'jazz'|'heritage'|'cinematic';
export type WeddingMusicTrackId = 'default' | 'le-duong' | 'goi-con-tim' | 'custom' | SignatureMusicTrackId;

export const defaultWeddingMusicUrl = '/audio/Le_duong.mp3';

export const weddingMusicTracks = [
  { id: 'le-duong', label: 'Lễ đường · MP3', url: defaultWeddingMusicUrl },
  { id: 'goi-con-tim', label: 'Gói Con Tim Làm Quà · MP3', url: '/audio/goi_con_tim_lam_qua.mp3' },
] as const;

export const signatureExperienceTracks = [
  {id:'piano',label:'Ivory Promise · Piano',url:'/audio/signature-v6/piano.wav'},
  {id:'acoustic',label:'Golden Thread · Acoustic',url:'/audio/signature-v6/acoustic.wav'},
  {id:'jazz',label:'After Dinner · Jazz',url:'/audio/signature-v6/jazz.wav'},
  {id:'heritage',label:'Nét Lụa · Ngũ cung',url:'/audio/signature-v6/heritage.wav'},
  {id:'cinematic',label:'First Light · Cinematic',url:'/audio/signature-v6/cinematic.wav'},
] as const;
export const allWeddingMusicTracks = [...weddingMusicTracks, ...signatureExperienceTracks];

export function isSupportedWeddingMusicUrl(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:'
      && !url.username
      && !url.password
      && /\.mp3$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function weddingMusicUrlForTrack(track: WeddingMusicTrackId | undefined, customUrl?: string) {
  if (!track || track === 'default') return undefined;
  if (track === 'custom') return customUrl && isSupportedWeddingMusicUrl(customUrl) ? customUrl.trim() : undefined;
  return allWeddingMusicTracks.find((item) => item.id === track)?.url;
}