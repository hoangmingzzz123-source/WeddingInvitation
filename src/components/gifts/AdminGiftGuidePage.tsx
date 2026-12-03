import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, Gift } from 'lucide-react';
import { getAdminProfile, readAdminSession, refreshAdminSession } from '../../lib/supabaseRest';
import { giftError } from './giftClient';
import chooseImage from './admin-guide/choose.webp';
import liveImage from './admin-guide/live-board.webp';
import memoriesImage from './admin-guide/memories.webp';
import ownerImage from './admin-guide/handoff.webp';
import verifyImage from './admin-guide/verify.webp';
import './weddingGifts.css';
import './adminGiftGuide.css';

const sections = [
  { id: 'chon-thiep', title: 'Chọn thiệp' },
  { id: 'cap-live-board', title: 'Cấp Live Board' },
  { id: 'cap-wedding-memories', title: 'Bật Wedding Memories' },
  { id: 'ban-giao', title: 'Bàn giao cho chủ thiệp' },
  { id: 'kiem-tra', title: 'Kiểm tra trước buổi tiệc' },
] as const;

function AdminGuideStep({ id, title, image, caption, children }: {
  id: string; title: string; image: string; caption: string; children: ReactNode;
}) {
  return <section id={id} className="ag-guide__step" aria-labelledby={id + '-title'}>
    <div className="ag-guide__instructions">
      <h2 id={id + '-title'}>{title}</h2>
      <ol>{children}</ol>
    </div>
    <figure>
      <img src={image} alt="" loading="lazy" decoding="async" width={960} height={660}/>
      <figcaption>{caption}</figcaption>
    </figure>
  </section>;
}

