import { BookOpen, Camera, Gift, Images, MonitorPlay, QrCode } from 'lucide-react';
import type { ReactNode } from 'react';
import { Navigation } from '../Navigation';
import { BoothFramePreview } from './BoothFramePreview';
import '../FeaturesPage.css';
import './weddingMemories.css';
import './weddingGiftGuide.css';

const guideSections = [
  { id: 'chon-qua', title: 'Chọn và nhận quà', icon: Gift },
  { id: 'live-board', title: 'Live Board', icon: MonitorPlay },
  { id: 'photo-booth', title: 'Photo Booth', icon: Camera },
  { id: 'tuong-anh', title: 'Tường ảnh', icon: Images },
];

const samplePhotos = [
  { src: '/images/vietnam-modern/ao-dai-02.webp', alt: 'Cặp đôi trong trang phục áo dài cưới', caption: 'Khoảnh khắc đón dâu' },
  { src: '/images/vietnam-modern/coast-01.webp', alt: 'Cặp đôi chụp ảnh cưới bên bờ biển', caption: 'Ngày vui của hai bạn' },
  { src: '/images/wedding-hero-576.webp', alt: 'Cô dâu và chú rể trong lễ cưới', caption: 'Bên nhau trong ngày cưới' },
];

function GuideSteps({ title, children }: { title: string; children: ReactNode }) {
  return <div className="gg-instructions">
    <h3>{title}</h3>
    <ol className="gg-steps">{children}</ol>
  </div>;
}

