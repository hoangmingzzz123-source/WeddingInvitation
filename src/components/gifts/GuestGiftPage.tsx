import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BookOpen, Camera, Check, Heart, Send } from 'lucide-react';
import { giftGuidePath, type GiftInvitation } from '../../data/weddingGifts';
import { giftError, requestGift, weddingDateText } from './giftClient';
import { memoriesPath, type MemoryFeatures } from './memoriesClient';
import './weddingGifts.css';

type GuestGift = GiftInvitation & { memories?: MemoryFeatures };

export function GuestGiftPage({ slug }: { slug: string }) {
  const [invitation, setInvitation] = useState<GuestGift | null>(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const requestId = useRef('');

  useEffect(() => {
    const controller = new AbortController();
    requestGift<GuestGift>('guest-info', { slug }, { signal: controller.signal }).then(setInvitation)
      .catch(error => { if (!controller.signal.aborted) setError(giftError(error)); });
    return () => controller.abort();
  }, [slug]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    try {
      requestId.current ||= crypto.randomUUID();
      await requestGift('guest-submit', { slug, name, message, consent, requestId: requestId.current });
      setSent(true);
    } catch (error) {
      setError(giftError(error));
    } finally {
      setSending(false);
    }
  }

  if (!invitation) return <main className="wg-state" role="status"><Heart aria-hidden="true"/><h1>{error || 'Đang mở sổ lời chúc…'}</h1>
    {error && <a className="wg-secondary" href={giftGuidePath + '#live-board'}>Hướng dẫn gửi lời chúc</a>}
  </main>;

  return <main className="wg-guest">
    <article className="wg-guest__card">
      {invitation.cover && <img className="wg-guest__cover" src={invitation.cover} alt=""/>}
      <header><Heart aria-hidden="true"/><h1>{invitation.couple}</h1>
        <time>{weddingDateText(invitation.date)}</time></header>
      {sent ? <div role="status" className="wg-guest__sent"><Check aria-hidden="true"/><h2>Đã gửi lời chúc</h2>
        <p>{consent ? 'Lời chúc có thể xuất hiện trên màn hình tiệc sau khi được hai bạn duyệt.' : 'Lời chúc đã được lưu vào sổ của thiệp.'}</p>
        <a href={'/invite/' + invitation.slug}>Xem thiệp cưới</a>
      </div> : <form onSubmit={submit} className="wg-fields">
        <h2>Gửi lời chúc</h2>
        <label>Tên của bạn<input autoComplete="name" maxLength={80} required value={name} onChange={e => { requestId.current = ''; setName(e.target.value); }}/></label>
        <label>Lời chúc<textarea maxLength={500} rows={4} required value={message} onChange={e => { requestId.current = ''; setMessage(e.target.value); }}/></label>
        <p>Lời chúc được lưu trong sổ lời chúc của thiệp.</p>
        <label className="wg-checkbox"><input type="checkbox" checked={consent} onChange={e => { requestId.current = ''; setConsent(e.target.checked); }}/>
          <span>Cho phép chiếu tên và lời chúc tại tiệc sau khi được duyệt</span>
        </label>
        {error && <p className="wg-error" role="alert">{error}</p>}
        <button className="wg-primary" type="submit" disabled={sending}><Send size={17} aria-hidden="true"/> {sending ? 'Đang gửi…' : 'Gửi lời chúc'}</button>
      </form>}
      <div className="wg-actions">
        {(invitation.memories?.photoBooth || invitation.memories?.memoryWall) &&
          <a className="wg-secondary" href={memoriesPath(invitation.slug)}><Camera size={17} aria-hidden="true"/> Cùng lưu giữ khoảnh khắc</a>}
        <a className="wg-secondary" href={giftGuidePath + '#live-board'} target="_blank" rel="noreferrer" aria-label="Hướng dẫn gửi lời chúc (mở tab mới)"><BookOpen size={17} aria-hidden="true"/> Hướng dẫn gửi lời chúc</a>
      </div>
    </article>
  </main>;
}