export function AdminGiftGuideContent() {
  return <main className="wg-admin ag-guide">
    <div className="wg-actions ag-guide__links">
      <a href="/admin" className="wg-secondary"><ArrowLeft size={16} aria-hidden="true"/> Quay lại Admin</a>
      <a href="/admin/gifts" className="wg-primary"><Gift size={16} aria-hidden="true"/> Quản lý quà cưới</a>
    </div>
    <header className="wg-center__title"><BookOpen aria-hidden="true"/>
      <div><h1>Thiết lập quà cưới cho từng thiệp</h1><p>Từ bước cấp quà đến bàn giao và thử QR với khách mời.</p></div>
    </header>
    <nav className="ag-guide__index" aria-label="Mục lục thiết lập quà cưới">
      {sections.map(({ id, title }) => <a key={id} href={'#' + id}>{title}</a>)}
    </nav>

    <AdminGuideStep {...sections[0]} image={chooseImage} caption="Nhập phần cuối của link rồi chọn thiệp trong danh sách đã xuất bản.">
      <li>Vào <strong>Admin → Quản lý quà cưới</strong>. Chuẩn bị đường dẫn công khai của thiệp đã xuất bản.</li>
      <li>Với link ví dụ <code>/invite/mai-anh-hoang-linh</code>, nhập <code>mai-anh-hoang-linh</code> vào ô tìm kiếm rồi bấm <strong>Tìm thiệp</strong>.</li>
      <li>Chọn đúng mục trong <strong>Thiệp đã xuất bản</strong>. Đối chiếu tên cặp đôi trong thẻ cấu hình trước khi lưu.</li>
    </AdminGuideStep>

    <AdminGuideStep {...sections[1]} image={liveImage} caption="Tích quyền Live Board, kiểm tra hạn và nhịp trình chiếu, sau đó lưu.">
      <li>Tích <strong>Cấp Live Board cho thiệp này</strong>. Để trống <strong>Hạn dùng theo giờ Việt Nam</strong> để dùng theo hạn của thiệp.</li>
      <li>Chọn số lời chúc hiện cùng lúc từ <strong>2–8</strong> và nhịp đưa lời chúc lên từ <strong>6–24 giây</strong>. Khi cần, nhập thư chúc mừng của đội ngũ.</li>
      <li>Bấm <strong>Lưu cấu hình</strong> và chờ thông báo đã lưu đúng mã thiệp. Bỏ tích và lưu để ngừng Live Board cho thiệp đã chọn.</li>
    </AdminGuideStep>

    <AdminGuideStep {...sections[2]} image={memoriesImage} caption="Chọn Photo Booth, Tường ảnh khách mời hoặc cả hai rồi lưu Wedding Memories.">
      <li>Tích <strong>Photo Booth</strong> để khách mở camera hoặc chọn ảnh có sẵn và ghép khung của thiệp.</li>
      <li>Tích <strong>Tường ảnh khách mời</strong> để nhận và chiếu ảnh đã duyệt. Bật cả hai để khách có thể gửi ảnh đã ghép lên Tường ảnh ngay dưới khung.</li>
      <li>Trong <strong>Chữ trên khung Riêng mẫu thiệp</strong>, sửa dòng đầu và dòng phụ rồi xem trước các bố cục. Có thể lưu chữ ngay khi Photo Booth còn tắt.</li>
      <li>Bấm <strong>Lưu Wedding Memories</strong>. Kiểm tra thông báo đã lưu rồi mở lại thiệp đã chọn để đối chiếu.</li>
    </AdminGuideStep>

    <AdminGuideStep {...sections[3]} image={ownerImage} caption="Chủ thiệp nhận QR, mở màn chiếu và quản lý ảnh trong tab Quà cưới.">
      <li>Gửi riêng cho chủ thiệp <strong>link theo dõi của chủ thiệp</strong>. Mở tab <strong>Quà cưới</strong> để kiểm tra các quà đã cấp.</li>
      <li>Ở <strong>Live Board</strong>, tạo link trình chiếu và tải QR gửi lời chúc. Ở <strong>Wedding Memories</strong>, tải <strong>QR Wedding Memories</strong> hoặc mở <strong>Mở màn chiếu Tường ảnh</strong>.</li>
      <li>Chủ thiệp chọn duyệt thủ công hoặc bật <strong>Tự động duyệt ảnh mới</strong>. Nếu nút tự duyệt bị khóa và báo cần cập nhật dữ liệu, kiểm tra migration <code>202612020009_wedding_memory_photo_auto_approval.sql</code>.</li>
    </AdminGuideStep>

    <AdminGuideStep {...sections[4]} image={verifyImage} caption="Thử riêng màn hình của khách mời và màn chiếu bằng hai thiết bị.">
      <li>Quét QR bằng điện thoại. Thử gửi một lời chúc hoặc ảnh mẫu và tích ô đồng ý chia sẻ nếu muốn kiểm tra phần trình chiếu.</li>
      <li>Mở link màn chiếu trên thiết bị nối TV hoặc máy chiếu. Nếu dùng duyệt thủ công, duyệt nội dung thử trong tab <strong>Quà cưới</strong> rồi kiểm tra màn chiếu.</li>
      <li>Ẩn nội dung thử nếu cần. Giữ QR gửi nội dung ở bàn tiệc và dùng link trình chiếu trên thiết bị chiếu.</li>
    </AdminGuideStep>
  </main>;
}

export function AdminGiftGuidePage() {
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const session = readAdminSession();
    if (!session) {
      setError('Đăng nhập bằng tài khoản quản trị để xem hướng dẫn thiết lập.');
      return;
    }
    let active = true;
    refreshAdminSession(session).then(getAdminProfile)
      .then(() => { if (active) setAuthorized(true); })
      .catch(reason => { if (active) setError(giftError(reason)); });
    return () => { active = false; };
  }, []);

  if (!authorized) return <main className="wg-state">
    <BookOpen aria-hidden="true"/>
    <h1 role={error ? 'alert' : 'status'}>{error || 'Đang kiểm tra quyền quản trị…'}</h1>
    {error && <a className="wg-secondary" href="/admin/login">Đăng nhập Admin</a>}
  </main>;

  return <AdminGiftGuideContent/>;
}