export function WeddingGiftGuideContent() {
  return <>
    <header className="mp-feature-wrap gg-hero">
      <a className="mp-feature-link" href="/tinh-nang/qua-cuoi"><BookOpen aria-hidden="true"/> Quà cưới Wedding MP</a>
      <h1>Hướng dẫn sử dụng quà cưới</h1>
      <p>Cách chọn quà cho thiệp, chuẩn bị mã QR tại tiệc và sử dụng Live Board, Photo Booth, Tường ảnh.</p>
      <nav className="gg-jumps" aria-label="Các mục hướng dẫn quà cưới">
        {guideSections.map(({ id, title, icon: Icon }) => <a key={id} href={`#${id}`}><Icon size={18} aria-hidden="true"/>{title}</a>)}
      </nav>
    </header>

    <section className="mp-feature-wrap gg-section" id="chon-qua" aria-labelledby="gg-select">
      <div className="gg-copy">
        <h2 id="gg-select">Chọn và nhận quà</h2>
        <GuideSteps title="Dành cho chủ thiệp">
          <li><strong>Chọn theo nhu cầu của tiệc.</strong><p>Dùng <strong>Live Board</strong> để chiếu lời chúc, <strong>Photo Booth</strong> để khách chụp ảnh có khung, hoặc <strong>Tường ảnh khách mời</strong> để thu ảnh từ nhiều người. Bạn có thể đề nghị một hoặc nhiều tiện ích.</p></li>
          <li><strong>Ghi tên quà vào yêu cầu làm thiệp.</strong><p>Mở <a href="/yeu-cau-thiep">Gửi yêu cầu làm thiệp</a>. Trong ô <strong>Lời nhắn hoặc yêu cầu</strong>, ghi rõ, ví dụ “Mình muốn dùng Photo Booth và Tường ảnh khách mời”. Nếu đã có thiệp, gửi đội ngũ link thiệp công khai và tên quà muốn thêm.</p></li>
          <li><strong>Kiểm tra quà sau khi được cấp.</strong><p>Khi thiệp đã xuất bản và đội ngũ đã bật quà, mở <strong>link theo dõi riêng của chủ thiệp</strong>, chọn tab <strong>Quà cưới</strong>. Lấy mã QR hoặc link khách mời ngay trong tab này.</p></li>
        </GuideSteps>
        <details className="gg-details">
          <summary>Các bước dành cho quản trị viên</summary>
          <ol>
            <li>Mở <strong>Quản lý quà cưới</strong> trong Admin và chọn thiệp ở danh sách <strong>Thiệp đã xuất bản</strong>. Có thể tìm bằng phần cuối của link thiệp.</li>
            <li>Ở <strong>Live Board</strong>, tích <strong>Cấp Live Board cho thiệp này</strong>, thiết lập hạn dùng và bấm <strong>Lưu cấu hình</strong>.</li>
            <li>Ở <strong>Wedding Memories</strong>, tích <strong>Photo Booth</strong>, <strong>Tường ảnh khách mời</strong> hoặc cả hai, rồi bấm <strong>Lưu Wedding Memories</strong>.</li>
          </ol>
        </details>
      </div>
      <figure className="gg-figure">
        <div className="gg-request-preview">
          <img src={samplePhotos[1].src} alt={samplePhotos[1].alt} width={730} height={390} loading="lazy" decoding="async"/>
          <div className="gg-preview-body">
            <strong>Lời nhắn hoặc yêu cầu</strong>
            <p>Mình muốn dùng Photo Booth và Tường ảnh khách mời.</p>
          </div>
        </div>
        <figcaption>Ví dụ cách ghi quà muốn chọn trong yêu cầu làm thiệp.</figcaption>
      </figure>
    </section>

    <section className="mp-feature-wrap gg-section" id="live-board" aria-labelledby="gg-live">
      <div className="gg-copy">
        <h2 id="gg-live">Live Board</h2>
        <GuideSteps title="Chủ thiệp chuẩn bị màn chiếu">
          <li><strong>Lấy mã QR cho khách.</strong><p>Mở <strong>Quà cưới → Live Board → Mã QR gửi lời chúc</strong>. Bấm <strong>Tải mã QR để in</strong> và đặt mã ở bàn tiệc hoặc khu vực đón khách.</p></li>
          <li><strong>Mở màn chiếu.</strong><p>Bấm <strong>Tạo link trình chiếu</strong>. Mở link đó trên máy nối TV hoặc máy chiếu, rồi bấm <strong>Toàn màn hình</strong>. Khách dùng mã QR gửi lời chúc, còn thiết bị chiếu dùng link trình chiếu riêng.</p></li>
          <li><strong>Duyệt lời chúc.</strong><p>Trong <strong>Duyệt lời chúc</strong>, bấm <strong>Làm mới</strong> và <strong>Duyệt</strong> các lời chúc được phép chiếu. Nếu dùng <strong>Tự động duyệt</strong>, chế độ này áp dụng cho lời chúc mới gửi qua QR khi khách đồng ý trình chiếu.</p></li>
        </GuideSteps>
        <GuideSteps title="Khách mời gửi lời chúc">
          <li><strong>Quét QR gửi lời chúc.</strong><p>Nhập tên và nội dung. Nếu muốn đưa lời chúc lên màn hình tiệc, tích ô <strong>Cho phép chiếu tên và lời chúc tại tiệc sau khi được duyệt</strong>.</p></li>
          <li><strong>Bấm Gửi lời chúc.</strong><p>Chờ thông báo <strong>Đã gửi lời chúc</strong>. Lời chúc đã duyệt mới xuất hiện trên màn chiếu.</p></li>
        </GuideSteps>
      </div>
      <figure className="gg-figure">
        <div className="gg-live-preview">
          <img src={samplePhotos[0].src} alt={samplePhotos[0].alt} width={720} height={480} loading="lazy" decoding="async"/>
          <div className="gg-board-wish"><strong>Một người bạn</strong><p>Chúc hai bạn có thật nhiều ngày vui bên nhau!</p></div>
          <div className="gg-board-qr"><QrCode size={25} aria-hidden="true"/> QR gửi lời chúc</div>
        </div>
        <figcaption>Minh họa màn chiếu Live Board và vị trí mã QR.</figcaption>
      </figure>
    </section>

    <section className="mp-feature-wrap gg-section" id="photo-booth" aria-labelledby="gg-booth">
      <div className="gg-copy">
        <h2 id="gg-booth">Photo Booth</h2>
        <p>Chủ thiệp vào <strong>Quà cưới → Wedding Memories → QR Wedding Memories</strong>, chọn <strong>Mở trang dành cho khách</strong> để thử hoặc <strong>Tải mã QR</strong> để đặt tại tiệc.</p>
        <GuideSteps title="Khách mời chụp và tải ảnh">
          <li><strong>Mở trang chụp ảnh.</strong><p>Quét QR Wedding Memories hoặc QR trên Tường ảnh để vào thẳng trang chụp và chia sẻ. Nếu mở từ trang có hai tab, chọn <strong>Photo Booth</strong>.</p></li>
          <li><strong>Chọn bố cục ảnh.</strong><p>Chọn <strong>1 ảnh</strong>, <strong>3 ảnh dọc</strong> hoặc <strong>2×2</strong>. Khung sẽ theo phong cách thiệp và có tên cặp đôi cùng ngày cưới.</p></li>
          <li><strong>Chụp hoặc chọn ảnh có sẵn.</strong><p>Bấm <strong>Mở camera</strong> và cho phép dùng camera. Có thể bấm <strong>Đổi camera</strong>, rồi <strong>Chụp ảnh</strong> và đợi đếm ngược. Chụp đủ số ô trong khung. Nếu muốn ghép từ thư viện, bấm <strong>Chọn ảnh</strong>.</p></li>
          <li><strong>Chia sẻ từ ngay dưới khung.</strong><p>Nếu thiệp có Tường ảnh, tích <strong>Đồng ý chia sẻ ảnh và tên của mình lên Tường ảnh ngày cưới</strong>. Sau khi chụp xong, điền tên, thêm ghi chú nếu muốn và bấm <strong>Chia sẻ lên Tường ảnh</strong>.</p></li>
          <li><strong>Lưu ảnh đã ghép.</strong><p>Ảnh sẽ được tải khi ghép xong nếu trình duyệt cho phép. Bạn cũng có thể bấm <strong>Lưu ảnh</strong>, <strong>Tải JPG</strong> hoặc quét mã QR bằng thiết bị khác. QR tải ảnh có hạn 30 phút và mã cũ hết hiệu lực khi chụp lại.</p></li>
        </GuideSteps>
        <a className="mp-feature-link" href="/tinh-nang/qua-cuoi#wedding-memories">Thử bố cục khung Photo Booth</a>
      </div>
      <figure className="gg-figure">
        <div className="gg-booth-preview">
          <BoothFramePreview frame="editorial" layout="strip" names={['Cô dâu', 'Chú rể']} date="2027-11-20" lazy
            renderSlot={index => <img src={samplePhotos[index].src} alt={samplePhotos[index].alt} loading="lazy" decoding="async"/>}/>
        </div>
        <figcaption>Ảnh minh họa bố cục 3 ảnh dọc sau khi ghép khung.</figcaption>
      </figure>
    </section>

    <section className="mp-feature-wrap gg-section" id="tuong-anh" aria-labelledby="gg-wall">
      <div className="gg-copy">
        <h2 id="gg-wall">Tường ảnh khách mời</h2>
        <GuideSteps title="Khách mời gửi ảnh">
          <li><strong>Quét mã QR trên màn hình Tường ảnh.</strong><p>Bạn sẽ vào trang gửi ảnh. Nếu thiệp có Photo Booth, bạn có thể chụp tại đây hoặc mở <strong>Gửi nhiều ảnh có sẵn từ thiết bị</strong> để chọn tối đa 5 ảnh mỗi lượt.</p></li>
          <li><strong>Điền tên và bấm Chia sẻ lên Tường ảnh.</strong><p>Có thể thêm ghi chú. Tích ô đồng ý cho ảnh và tên xuất hiện. Ảnh được đăng ngay nếu chủ thiệp đã bật tự động duyệt, hoặc hiện sau khi chủ thiệp duyệt.</p></li>
        </GuideSteps>
        <GuideSteps title="Chủ thiệp duyệt và trình chiếu ảnh">
          <li><strong>Mở màn chiếu Tường ảnh.</strong><p>Trong <strong>Quà cưới → Wedding Memories</strong>, bấm <strong>Mở màn chiếu Tường ảnh</strong>. Trên máy nối TV hoặc máy chiếu, bấm <strong>Toàn màn hình</strong>. Ảnh đã duyệt tự luân phiên cùng tên và ghi chú của khách.</p></li>
          <li><strong>Chọn cách duyệt.</strong><p>Bật <strong>Tự động duyệt ảnh mới</strong> nếu muốn đăng ảnh mới ngay khi khách đã đồng ý chia sẻ. Ảnh gửi trước đó giữ trạng thái hiện tại.</p></li>
          <li><strong>Mở mục Duyệt ảnh khách mời.</strong><p>Trong link theo dõi riêng, vào <strong>Quà cưới → Wedding Memories → Duyệt ảnh khách mời</strong>. Bấm <strong>Làm mới</strong> để lấy ảnh mới gửi.</p></li>
          <li><strong>Chọn ảnh muốn đăng.</strong><p>Bấm <strong>Duyệt</strong> để hiện ảnh hoặc <strong>Ẩn</strong> để gỡ khỏi tường. Dùng <strong>Xóa</strong> khi muốn bỏ hẳn ảnh đã gửi.</p></li>
        </GuideSteps>
      </div>
      <figure className="gg-figure">
        <div className="gg-wall-preview">
          <strong className="gg-wall-preview__title">Tường ảnh ngày cưới</strong>
          <div className="gg-wall-preview__photos">
            {samplePhotos.slice(0, 2).map((photo, index) => <div key={photo.src} className="wm-polaroid">
              <img src={photo.src} alt={photo.alt} width={200} height={250} loading="lazy" decoding="async"/>
              <strong>{index === 0 ? 'Mai Anh' : 'Hoàng Linh'}</strong>
              <span>{photo.caption}</span>
            </div>)}
          </div>
          <div className="gg-wall-preview__qr"><QrCode size={25} aria-hidden="true"/> QR chụp và gửi ảnh</div>
        </div>
        <figcaption>Minh họa màn chiếu với tên, ghi chú của khách và vị trí mã QR.</figcaption>
      </figure>
    </section>

    <section className="mp-feature-wrap gg-help" aria-labelledby="gg-help">
      <h2 id="gg-help">Khi thao tác bị gián đoạn</h2>
      <details className="gg-details"><summary>Không thấy tab Quà cưới</summary><p>Mở đúng link theo dõi riêng của chủ thiệp. Link chia sẻ danh sách phản hồi hoặc lời chúc chỉ dùng để xem. Nếu mở đúng link mà chưa thấy tiện ích, kiểm tra với đội ngũ xem quà đã được bật cho thiệp chưa.</p></details>
      <details className="gg-details"><summary>Photo Booth không mở được camera</summary><p>Kiểm tra quyền camera của trang. Nếu đang mở bên trong ứng dụng nhắn tin, thử mở link trong Safari hoặc Chrome. Bạn vẫn có thể bấm <strong>Chọn ảnh</strong> để ghép ảnh từ thư viện.</p></details>
      <details className="gg-details"><summary>QR tải ảnh hết hạn</summary><p>Nếu ảnh kết quả còn trên màn hình, bấm <strong>Lưu ảnh</strong> hoặc <strong>Thử tạo lại QR</strong>. Nếu đã rời trang và chưa lưu ảnh, mở lại Photo Booth để tạo lượt chụp mới.</p></details>
    </section>
  </>;
}

export function WeddingGiftGuidePage() {
  return <div className="mp-feature-page gg-page">
    <Navigation/>
    <main><WeddingGiftGuideContent/></main>
  </div>;
}
