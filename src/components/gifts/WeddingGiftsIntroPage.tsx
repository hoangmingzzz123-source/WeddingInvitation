import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookHeart, Camera, Check, ChevronLeft, ChevronRight, Heart, MonitorPlay, QrCode } from 'lucide-react';
import { weddingGiftGroups } from '../../data/weddingGifts';
import { Navigation } from '../Navigation';
import '../FeaturesPage.css';

const exampleWishes = [
  { name: 'Một người bạn', text: 'Chúc hai bạn luôn tìm thấy niềm vui trong những điều nhỏ nhất!' },
  { name: 'Một người thân', text: 'Mong hai bạn có thật nhiều chuyến đi và câu chuyện để kể cùng nhau.' },
  { name: 'Một người đồng nghiệp', text: 'Chúc mừng ngày vui! Chúc tổ ấm của hai bạn luôn đầy ắp tiếng cười.' },
];

const steps = [
  { icon: QrCode, label: 'Khách quét mã QR', text: 'Khách mở trang gửi lời chúc ngay trên điện thoại.' },
  { icon: Check, label: 'Hai bạn duyệt lời chúc', text: 'Chọn những lời chúc khách đồng ý đưa lên màn hình.' },
  { icon: MonitorPlay, label: 'Mở màn chiếu tại tiệc', text: 'Dùng link trình chiếu riêng trên TV hoặc máy chiếu.' },
];

export function WeddingGiftsIntroPage() {
  const [wishIndex, setWishIndex] = useState(0);
  const wish = exampleWishes[wishIndex];
  const nextWish = (direction: number) => setWishIndex(index => (index + direction + exampleWishes.length) % exampleWishes.length);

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
          <div className="mp-gifts-preview__wish" aria-live="polite" aria-atomic="true" key={wishIndex}>
            <Heart size={19} aria-hidden="true"/><blockquote>{wish.text}</blockquote><span>{wish.name}</span>
          </div>
          <div className="mp-gifts-preview__buttons" role="group" aria-label="Đổi lời chúc ví dụ">
            <button type="button" aria-label="Lời chúc trước" onClick={() => nextWish(-1)}><ChevronLeft aria-hidden="true"/></button>
            <button type="button" aria-label="Lời chúc tiếp theo" onClick={() => nextWish(1)}><ChevronRight aria-hidden="true"/></button>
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
