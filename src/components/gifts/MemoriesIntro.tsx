import { useMemo, useState } from 'react';
import { Camera, Download, Images } from 'lucide-react';
import { weddingTemplates } from '../../data/templates';
import { BoothFramePreview, BoothFrameSetPicker } from './BoothFramePreview';
import { boothFrameFor, boothFrameSets, boothLayouts, type BoothFrameSet, type BoothLayout } from './boothFrames';
import './weddingMemories.css';

const examples = [
  { src: '/images/vietnam-modern/ao-dai-02.webp', alt: 'Cô dâu chú rể trong ảnh cưới áo dài' },
  { src: '/images/wedding-hero-576.webp', alt: 'Ảnh chân dung cô dâu và chú rể' },
];
const exampleNames = ['Hải Yến', 'Gia Huy'];
const themes = weddingTemplates.filter(template => template.route);

export function MemoriesIntro() {
  const [theme, setTheme] = useState('little-big-day');
  const [layout, setLayout] = useState<BoothLayout>('strip');
  const [frameSet, setFrameSet] = useState<BoothFrameSet>('signature');
  const frame = useMemo(() => boothFrameFor(theme, layout, frameSet), [theme, layout, frameSet]);
  return <section id="wedding-memories" className="mp-feature-wrap wm-intro" aria-labelledby="wm-intro-title">
    <div className="wm-intro__copy">
      <p className="mp-feature-kicker">Wedding Memories</p>
      <h2 id="wm-intro-title">Giữ ngày vui qua ống kính của mọi người.</h2>
      <ol className="mp-feature-guest-stack">
        <li><Camera aria-hidden="true"/><h3>Chụp bằng điện thoại</h3><p>Chọn khung theo chủ đề hoặc khung phối cùng màu, kiểu chữ và họa tiết của mẫu thiệp.</p></li>
        <li><Download aria-hidden="true"/><h3>Lấy ảnh ngay</h3><p>Tải ảnh về máy hoặc quét QR. QR đổi khi khách chụp lượt mới.</p></li>
        <li><Images aria-hidden="true"/><h3>Chiếu Tường ảnh tại tiệc</h3><p>Ảnh mới được chiếu nổi bật trước khi vào băng chuyền. Khách quét QR trên màn chiếu để chụp và gửi ảnh.</p></li>
      </ol>
    </div>
    <div className="wm-showcase">
      <figure className="wm-showcase__preview">
        <BoothFramePreview frame={frame} lazy names={exampleNames} date="2027-11-20"
          renderSlot={index => <img src={examples[index % examples.length].src} alt={examples[index % examples.length].alt} loading="lazy" decoding="async"/>}/>
        <figcaption>{boothFrameSets[frameSet]} · {boothLayouts[layout].label}</figcaption>
      </figure>
      <div className="wm-showcase__controls">
        <label className="wm-showcase__theme">Chủ đề thiệp
          <select value={theme} onChange={event => setTheme(event.target.value)}>
            {themes.map(template => <option key={template.id} value={template.id}>{template.name}</option>)}
          </select>
        </label>
        <BoothFrameSetPicker selected={frameSet} onChange={setFrameSet}/>
        <div className="wm-showcase__layouts" role="group" aria-label="Chọn bố cục xem thử">
          {(Object.keys(boothLayouts) as BoothLayout[]).map(key =>
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => setLayout(key)}>{boothLayouts[key].label}</button>)}
        </div>
      </div>
    </div>
  </section>;
}
