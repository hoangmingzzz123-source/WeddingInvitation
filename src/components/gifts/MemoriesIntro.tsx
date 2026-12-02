import { useState } from 'react';
import { Camera, Check, Download, Images } from 'lucide-react';
import { BoothFramePreview } from './BoothFramePreview';
import { boothFrames, boothLayouts, frameImage, type BoothFrame, type BoothLayout } from './boothFrames';
import './weddingMemories.css';

const examples = [
  { src: '/images/vietnam-modern/ao-dai-02.webp', alt: 'Cô dâu chú rể trong ảnh cưới áo dài' },
  { src: '/images/wedding-hero-576.webp', alt: 'Ảnh chân dung cô dâu và chú rể' },
];

export function MemoriesIntro() {
  const [frame, setFrame] = useState<BoothFrame>('editorial');
  const [layout, setLayout] = useState<BoothLayout>('strip');
  return <section id="wedding-memories" className="mp-feature-wrap wm-intro" aria-labelledby="wm-intro-title">
    <div className="wm-intro__copy">
      <p className="mp-feature-kicker">Wedding Memories</p>
      <h2 id="wm-intro-title">Giữ ngày vui qua ống kính của mọi người.</h2>
      <ol className="mp-feature-guest-stack">
        <li><Camera aria-hidden="true"/><h3>Chụp bằng điện thoại</h3><p>Khung ảnh đổi theo phong cách thiệp, thêm tên hai bạn và ngày cưới.</p></li>
        <li><Download aria-hidden="true"/><h3>Lấy ảnh ngay</h3><p>Tải ảnh về máy hoặc quét QR. QR đổi khi khách chụp lượt mới.</p></li>
        <li><Images aria-hidden="true"/><h3>Chiếu Tường ảnh tại tiệc</h3><p>Ảnh đã duyệt hiện cùng tên và ghi chú. Khách quét QR trên màn chiếu để chụp và gửi ảnh.</p></li>
      </ol>
    </div>
    <div className="wm-showcase">
      <figure className="wm-showcase__preview">
        <BoothFramePreview frame={frame} layout={layout} names={['Hải Yến', 'Gia Huy']} date="2027-11-20" lazy
          renderSlot={index => <img src={examples[index % examples.length].src} alt={examples[index % examples.length].alt} loading="lazy" decoding="async"/>}/>
        <figcaption>Minh họa Photo Booth · {boothFrames[frame].name}</figcaption>
      </figure>
      <div className="wm-showcase__controls">
        <div className="wm-showcase__layouts" role="group" aria-label="Chọn bố cục xem thử">
          {(Object.keys(boothLayouts) as BoothLayout[]).map(key =>
            <button type="button" key={key} aria-pressed={layout === key} onClick={() => setLayout(key)}>{boothLayouts[key].label}</button>)}
        </div>
        <div className="wm-showcase__frames" role="group" aria-label="Chọn khung Photo Booth xem thử">
          {(Object.keys(boothFrames) as BoothFrame[]).map(key =>
            <button className="wm-showcase__frame" type="button" key={key} aria-pressed={frame === key} onClick={() => setFrame(key)}>
              <span className="wm-showcase__art">
                <img src={frameImage(key)} alt="" loading="lazy" decoding="async" width={120} height={150}/>
                {frame === key && <Check size={15} aria-hidden="true"/>}
              </span>
              <span>{boothFrames[key].name}</span>
            </button>)}
        </div>
      </div>
    </div>
  </section>;
}
