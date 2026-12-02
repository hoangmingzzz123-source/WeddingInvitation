import { ArrowDown, ArrowRight, CalendarDays, Gift, Heart, Images, Mail, MapPin, Music2, Smartphone, Users } from 'lucide-react';
import { Navigation } from './Navigation';
import { PackagePrice } from './PackagePrice';
import { weddingPackages } from '../data/packages';
import { InvitationCreationLauncher } from './InvitationCreationDialog';
import './FeaturesPage.css';

const details = [
  { icon: Images, title: 'Album ảnh cưới', text: 'Ảnh bìa, album và những khoảnh khắc hai bạn muốn kể.' },
  { icon: CalendarDays, title: 'Lịch trình ngày cưới', text: 'Ngày, giờ và các sự kiện để khách dễ sắp xếp thời gian.' },
  { icon: MapPin, title: 'Bản đồ & chỉ đường', text: 'Khách mở chỉ đường ngay từ điện thoại.' },
  { icon: Music2, title: 'Âm nhạc & mở thiệp', text: 'Nhạc nền và hiệu ứng mở thiệp theo phong cách của từng mẫu.' },
  { icon: Mail, title: 'Lời chúc của khách', text: 'Gửi lời chúc ngay trên thiệp để hai bạn đọc lại sau ngày cưới.' },
  { icon: Smartphone, title: 'Gửi và xem trên điện thoại', text: 'Chia sẻ qua Zalo hoặc tin nhắn để khách mở thiệp bằng trình duyệt.' },
];

export function FeaturesPage() {
  return (
    <main className="mp-feature-page">
      <Navigation/>
      <section className="mp-feature-hero mp-feature-wrap" aria-labelledby="mp-features-title">
        <div className="mp-feature-hero__copy">
          <p className="mp-feature-kicker">Tính năng thiệp cưới</p>
          <h1 id="mp-features-title">Một tấm thiệp,<br/><em>trọn ngày vui.</em></h1>
          <p className="mp-feature-lede">Gửi lời mời riêng cho từng người, theo dõi hồi âm và mang những lời chúc lên màn chiếu trong tiệc cưới.</p>
          <div className="mp-feature-actions">
            <a className="mp-feature-button" href="/templates">Khám phá mẫu thiệp <ArrowRight aria-hidden="true"/></a>
            <a className="mp-feature-button mp-feature-button--outline" href="/tinh-nang/qua-cuoi"><Gift aria-hidden="true"/> Xem quà cưới</a>
          </div>
        </div>
        <figure className="mp-feature-cover">
          <img src="/images/vietnam-modern/ao-dai-02.webp" alt="Cô dâu và chú rể trong trang phục cưới Việt Nam" fetchPriority="high" decoding="async"/>
          <figcaption><Heart size={17} aria-hidden="true"/> Lời mời của hai bạn</figcaption>
        </figure>
      </section>

      <section className="mp-feature-band" aria-labelledby="mp-guest-feature">
        <div className="mp-feature-wrap mp-feature-band__layout">
          <div>
            <p className="mp-feature-kicker">Gửi thiệp & theo dõi</p>
            <h2 id="mp-guest-feature">Mời từng người.<br/>Chuẩn bị cho từng vị khách.</h2>
            <p>Mỗi bên gia đình có thể dùng lời mời và địa điểm riêng. Với gói hỗ trợ link cá nhân, lời chào hiển thị đúng tên khách.</p>
            <a className="mp-feature-link" href="/bang-gia">So sánh gói thiệp <ArrowRight aria-hidden="true"/></a>
          </div>
          <div className="mp-feature-guest-stack">
            <article><Users aria-hidden="true"/><h3>Link nhà trai và nhà gái</h3><p>Cùng thiết kế, đúng lời mời và địa chỉ của từng bên.</p></article>
            <article><Mail aria-hidden="true"/><h3>Lời mời theo tên khách</h3><p>Khách mở đúng lời mời, hai bạn dễ đối chiếu hồi âm.</p></article>
            <article><CalendarDays aria-hidden="true"/><h3>RSVP tập trung</h3><p>Theo dõi ai sẽ đến và số người tham dự để chuẩn bị bàn tiệc.</p></article>
          </div>
        </div>
      </section>

      <section className="mp-feature-wrap mp-feature-section" aria-labelledby="mp-detail-feature">
        <h2 id="mp-detail-feature">Mọi thông tin trong cùng một link.</h2>
        <div className="mp-feature-detail-grid">
          {details.map(({ icon: Icon, title, text }) => <article key={title}>
            <span className="mp-feature-icon"><Icon aria-hidden="true"/></span><h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </section>

      <section className="mp-feature-wrap mp-feature-gift-callout" aria-labelledby="mp-gift-feature">
        <div className="mp-feature-gift-callout__inner">
          <div>
            <p className="mp-feature-kicker">Quà cưới</p>
            <h2 id="mp-gift-feature">Đọc lời chúc ngay trong ngày vui.</h2>
            <p>Với Live Board, khách quét QR để gửi lời chúc. Hai bạn duyệt và trình chiếu lên TV hoặc máy chiếu tại tiệc.</p>
            <a className="mp-feature-button" href="/tinh-nang/qua-cuoi">Khám phá Quà cưới <ArrowRight aria-hidden="true"/></a>
          </div>
          <div className="mp-feature-gift-note"><Gift aria-hidden="true"/><strong>Live Board</strong><span>Lời chúc của khách mời</span></div>
        </div>
      </section>

      <section id="packages" className="mp-feature-wrap mp-feature-section" aria-labelledby="mp-feature-packages">
        <h2 id="mp-feature-packages">Chọn gói thiệp phù hợp.</h2>
        <div className="mp-feature-detail-grid mp-feature-prices">
          {weddingPackages.map(plan => <article key={plan.id}>
            <h3>{plan.name}</h3>
            <PackagePrice tier={plan.id}/>
            <p>{plan.summary}</p>
          </article>)}
        </div>
        <a className="mp-feature-link" href="/bang-gia">So sánh quyền lợi từng gói <ArrowRight aria-hidden="true"/></a>
      </section>

      <section className="mp-feature-wrap mp-feature-end" aria-label="Bắt đầu tạo thiệp">
        <h2>Bắt đầu từ tấm thiệp của hai bạn.</h2>
        <div className="mp-feature-actions">
          <InvitationCreationLauncher>{open => <button type="button" className="mp-feature-button" onClick={open}>Tạo thiệp <ArrowRight aria-hidden="true"/></button>}</InvitationCreationLauncher>
          <a className="mp-feature-button mp-feature-button--outline" href="/bang-gia">Xem các gói <ArrowDown aria-hidden="true"/></a>
        </div>
      </section>
    </main>
  );
}
