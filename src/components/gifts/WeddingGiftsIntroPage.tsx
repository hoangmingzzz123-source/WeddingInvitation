import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookHeart, Camera, Check, MonitorPlay, Pause, Play, QrCode } from 'lucide-react';
import { weddingGiftGroups } from '../../data/weddingGifts';
import { FloatingWishes } from './FloatingWishes';
import './weddingGifts.css';
import { Navigation } from '../Navigation';
import '../FeaturesPage.css';

const exampleWishes = [
  { name: 'Một người bạn', message: 'Chúc hai bạn luôn tìm thấy niềm vui trong những điều nhỏ nhất!' },
  { name: 'Một người thân', message: 'Mong hai bạn có thật nhiều chuyến đi và câu chuyện để kể cùng nhau. Chúc mỗi lần trở về nhà đều có một người đợi sẵn, một bữa cơm ngon và thật nhiều tiếng cười. Hẹn gặp cả hai ở ngày vui!' },
  { name: 'Một người đồng nghiệp', message: 'Chúc mừng ngày vui! Chúc tổ ấm của hai bạn luôn đầy ắp tiếng cười.' },
].map((wish, index) => ({ ...wish, id: 'example-' + index, submittedAt: '2027-02-14T10:00:00Z' }));

const steps = [
  { icon: QrCode, label: 'Khách quét mã QR', text: 'Khách mở trang gửi lời chúc ngay trên điện thoại.' },
  { icon: Check, label: 'Hai bạn duyệt lời chúc', text: 'Chọn những lời chúc khách đồng ý đưa lên màn hình.' },
  { icon: MonitorPlay, label: 'Mở màn chiếu tại tiệc', text: 'Dùng link trình chiếu riêng trên TV hoặc máy chiếu.' },
];

export function WeddingGiftsIntroPage() {
  const [paused, setPaused] = useState(false);

  return (
    <main className="mp-feature-page mp-gifts-intro">
      <Navigation/>
      <div className="mp-feature-wrap mp-gifts-intro__breadcrumb">
        <a className="mp-feature-link" href="/tinh-nang"><ArrowLeft aria-hidden="true"/> Tính năng</a>
      </div>
      <section className="mp-feature-wrap mp-gifts-intro__hero" aria-labelledby="mp-gifts-title">
        <div className="mp-feature-hero__copy">
          <p className="mp-feature-kicker">Quà cưới từ Wedding Invitation MP</p>
          <h1 id="mp-gifts-title">Những lời chúc<br/><em>lên màn chiếu.</em></h1>
          <p className="mp-feature-lede">Live Board chiếu lời chúc của khách trên nền ảnh cưới của hai bạn. Một mã QR đặt tại bàn tiệc là đủ để khách tham gia.</p>
          <div className="mp-feature-actions"><a className="mp-feature-button" href="#cach-su-dung">Cách dùng Live Board <ArrowRight aria-hidden="true"/></a></div>
        </div>
        <figure className="mp-gifts-preview">
          <img src="/images/vietnam-modern/ao-dai-02.webp" alt="" fetchPriority="high" decoding="async"/>
          <figcaption><MonitorPlay size={16} aria-hidden="true"/> Minh họa Live Board</figcaption>
          <FloatingWishes wishes={exampleWishes} maxVisible={2} intervalSeconds={6} paused={paused} compact/>
          <div className="mp-gifts-preview__buttons">
            <button type="button" onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
              {paused ? 'Tiếp tục minh họa' : 'Tạm dừng minh họa'}
            </button>
          </div>
        </figure>
      </section>

      <section className="mp-feature-band" id="cach-su-dung" aria-labelledby="mp-gifts-how">
        <div className="mp-feature-wrap mp-feature-band__layout">
          <div>
            <p className="mp-feature-kicker">Live Board đã có</p>
            <h2 id="mp-gifts-how">Từ bàn tiệc<br/>đến màn hình.</h2>
            <p>Chủ thiệp quản lý lời chúc và link trình chiếu trong mục Quà cưới. Màn chiếu chỉ hiển thị lời chúc đã duyệt.</p>
          </div>
          <ol className="mp-feature-guest-stack">
            {steps.map(({ icon: Icon, label, text }) => <li key={label}><Icon aria-hidden="true"/><h3>{label}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="mp-feature-wrap mp-feature-section" aria-labelledby="mp-gifts-next">
        <h2 id="mp-gifts-next">Những món quà đang phát triển</h2>
        <div className="mp-feature-detail-grid mp-feature-detail-grid--two">
          <article><span className="mp-feature-icon"><Camera aria-hidden="true"/></span><h3>{weddingGiftGroups[1].name}</h3><p>Tường ảnh khách mời và khung Photo Booth để cùng lưu lại ngày cưới.</p></article>
          <article><span className="mp-feature-icon"><BookHeart aria-hidden="true"/></span><h3>{weddingGiftGroups[2].name}</h3><p>Sổ lưu bút nâng cao và Wish Book để lưu lại lời chúc dưới dạng album PDF.</p></article>
        </div>
      </section>

      <section className="mp-feature-wrap mp-feature-end" aria-label="Tư vấn quà cưới">
        <h2>Muốn có Live Board trong tiệc cưới?</h2>
        <p>Ghi nhu cầu Live Board khi gửi yêu cầu làm thiệp để đội ngũ tư vấn và cấp tính năng.</p>
        <div className="mp-feature-actions">
          <a className="mp-feature-button" href="/yeu-cau-thiep">Gửi yêu cầu tư vấn <ArrowRight aria-hidden="true"/></a>
          <a className="mp-feature-button mp-feature-button--outline" href="/templates">Xem mẫu thiệp</a>
        </div>
      </section>
    </main>
  );
}
