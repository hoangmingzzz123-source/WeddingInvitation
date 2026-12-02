import { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Maximize, Minimize, Pause, Play } from 'lucide-react';
import type { GiftInvitation, GiftWish, LiveGiftSnapshot } from '../../data/weddingGifts';
import { GiftQr } from './GiftQr';
import { GiftRequestError, giftError, guestGiftPath, requestGift, weddingDateText } from './giftClient';
import { FloatingWishes } from './FloatingWishes';
import './weddingGifts.css';

export function LiveGiftPage({ token }: { token: string }) {
  const [invitation, setInvitation] = useState<GiftInvitation | null>(null);
  const [wishes, setWishes] = useState<GiftWish[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(10);
  const [maximum, setMaximum] = useState(8);
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  const [fatal, setFatal] = useState('');
  const [controlsVisible, setControlsVisible] = useState(true);
  const controlsTimeout = useRef<number | undefined>(undefined);
  const root = useRef<HTMLElement>(null);
  const boardReady = Boolean(invitation);

  const showControls = useCallback(() => {
    window.clearTimeout(controlsTimeout.current);
    setControlsVisible(true);
    controlsTimeout.current = window.setTimeout(() => setControlsVisible(false), 5000);
  }, []);

  useEffect(() => {
    if (!boardReady) return;
    showControls();
    return () => window.clearTimeout(controlsTimeout.current);
  }, [boardReady, showControls]);

  useEffect(() => {
    let timeout: number | undefined;
    let stopped = false;
    let revision: string | undefined;
    let attempts = 0;
    let request: AbortController | undefined;

    async function read(revision?: string, after?: string | null) {
      const current = new AbortController();
      request = current;
      const deadline = window.setTimeout(() => current.abort(), 10_000);
      try {
        return await requestGift<LiveGiftSnapshot>('board', { token, revision, after }, { signal: current.signal });
      } finally {
        window.clearTimeout(deadline);
        request = undefined;
      }
    }

    async function refresh() {
      try {
        const head = await read(revision);
        if (stopped) return;
        if (!head.unchanged) {
          const nextWishes = [...(head.wishes ?? [])];
          let after = head.next;
          let reset = false;
          while (after) {
            const page = await read(head.revision, after);
            if (stopped) return;
            if (page.reset) { reset = true; break; }
            nextWishes.push(...(page.wishes ?? []));
            if (page.next === after) throw new Error('Không thể đọc tiếp danh sách lời chúc.');
            after = page.next;
          }
          if (reset) {
            timeout = window.setTimeout(refresh, document.hidden ? 30_000 : 3000 + Math.random() * 2000);
            return;
          }
          if (!head.invitation) throw new Error('Thiếu thông tin trình chiếu.');
          revision = head.revision;
          setInvitation(head.invitation);
          setMaximum(head.maxVisible ?? 8);
          setIntervalSeconds(head.intervalSeconds ?? 10);
          setWishes(nextWishes);
        }
        attempts = 0;
        setNotice('');
      } catch (error) {
        if (stopped) return;
        if (error instanceof GiftRequestError && [400, 403, 404, 410].includes(error.status)) {
          setFatal(error.message);
          setInvitation(null);
          setWishes([]);
          return;
        }
        attempts++;
        setNotice('Chưa thể cập nhật lời chúc. Đang thử kết nối lại…');
      }
      const delay = document.hidden ? 30_000 : Math.min(60_000, (6400 + Math.random() * 1200) * 2 ** Math.min(attempts, 4));
      if (!stopped) timeout = window.setTimeout(refresh, delay);
    }
    void refresh();
    return () => {
      stopped = true;
      request?.abort();
      window.clearTimeout(timeout);
    };
  }, [token]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setNotice('Màn hình này đang hiển thị vừa cửa sổ.');
    } catch {
      setNotice('Có thể tiếp tục trình chiếu vừa cửa sổ trên trình duyệt này.');
    }
  }

  if (fatal) return <main className="wg-state"><Heart aria-hidden="true"/><h1>{fatal}</h1></main>;
  if (!invitation) return <main className="wg-state" role="status"><Heart aria-hidden="true"/><h1>{notice || 'Đang mở Live Board…'}</h1></main>;

  const qrUrl = new URL(guestGiftPath(invitation.slug), window.location.origin).href;
  return <main ref={root} className="wg-board" aria-label="Live Board lời chúc">
    {invitation.cover && <img className="wg-board__background" src={invitation.cover} alt="" fetchPriority="high"/>}
    <div className="wg-board__wash" aria-hidden="true"/>
    <header className="wg-board__title">
      <p><Heart size={14} fill="currentColor" aria-hidden="true"/> Lời chúc ngày cưới</p>
      <h1>{invitation.couple}</h1>
      {invitation.date && <time>{weddingDateText(invitation.date)}</time>}
    </header>

    <FloatingWishes wishes={wishes} maxVisible={maximum} intervalSeconds={intervalSeconds} paused={paused}/>

    <footer className="wg-board__foot">
      <a className="wg-board__qr" href={qrUrl} target="_blank" rel="noreferrer">
        <GiftQr url={qrUrl}/><span>Quét để gửi lời chúc</span>
      </a>
      <div className="wg-board__control-panel" data-controls-visible={controlsVisible}
        onPointerMove={event => { if (event.pointerType !== 'touch') showControls(); }}
        onClick={showControls} onFocus={showControls}>
        {notice && <span role="status">{notice}</span>}
        <div className="wg-board__controls">
          <button type="button" onClick={() => setPaused(value => !value)}>{paused ? <Play size={16}/> : <Pause size={16}/>} {paused ? 'Tiếp tục' : 'Tạm dừng'}</button>
          <button type="button" onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={16}/> : <Maximize size={16}/>} {fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>
        </div>
      </div>
    </footer>
  </main>;
}
