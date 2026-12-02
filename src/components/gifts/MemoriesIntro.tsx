import { useMemo, useState } from 'react';
import { Camera, Download, Images } from 'lucide-react';
import { weddingTemplates } from '../../data/templates';
import { BoothFramePicker, BoothFramePreview } from './BoothFramePreview';
import { boothFramesFor, boothLayouts, type BoothFrame, type BoothLayout } from './boothFrames';
import './weddingMemories.css';

const examples = [
  { src: '/images/vietnam-modern/ao-dai-02.webp', alt: 'Cô dâu chú rể trong ảnh cưới áo dài' },
  { src: '/images/wedding-hero-576.webp', alt: 'Ảnh chân dung cô dâu và chú rể' },
];
const themes = weddingTemplates.filter(template => template.route);

export function MemoriesIntro() {
  const [theme, setTheme] = useState('little-big-day');
  const [variant, setVariant] = useState<BoothFrame['variant']>(0);
  const [layout, setLayout] = useState<BoothLayout>('strip');
  const frames = useMemo(() => boothFramesFor(theme), [theme]);
  const frame = frames[variant];
  return <section id="wedding-memories" className="mp-feature-wrap wm-intro" aria-labelledby="wm-intro-title">
    <div className="wm-intro__copy">
      <p className="mp-feature-kicker">Wedding Memories</p>
      <h2 id="wm-intro-title">Giữ ngày vui qua ống kính của mọi người.</h2>
      <ol className="mp-feature-guest-stack">
        <li><Camera aria-hidden="true"/><h3>Chụp bằng điện thoại</h3><p>Mỗi mẫu thiệp có ba thiết kế khung. Ảnh tự ghép tên hai bạn và ngày cưới.</p></li>
        <li><Download aria-hidden="true"/><h3>Lấy ảnh ngay</h3><p>Tải ảnh về máy hoặc quét QR. QR đổi khi khách chụp lượt mới.</p></li>
        <li><Images aria-hidden="true"/><h3>Chiếu Tường ảnh tại tiệc</h3><p>Ảnh đã duyệt hiện cùng tên và ghi chú. Khách quét QR trên màn chiếu để chụp và gửi ảnh.</p></li>
      </ol>
    </div>
    <div className="wm-showcase">
      <figure className="wm-showcase__preview">
        <BoothFramePreview frame={frame} layout={layout} names={['Hải Yến', 'Gia Huy']} date="2027-11-20"
          renderSlot={index => <img src={examples[index % examples.length].src} alt={examples[index % examples.length].alt} loading="lazy" decoding="async"/>}/>
        <figcaption>{frame.label} · {boothLayouts[layout].label}</figcaption>
      </figure>
      <div className="wm-showcase__controls">
        <label className="wm-showcase__theme">Chủ đề thiệp
          <select value={theme} onChange={event => { setTheme(event.target.value); setVariant(0); }}>
            {themes.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
        </label>
        <div className="wm-showcase__layouts" role="group" aria-label="Chọn bố cục xem thử">
          {(Object.keys(boothLayouts) as BoothLayout[]).map(key =>
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => setLayout(key)}>{boothLayouts[key].label}</button>)}
        </div>
        <BoothFramePicker frames={frames} layout={layout} selected={variant} onSelect={setVariant}/>
      </div>
    </div>
  </section>;
}
