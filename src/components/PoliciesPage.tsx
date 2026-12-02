import { ArrowLeft, FileText, ShieldCheck, WalletCards, Mail } from 'lucide-react';
import { Navigation } from './Navigation';
import { EnhancedFooter } from './EnhancedFooter';

const policies = {
  '/dieu-khoan': {
    icon: FileText, label: 'Điều khoản sử dụng', intro: 'Những điều cần biết khi tạo, đặt thiết kế, xuất bản và chia sẻ thiệp cưới online.',
    sections: [
      ['Phạm vi dịch vụ', 'Wedding Invitation MP cung cấp mẫu thiệp online, công cụ tạo bản demo và dịch vụ thiết kế theo yêu cầu. Bản demo dùng để xem trước; phạm vi thiết kế, tính năng, giá, thời hạn sử dụng link, số lần chỉnh sửa và thời điểm bàn giao của đơn hàng sẽ được xác nhận trước khi thanh toán.'],
      ['Thông tin và nội dung do bạn cung cấp', 'Bạn chịu trách nhiệm về tính chính xác của lịch cưới, địa chỉ, thông tin nhận quà và quyền sử dụng ảnh, nhạc, video, tên hoặc nội dung của người khác. Không đăng nội dung trái pháp luật, xâm phạm quyền riêng tư, giả mạo hoặc gây ảnh hưởng tới người khác.'],
      ['Chia sẻ và xuất bản thiệp', 'Người nhận link thiệp có thể chuyển tiếp link. Chỉ đưa thông tin bạn muốn chia sẻ cho khách mời lên thiệp; giữ riêng link quản lý RSVP, lời chúc và thông tin quản trị. Bản demo có thể có thời hạn được thông báo khi cung cấp.'],
      ['Tài nguyên và quyền sử dụng', 'Mẫu, mã nguồn, ảnh minh họa và nội dung của bên thứ ba có thể thuộc các chủ sở hữu khác nhau. Quyền sử dụng mẫu và tài nguyên bàn giao theo phạm vi gói đã xác nhận, không mặc nhiên chuyển giao quyền sở hữu mã nguồn hoặc tài nguyên của bên thứ ba.'],
      ['Hỗ trợ và thay đổi', 'Nếu gặp lỗi hoặc cần cập nhật nội dung, hãy liên hệ đội ngũ kèm link thiệp hoặc mã yêu cầu. Các điều khoản mới không làm mất các quyền đã được thỏa thuận hoặc quyền theo quy định pháp luật.'],
    ],
  },
  '/chinh-sach-bao-mat': {
    icon: ShieldCheck, label: 'Chính sách bảo mật dữ liệu', intro: 'Cách thông tin được sử dụng trong quá trình gửi yêu cầu, thiết kế thiệp và tiếp nhận phản hồi khách mời.',
    sections: [
      ['Thông tin có thể được xử lý', 'Thông tin liên hệ (tên, số điện thoại, email), thông tin lễ cưới, ảnh/video do khách hàng cung cấp; tên, lựa chọn tham dự và lời chúc khách mời khi sử dụng những tính năng tương ứng. Bản nháp có thể được lưu trên thiết bị của bạn.'],
      ['Mục đích sử dụng', 'Tiếp nhận yêu cầu, liên hệ tư vấn, tạo bản demo, chỉnh sửa và bàn giao thiệp; hiển thị nội dung theo lựa chọn của khách hàng; lưu và hiển thị RSVP, lời chúc, hỗ trợ vận hành và xử lý sự cố. Chỉ cung cấp dữ liệu cần thiết cho các mục đích này.'],
      ['Lưu trữ và dịch vụ bên thứ ba', 'Website được triển khai trên Vercel và sử dụng Supabase để xác thực, lưu dữ liệu và ảnh. Khi bật đồng bộ, ảnh có thể có bản sao trong Google Drive riêng. Google Maps, YouTube, Google Fonts và các dịch vụ tạo QR có thể nhận thông tin kỹ thuật cần thiết khi bạn sử dụng nội dung tương ứng. Dịch vụ bên thứ ba áp dụng chính sách riêng.'],
      ['Phạm vi chia sẻ', 'Quản trị viên được cấp quyền xử lý hồ sơ. Khách mời có thể thấy nội dung được chủ thiệp chọn để hiển thị; người có link chia sẻ riêng có thể xem dữ liệu tương ứng. Không công khai hoặc chuyển tiếp link quản lý nếu không có quyền.'],
      ['Ảnh bản nháp và đánh giá', 'Khi bạn đồng ý tải ảnh trong Studio, ảnh gốc được lưu trong kho riêng tư; bản ảnh web có link truy cập ngẫu nhiên hiệu lực 30 ngày. Người có link có thể xem ảnh web, vì vậy chỉ chia sẻ với người bạn tin tưởng. Sau khi hết hạn, ảnh không được cung cấp qua link bản nháp; việc dọn kho được thực hiện theo quy trình quản trị. Đánh giá chỉ công khai nếu bạn đồng ý và được quản trị viên duyệt. Link tra cứu yêu cầu và link khách mời cá nhân hóa có mã riêng; chỉ chia sẻ với đúng người. Nguồn truy cập dạng kênh (ví dụ Facebook, Zalo hoặc truy cập trực tiếp) có thể được ghi cùng yêu cầu để thống kê, không lưu toàn bộ địa chỉ trang giới thiệu.'],
      ['Ảnh khách mời và Photo Booth', 'Photo Booth cần quyền camera khi bạn chọn mở camera. Ảnh ghép được tải về thiết bị và bản QR giữ tạm tối đa 30 phút. QR lượt trước hết hiệu lực khi chụp lại trong cùng phiên. Bạn có thể chọn chia sẻ ảnh và tên lên tường ảnh. Chủ thiệp duyệt trước khi hiển thị và có thể ẩn hoặc xóa ảnh. Ảnh trên tường được lưu để phục vụ album của thiệp và chịu thời hạn của thiệp.'],
      ['Thời gian lưu trữ và quyền của bạn', 'Phiên tải ảnh chưa hoàn tất hết hạn sau 24 giờ theo cấu hình hiện tại. Hồ sơ đã gửi được lưu với mục đích thiết kế, bàn giao, hỗ trợ và thực hiện nghĩa vụ liên quan. Bạn có thể liên hệ để yêu cầu truy cập, sửa, xóa, hạn chế xử lý hoặc rút lại sự đồng ý theo quy định và điều kiện áp dụng; yêu cầu sẽ được xác minh trước khi xử lý.'],
      ['Bảo mật và liên hệ', 'Website áp dụng xác thực quản trị và các biện pháp hạn chế truy cập. Không có hệ thống nào bảo đảm an toàn tuyệt đối; nếu nghi ngờ dữ liệu hoặc link quản lý bị lộ, hãy thông báo sớm qua email bên dưới.'],
    ],
  },
  '/chinh-sach-dich-vu': {
    icon: WalletCards, label: 'Thanh toán & hỗ trợ', intro: 'Thông tin về xác nhận đơn hàng, chỉnh sửa, bàn giao, hủy và hoàn tiền.',
    sections: [
      ['Báo giá và xác nhận', 'Hãy kiểm tra tên gói, mẫu, tính năng, phần tùy chỉnh, giá cuối cùng, thời gian bàn giao và thời hạn link trước khi xác nhận đơn hàng. Chi phí phát sinh (nếu có) cần được thông báo và thống nhất trước.'],
      ['Thanh toán an toàn', 'Chỉ thanh toán theo thông tin được Wedding Invitation MP xác nhận trong cuộc trao đổi về đơn hàng. Kiểm tra người nhận và số tiền trước khi chuyển; lưu chứng từ để đối chiếu. Website không yêu cầu bạn cung cấp mật khẩu ngân hàng hoặc mã OTP.'],
      ['Chỉnh sửa và bàn giao', 'Đội ngũ sẽ xác nhận phạm vi chỉnh sửa và hình thức bàn giao theo gói. Khách hàng cần kiểm tra tên, thời gian, địa điểm, thông tin nhận quà và link trước khi chia sẻ rộng rãi.'],
      ['Hủy yêu cầu và hoàn tiền', 'Liên hệ đội ngũ kèm mã yêu cầu và chứng từ thanh toán. Việc hủy, đổi hoặc hoàn tiền được xem xét theo thỏa thuận đã xác nhận, tiến độ công việc, phần dịch vụ đã thực hiện và quy định pháp luật áp dụng. Không mặc nhiên áp dụng một tỷ lệ hoàn tiền nếu chưa được thông báo và thống nhất.'],
      ['Khiếu nại và hỗ trợ', 'Gửi email mô tả sự cố, mã yêu cầu và thông tin cần thiết. Đội ngũ sẽ xác minh và trao đổi cách xử lý; các quyền của khách hàng theo quy định pháp luật vẫn được bảo lưu.'],
    ],
  },
} as const;

export function PoliciesPage({ path }: { path: keyof typeof policies }) {
  const policy = policies[path];
  const Icon = policy.icon;
  return <div className="policy-page"><Navigation />
    <main className="policy-main">
      <a href="/" className="policy-back"><ArrowLeft size={16}/> Trang chủ</a>
      <div className="policy-hero"><span className="policy-icon"><Icon/></span><p>WEDDING INVITATION MP · THÔNG TIN DỊCH VỤ</p><h1>{policy.label}</h1><p>{policy.intro}</p></div>
      <div className="policy-layout"><nav aria-label="Các chính sách" className="policy-nav">{Object.entries(policies).map(([url, item])=><a key={url} href={url} aria-current={url===path?'page':undefined}>{item.label}</a>)}</nav>
        <article className="policy-content">{policy.sections.map(([title,body],index)=><section key={title}><span>{String(index+1).padStart(2,'0')}</span><h2>{title}</h2><p>{body}</p></section>)}<div className="policy-contact"><Mail/><div><h2>Cần hỗ trợ hoặc giải đáp?</h2><a href="mailto:wedding.invitation.mp@gmail.com">wedding.invitation.mp@gmail.com</a></div></div></article>
      </div>
    </main><EnhancedFooter/></div>;
}
