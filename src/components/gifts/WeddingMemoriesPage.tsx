import { ArrowLeft, BookOpen, Camera, ChevronDown, Images } from 'lucide-react';
import { useEffect, useState } from 'react';
import { giftGuidePath } from '../../data/weddingGifts';
import { giftError, requestGift } from './giftClient';
import { MemoryShareForm } from './MemoryShareForm';
import { MemoryWallBoard } from './MemoryWallBoard';
import { PhotoBooth } from './PhotoBooth';
import { memoriesCapturePath, type MemoriesInfo } from './memoriesClient';
import './weddingGifts.css';
import './weddingMemories.css';

export function WeddingMemoriesPage({ slug, view = 'tabs' }: {
  slug: string;
  view?: 'tabs' | 'capture' | 'board';
}) {
  const [info, setInfo] = useState<MemoriesInfo>();
  const [tab, setTab] = useState<'booth' | 'wall'>('booth');
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    requestGift<MemoriesInfo>('memories-info', { slug }, { signal: controller.signal }).then(value => {
      if (controller.signal.aborted) return;
      setInfo(value);
      if (!value.photoBooth) setTab('wall');
    }).catch(reason => { if (!controller.signal.aborted) setError(giftError(reason)); });
    return () => controller.abort();
  }, [slug]);

  if (!info) return <main className="wg-state">
    <Images aria-hidden="true"/>
    <h1 role={error ? 'alert' : 'status'}>{error || 'Đang mở Wedding Memories…'}</h1>
    {error && <a className="wg-secondary" href={giftGuidePath + '#photo-booth'}>Hướng dẫn Wedding Memories</a>}
  </main>;

  if (view === 'board') return info.memoryWall
    ? <main className="wm-board-page"><MemoryWallBoard slug={slug} info={info}/></main>
    : <main className="wg-state"><Images aria-hidden="true"/><h1>Tường ảnh chưa được mở cho thiệp này</h1>
      {info.photoBooth && <a href={memoriesCapturePath(slug)} className="wg-secondary">Mở Photo Booth</a>}
    </main>;

  const showBoard = view === 'tabs' && tab === 'wall' && info.memoryWall;
  const guideSection = showBoard || !info.photoBooth ? '#tuong-anh' : '#photo-booth';
  return <main className="wm-page" data-view={showBoard ? 'wall' : 'capture'}>
    <header className="wm-page__head">
      <div className="wg-actions wm-page__links">
        {view === 'tabs' && <a href={`/invite/${slug}`} className="wg-secondary"><ArrowLeft size={17} aria-hidden="true"/> Về thiệp cưới</a>}
        <a href={giftGuidePath + guideSection} className="wg-secondary" target="_blank" rel="noreferrer"
          aria-label={guideSection === '#tuong-anh' ? 'Hướng dẫn Tường ảnh (mở tab mới)' : 'Hướng dẫn Photo Booth (mở tab mới)'}>
          <BookOpen size={17} aria-hidden="true"/> Hướng dẫn
        </a>
      </div>
      <h1>{info.names.join(' & ') || 'Kỷ niệm ngày cưới'}</h1>
      {view === 'tabs' && info.photoBooth && info.memoryWall && <div className="wg-actions wm-tabs" aria-label="Chọn hoạt động">
        <button type="button" aria-pressed={tab === 'booth'} onClick={() => setTab('booth')}><Camera size={18} aria-hidden="true"/> Photo Booth</button>
        <button type="button" aria-pressed={tab === 'wall'} onClick={() => setTab('wall')}><Images size={18} aria-hidden="true"/> Tường ảnh</button>
      </div>}
    </header>
    {showBoard ? <MemoryWallBoard slug={slug} info={info}/>
      : info.photoBooth ? <PhotoBooth slug={slug} info={info}/>
      : <div className="wm-library-share"><h2>Gửi ảnh có sẵn</h2><MemoryShareForm slug={slug}/></div>}
    {!showBoard && info.photoBooth && info.memoryWall && <details className="wm-library-share wg-letter">
      <summary><Images size={18} aria-hidden="true"/> Gửi ảnh có sẵn <ChevronDown size={17} aria-hidden="true"/></summary>
      <p className="wm-photo-note">Gửi ảnh từ thư viện trực tiếp lên Tường ảnh.</p>
      <MemoryShareForm slug={slug}/>
    </details>}
  </main>;
}
