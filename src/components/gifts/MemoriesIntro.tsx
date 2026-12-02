import { useState } from 'react';
import { Camera, Download, Images } from 'lucide-react';
import { BoothFramePreview } from './BoothFramePreview';
import { boothFrames, boothLayouts, type BoothFrame, type BoothLayout } from './boothFrames';
import './weddingMemories.css';

const examples = [
  { src: '/images/vietnam-modern/ao-dai-02.webp', alt: 'Cô dâu chú rể trong ảnh cưới áo dài', caption: 'Khoảnh khắc đón dâu' },
  { src: '/images/wedding-hero-576.webp', alt: 'Ảnh chân dung cô dâu và chú rể', caption: 'Cùng nhau trong ngày vui' },
];

export function MemoriesIntro() {
  const [frame, setFrame] = useState<BoothFrame>('editorial');
  const [layout, setLayout] = useState<BoothLayout>('single');
  return <section id="wedding-memories" className="mp-feature-wrap wm-intro" aria-labelledby="wm-intro-title">
    <div className="wm-intro__copy">
      <p className="mp-feature-kicker">Wedding Memories</p>
      <h2 id="wm-intro-title">Giữ ngày vui qua ống kính của mọi người.</h2>
      <ol className="mp-feature-guest-stack">
        <li><Camera aria-hidden="true"/><h3>Chụp bằng điện thoại</h3><p>Khung ảnh đổi theo phong cách thiệp, thêm tên hai bạn và ngày cưới.</p></li>
        <li><Download aria-hidden="true"/><h3>Lấy ảnh ngay</h3><p>Tải ảnh về máy hoặc quét QR. QR đổi khi khách chụp lượt mới.</p></li>
        <li><Images aria-hidden="true"/><h3>Cùng làm tường ảnh</h3><p>Khách chọn ảnh muốn gửi. Hai bạn duyệt ảnh trước khi đưa lên tường.</p></li>
      </ol>
    </div>
    <figure className="wm-intro__demo">
      <BoothFramePreview frame={frame} layout={layout} names={['Hải Yến', 'Gia Huy']} date="2027-11-20" lazy
        renderSlot={index => <img src={examples[index % examples.length].src} alt={examples[index % examples.length].alt} loading="lazy" decoding="async"/>}/>
      <figcaption>Minh họa Photo Booth</figcaption>
      <label>Thử một phong cách<select value={frame} onChange={event => setFrame(event.target.value as BoothFrame)}>
        {Object.entries(boothFrames).map(([key, info]) => <option value={key} key={key}>{info.name}</option>)}
      </select></label>
      <label>Bố cục<select value={layout} onChange={event => setLayout(event.target.value as BoothLayout)}>
        {Object.entries(boothLayouts).map(([key, option]) => <option value={key} key={key}>{option.label}</option>)}
      </select></label>
    </figure>
    <div className="wm-intro__wall" aria-label="Minh họa tường ảnh">
      {examples.map(example => <figure className="wm-polaroid" key={example.src}>
        <img src={example.src} alt={example.alt} loading="lazy" decoding="async"/><figcaption>{example.caption}</figcaption>
      </figure>)}
    </div>
  </section>;
}
