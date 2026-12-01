import { useEffect, useRef, useState } from 'react';
import { AudioLines, Music2, Pause, Play, Volume2, X } from 'lucide-react';
import { isSupportedWeddingMusicUrl, weddingMusicTracks, allWeddingMusicTracks } from '../../data/weddingMusic';

export function InvitationMusic({ track, customAllowed, autoStart, staticExport, pausedForVideo, root, experience = false }: {
  track: string; customAllowed: boolean; autoStart: boolean; staticExport: boolean;
  pausedForVideo: boolean; root: React.RefObject<HTMLElement | null>; experience?:boolean;
}) {
  const local = useRef<HTMLAudioElement>(null);
  const interacted = useRef(false);
  const resumeAfterVideo = useRef(false);
  const tracks = experience ? allWeddingMusicTracks : weddingMusicTracks;
  const [playing, setPlaying] = useState(false);
  const [source, setSource] = useState(track);
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(.5);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { setSource(track); setError(''); interacted.current = false; resumeAfterVideo.current = false; }, [track]);
  useEffect(() => { if (local.current) local.current.volume = volume; }, [volume, source]);
  useEffect(() => setPlaying(false), [source]);
  useEffect(() => {
    const audio=local.current;
    if(pausedForVideo){
      resumeAfterVideo.current=Boolean(experience&&audio&&!audio.paused);
      audio?.pause();interacted.current=true;
    }else if(experience&&resumeAfterVideo.current){
      resumeAfterVideo.current=false;
      void audio?.play().catch(()=>setError('Chạm vào nút nhạc để phát lại.'));
    }
  }, [pausedForVideo,experience]);

  function play() {
    const audio = local.current;
    if (!audio || (experience&&pausedForVideo)) return;
    setError('');
    void audio.play().catch(() => setError('Chạm vào nút nhạc để thử phát lại.'));
  }
  useEffect(() => {
    if (!autoStart || staticExport) return;
    const target = root.current;
    if (!target) return;
    const onFirstClick = (event: MouseEvent) => {
      if (interacted.current || !(event.target instanceof Element)) return;
      if (event.target.closest('.invitation-music, .signature-video-card, input, textarea, select, a[target="_blank"]')) return;
      if(experience&&!event.target.closest('[data-v6-start-music="true"]'))return;
      interacted.current = true;
      play();
    };
    target.addEventListener('click', onFirstClick, true);
    return () => target.removeEventListener('click', onFirstClick, true);
  }, [autoStart, root, staticExport, source, experience, pausedForVideo]);

  if (staticExport) return <div className="invitation-export-music"><Music2 aria-hidden="true" /><span>Nhạc nền</span><audio src={track} controls loop preload="none" aria-label="Nhạc nền thiệp cưới" /></div>;
  const trackLabel = tracks.find(item => item.url === source)?.label ?? 'Nhạc của hai bạn';
  return <div className="invitation-music" data-playing={playing}>
    <audio ref={local} key={source} src={source} preload="none" loop onPlay={() => { setPlaying(true); setError(''); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setError('Không tải được nhạc. Vui lòng thử bản nhạc khác.'); }} />
    <button type="button" className="invitation-music__play" aria-label={experience&&pausedForVideo?'Tắt phát lại nhạc sau video':playing ? 'Tạm dừng nhạc' : 'Phát nhạc'} aria-pressed={playing} onClick={() => {
      interacted.current=true;resumeAfterVideo.current=false;
      if (experience&&pausedForVideo){setError('Nhạc sẽ không tự phát lại sau video.');return;}
      if (local.current?.paused) play(); else local.current?.pause();
    }}><span className="invitation-music__disc">{playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</span>
      <span className="invitation-music__waves" aria-hidden="true"><i/><i/><i/></span>
    </button>
    <button type="button" className="invitation-music__settings" aria-label="Cài đặt nhạc nền" aria-expanded={open} onClick={() => setOpen(v => !v)}><AudioLines /></button>
    {open && <div className="invitation-music__panel">
      <div><strong><Music2 aria-hidden="true" /> Nhạc ngày vui</strong><button type="button" aria-label="Đóng cài đặt nhạc" onClick={() => setOpen(false)}><X /></button></div>
      <p>{trackLabel}</p>
      <label><Volume2 aria-hidden="true" /> Âm lượng<input type="range" min="0" max="1" step=".05" value={volume} aria-label="Âm lượng" onChange={e => setVolume(Number(e.target.value))} /></label>
      {customAllowed && <div className="invitation-music__tracks">
        {tracks.map(item => <button type="button" key={item.id} aria-pressed={source === item.url} onClick={() => { setSource(item.url); interacted.current = true; resumeAfterVideo.current=false; }}>{item.label}</button>)}
        <label>Nhạc riêng (MP3 HTTPS)<input type="url" placeholder="https://…/music.mp3" value={url} onChange={e => setUrl(e.target.value)} /></label>
        <button type="button" onClick={() => { if (isSupportedWeddingMusicUrl(url)) { setSource(url.trim()); setError(''); interacted.current = true; resumeAfterVideo.current=false; } else setError('Vui lòng nhập link MP3 qua HTTPS.'); }}>Áp dụng link nhạc</button>
      </div>}
      {error && <p role="status">{error}</p>}
    </div>}
    {!open && error && <p role="status" className="invitation-music__notice">{error}</p>}
  </div>;
}
