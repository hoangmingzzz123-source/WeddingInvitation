import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Heart, Maximize, Minimize, Pause, Play } from 'lucide-react';
import type { GiftInvitation, GiftWish, LiveGiftSnapshot } from '../../data/weddingGifts';
import { GiftQr } from './GiftQr';
import { GiftRequestError, giftError, guestGiftPath, requestGift, weddingDateText } from './giftClient';
import { liveSlotCount, reconcileWishQueue, takeWishBatch, type WishQueue } from './liveWishQueue';
import './weddingGifts.css';

export function LiveGiftPage({ token }: { token: string }) {
  const [invitation, setInvitation] = useState<GiftInvitation | null>(null);
  const [wishes, setWishes] = useState<GiftWish[]>([]);
  const [visible, setVisible] = useState<GiftWish[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(10);
  const [maximum, setMaximum] = useState(8);
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  const [fatal, setFatal] = useState('');
  const root = useRef<HTMLElement>(null);
  const queue = useRef<WishQueue | null>(null);
  const slots = liveSlotCount(viewport.width, viewport.height, maximum);

  useEffect(() => {
    let timeout: number | undefined;
    let stopped = false;
    let revision: string | undefined;
    let attempts = 0;
    const controller = new AbortController();

    async function refresh() {
      try {
        const head = await requestGift<LiveGiftSnapshot>('board', { token, revision }, { signal: controller.signal });
        if (stopped) return;
        attempts = 0;
        setNotice('');
        if (!head.unchanged) {
          const nextWishes = [...(head.wishes ?? [])];
          let after = head.next;
          let reset = false;
          while (after) {
            const page = await requestGift<LiveGiftSnapshot>('board', { token, revision: head.revision, after }, { signal: controller.signal });
            if (stopped) return;
            if (page.reset) { reset = true; break; }
            nextWishes.push(...(page.wishes ?? []));
            if (page.next === after) throw new Error('Không thể đọc tiếp danh sách lời chúc.');
            after = page.next;
          }
          if (reset) {
            timeout = window.setTimeout(refresh, 700);
            return;
          }
          if (!head.invitation) throw new Error('Thiếu thông tin trình chiếu.');
          revision = head.revision;
          setInvitation(head.invitation);
          setMaximum(head.maxVisible ?? 8);
          setIntervalSeconds(head.intervalSeconds ?? 10);
          setWishes(nextWishes);
        }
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
      const delay = document.hidden ? 20_000 : Math.min(30_000, 7000 * Math.max(1, attempts));
      if (!stopped) timeout = window.setTimeout(refresh, delay);
    }
    void refresh();
    return () => {
      stopped = true;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [token]);

  useEffect(() => {
    const current = reconcileWishQueue(queue.current, wishes);
    queue.current = current;
    if (!paused) {
      setVisible(takeWishBatch(current, slots));
    } else {
      setVisible(previous => previous.flatMap(wish => current.wishes.get(wish.id) ?? []));
    }
  }, [wishes, slots, paused]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (queue.current && !document.hidden) setVisible(takeWishBatch(queue.current, slots));
    }, intervalSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [paused, slots, intervalSeconds]);

  useEffect(() => {
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    const onFullscreen = () => setFullscreen(document.fullscreenElement === root.current);
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onFullscreen);
    };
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
  const shown = visible.slice(0, slots);
  return <main ref={root} className="wg-board" aria-label="Live Board lời chúc">
    {invitation.cover && <img className="wg-board__background" src={invitation.cover} alt="" fetchPriority="high"/>}
    <div className="wg-board__wash" aria-hidden="true"/>
    <header className="wg-board__title">
      <p><Heart size={14} fill="currentColor" aria-hidden="true"/> Lời chúc ngày cưới</p>
      <h1>{invitation.couple}</h1>
      {invitation.date && <time>{weddingDateText(invitation.date)}</time>}
    </header>

    <section className="wg-board__wishes" aria-label="Lời chúc đã duyệt">
      {[0, 1].map(rail => <div className="wg-board__rail" key={rail}>
        {shown.filter((_, index) => index % 2 === rail).map((wish, index) =>
          <article key={wish.id} className="wg-bubble" style={{ '--wg-delay': `${index * 48}ms` } as CSSProperties}>
            <strong>{wish.name}</strong>
            <p>{wish.message}</p>
          </article>
        )}
      </div>)}
      {!shown.length && <p className="wg-board__empty">Quét QR để gửi lời chúc đầu tiên.</p>}
    </section>

    <footer className="wg-board__foot">
      <a className="wg-board__qr" href={qrUrl} target="_blank" rel="noreferrer">
        <GiftQr url={qrUrl}/><span>Quét để gửi lời chúc</span>
      </a>
      <div className="wg-board__controls">
        {notice && <span role="status">{notice}</span>}
        <button type="button" onClick={() => setPaused(value => !value)}>{paused ? <Play size={16}/> : <Pause size={16}/>} {paused ? 'Tiếp tục' : 'Tạm dừng'}</button>
        <button type="button" onClick={() => void toggleFullscreen()}>{fullscreen ? <Minimize size={16}/> : <Maximize size={16}/>} {fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}</button>
      </div>
    </footer>
  </main>;
}
