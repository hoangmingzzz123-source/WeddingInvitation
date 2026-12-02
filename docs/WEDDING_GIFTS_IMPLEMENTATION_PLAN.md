# Wedding Gifts · Kế hoạch triển khai

Đối chiếu source Wedding Invitation MP ngày 02/12/2026. Phạm vi tài liệu gồm thiết kế sản phẩm, cấu trúc dữ liệu đề xuất và tiêu chí nghiệm thu. Các giới hạn vận hành bên dưới là mức thử nghiệm cần đo trước khi đưa vào gói bán.

## 1. Ba nhóm quà, năm tính năng

| Quà | Giá trị theo hành trình cưới | Tính năng | Dữ liệu dùng chung |
| --- | --- | --- | --- |
| Live Board | Trình chiếu tại tiệc | Bong bóng lời chúc, QR gửi lời chúc, màn hình trình chiếu riêng | `invitation_wishes` |
| Wedding Memories | Tương tác tại tiệc và lưu ảnh sau tiệc | Memory Wall thu thập ảnh, Photo Booth tạo ảnh có khung | Một album ảnh khách mời cho mỗi thiệp |
| Wedding Guestbook | Viết trước và trong tiệc, lưu giữ sau tiệc | Sổ lưu bút điện tử, Wish Book xuất PDF | `invitation_wishes` và phần đính kèm của bản ghi lời chúc |

Thư “Quà từ chúng mình” là một nội dung thuộc Gift Center. Wish Book có thể đưa chính thư đó vào PDF theo lựa chọn của chủ thiệp. QR tổng dẫn đến trang dành cho khách mời. QR trên màn chiếu mở thẳng mục gửi lời chúc.

## 2. Đối chiếu source

| Hạng mục | Đã có | Phần cần phát triển |
| --- | --- | --- |
| Nhận lời chúc | [Schema `invitation_wishes`](../supabase/migrations/202611070002_invitation_wishes.sql#L1) lưu tên, nội dung, thời gian theo `demo_id`. [API gửi lời chúc](../api/customer-media.ts#L685) kiểm tra slug và hạn thiệp. | Giữ API gửi hiện tại làm luồng cơ bản. Thêm trạng thái kiểm duyệt và xác nhận được phép trình chiếu. Văn bản, chữ ký, ảnh viết tay cùng thuộc một lời chúc. |
| Trang chủ thiệp | [Trang theo dõi](../src/components/PublicInvitationTrackingPage.tsx#L36) hỗ trợ owner proof, Lời chúc và RSVP. [API theo dõi](../api/customer-media.ts#L751) trả cả lời chúc lẫn RSVP. | Thêm Gift Center vào chế độ chủ thiệp đã xác thực. Hiện lối tắt Live Board khi được cấp quyền. Dùng token trình chiếu riêng, có thể thu hồi. |
| Riêng tư | [API chia sẻ lời chúc](../api/customer-media.ts#L804) đã có token riêng, trả tên và nội dung. | Dùng cùng kiểu phân quyền nhưng tạo token và DTO dành cho Live Board. Trả ảnh nền và lời chúc đã duyệt, không gửi thông tin RSVP, danh sách khách, token chủ thiệp hoặc thông tin liên hệ. |
| Upload ảnh | [Khách hàng tải ảnh](../src/lib/customerPhotoUpload.ts#L1) dùng TUS, tiến trình upload và URL ký. [Storage helpers](../server/customerMedia.ts#L1) quản lý bucket và ký URL tải. | Tái dùng lớp upload và ký URL. Bucket riêng cho ảnh khách mời với quyền theo thiệp, kiểm duyệt, quota, riêng tư và vòng đời riêng. Luồng ảnh dịch vụ hiện tại áp dụng quyền theo đơn hàng. |
| Giá và gói | [Bảng giá](../src/components/admin/PackagePricingManager.tsx#L7) cấu hình giá gốc, giá ưu đãi, đồng giá. [Supabase](../src/lib/supabaseRest.ts#L447) lưu bảng giá công khai. | Mapping gói → quyền Gift riêng với bảng giá. Chốt quyền khi bàn giao hoặc khi admin cấp, ghi nguồn cấp và lịch sử. Thay giá công khai không thu hồi quà đã cấp. |
| Định tuyến | [Router](../src/Router.tsx#L247) tách màn theo dõi, RSVP và lời chúc. | Lazy-load trang Gift Center và trình chiếu. Đăng ký ngoại lệ đo nguồn truy cập, noindex, không cache dữ liệu riêng, chính sách CSP theo route. |

## 3. Kiến trúc và quyền truy cập

| Khái niệm | Thiết kế đề xuất |
| --- | --- |
| Danh mục | Ba mã `LIVE_BOARD`, `WEDDING_MEMORIES`, `WEDDING_GUESTBOOK`. Bật tắt ở cấp tính năng: `live_board`, `memory_wall`, `photo_booth`, `guestbook`, `wish_book`. Giá trị quà trên trang bán hàng và quyền truy cập được quản lý riêng. |
| Quyền theo thiệp | Mỗi quyền gắn với thiệp xuất bản hoặc `demo_id` có ràng buộc đến đúng thiệp, tính năng, trạng thái, nguồn cấp, thời điểm và hạn. Admin có thể thu hồi quyền cụ thể. Quyền gói, ưu đãi và cấp tay được lưu theo đơn hoặc lần bàn giao. |
| Đọc và ghi | Server kiểm tra quyền trên mọi thao tác. Admin dùng phiên admin, chủ thiệp dùng owner proof theo thiệp với khả năng xoay link, khách dùng token theo phạm vi. Tách khách gửi nội dung, thiết bị chiếu và chủ thiệp. Không cho trình duyệt khách truy vấn bảng dữ liệu trực tiếp. |
| Kiểm duyệt | Chung trải nghiệm duyệt, ẩn và báo cáo cho lời chúc lẫn ảnh. Mỗi loại có trạng thái trong bảng của mình. Lời chúc cũ vẫn xem được qua luồng hiện hành. Chủ thiệp có thể chọn duyệt lời chúc cũ để chiếu. Ảnh và lời chúc mới chỉ xuất hiện công khai khi đáp ứng điều kiện đồng ý và duyệt. |
| Token | `/tracking/<token>#owner=…` dùng quản lý. Đề xuất `/gifts/live/<token>` chỉ đọc trình chiếu và `/gifts/guest/<token>` cho khách. Token ngẫu nhiên, lưu hash, hết hạn và xoay độc lập. QR không chứa owner proof. |
| Hạn | Tách hạn thiệp, hạn khách góp ảnh và hạn chủ thiệp tải bản lưu. Đề xuất thử nghiệm nhận ảnh đến ngày cưới + 7 ngày, chủ thiệp tải đến + 90 ngày. Cho phép chỉnh theo gói. Hạn hiển thị theo múi giờ Việt Nam, lưu và so sánh theo UTC. |
| Dữ liệu nhạy cảm | Giới hạn trường trả ra theo route. Kiểm tra MIME và kích thước máy chủ, giới hạn lượt gửi, thêm cơ chế hủy cấp quyền và xóa dữ liệu. Xác nhận trước khi nối ảnh Photo Booth vào album. Log định danh kỹ thuật, tránh ghi nội dung lời chúc và token. |

## 4. Giai đoạn triển khai

| Giai đoạn | Phạm vi bản đầu | Điều kiện nghiệm thu |
| --- | --- | --- |
| 0 · Foundation | Danh mục, grant theo thiệp và theo gói, admin cấp/thu hồi, Gift Center, thư đội ngũ, QR tổng. Cấp tay thử nghiệm trước khi giới thiệu trên trang bán. | Thiệp cũ tiếp tục vận hành. Chủ thiệp chỉ thấy quyền đã cấp. Mọi endpoint kiểm tra quyền, hạn và đúng thiệp. Sửa giá không đổi quyền cũ. |
| 1 · Live Board | Một theme Romantic Glass. Ảnh cưới phủ nền, tiêu đề, QR, bong bóng có tên và lời chúc, phát/dừng, link trình chiếu, toàn màn hình và chế độ chiếu vừa cửa sổ. | 4–6 bong bóng trên điện thoại, mặc định 8 trên màn chiếu, cấu hình tối đa 20 khi đủ chỗ. Không chồng khung hoặc che tâm ảnh. Có lời chúc mới trong 5–8 giây khi mạng tốt và đã duyệt. Kiểm thử chiếu liên tục ít nhất 2 giờ ở 1080p. |
| 2 · Memory Wall | Batch upload, tiến trình và tiếp tục khi mất mạng, quản lý duyệt, thumbnail, Polaroid/masonry, xem chi tiết. | Ảnh chưa duyệt chỉ chủ thiệp xem được. Quota kiểm soát cả file đang tải. Thử giới hạn 200 ảnh và 500 MB mỗi thiệp, ảnh xuất màn hình dài tối đa 2.560 px. Tải ZIP theo job hoặc theo phần khi album lớn. |
| 3 · Photo Booth | Classic Polaroid và Korean Photobooth trước. Camera trước/sau, chọn ảnh, đếm ngược, kéo/zoom, xuất 1:1 và dải ảnh, chia sẻ tùy chọn. | Safari iPhone, Chrome Android và luồng chọn ảnh trong Zalo/Facebook đều có đường hoàn tất. Ảnh được ghép và xuất trên thiết bị. Chỉ upload sau khi khách chọn gửi vào Memory Wall. |
| 4 · Guestbook | Bìa cá nhân hóa, lời chúc hiện có, đọc sổ và danh sách tìm nhanh, tương tác lật trang. Thêm viết tay, chữ ký và sticker sau khi luồng văn bản ổn định. | Đọc được lời chúc cũ. Gửi đúng một bản ghi mỗi lần gửi, retry an toàn. Có chế độ đọc ít chuyển động. Nội dung chữ ký và viết tay được đưa vào quyền tải/xóa. |
| 5 · Wish Book | Bìa, danh sách lời chúc chọn xuất, phân trang, A4/A5, xem trước, PDF tiếng Việt và thư đội ngũ tùy chọn. | PDF nhúng font có đủ dấu tiếng Việt, không cắt câu hoặc chữ ký qua trang, hình ảnh đủ nét. Với giọng nói/video ở bản sau, chỉ tạo QR khi chủ thiệp cho phép và link nội dung có hạn sử dụng minh bạch. |

P1 cho Live Board gồm tốc độ, màu, ảnh nền thay thế và các theme Luxury Night, Floating Love, Floral Garden, Minimal Wedding. P1 cho Memory Wall gồm mục yêu thích và slideshow. Bản sau của Photo Booth bổ sung Magazine, Newspaper, Film Strip, Floral, Minimal Luxury, Cute Couple cùng bộ lọc. Giọng nói và video thuộc đợt riêng sau khi có hạn mức và luồng quyền riêng tư cho media.

## 5. Cách làm Live Board đầu tiên

1. Thêm danh mục và grant với seed mặc định tắt. Cấp thử cho một thiệp staging. Cho chủ thiệp tạo/thu hồi link chiếu trong Gift Center.
2. Thêm kiểm duyệt vào bảng lời chúc và truy vấn có cursor theo `created_at,id`. Màn chiếu tải từng lô, ưu tiên vài lời chúc mới ở vòng kế tiếp, sau đó quay về hàng đợi cũ để toàn bộ lời chúc có lượt. Khi bỏ duyệt, loại khỏi màn chiếu và danh sách đang chờ. Không dùng số bong bóng làm giới hạn tổng.
3. Dùng các ô chiếu có chỗ cố định, vùng tránh khuôn mặt, chiều cao giới hạn, hiệu ứng CSS trên opacity/transform. Lời chúc dài có bản rút gọn trên màn chiếu và nội dung đầy đủ trong sổ lưu bút. Giảm số ô khi màn nhỏ hoặc lời chúc dài. Chế độ giảm chuyển động dùng chuyển cảnh nhẹ.
4. Poll API theo cursor 5–8 giây, một request đang chạy mỗi lần, hủy khi rời trang, giảm tần suất khi tab ẩn và backoff khi mất mạng. Khi resume hoặc phát hiện đổi trạng thái, đồng bộ lại snapshot. Nếu đo được nhu cầu nhiều màn chiếu đồng thời, thử private Supabase Broadcast theo mỗi thiệp với RLS và polling dự phòng.
5. QR dẫn đến form gửi lời chúc/Guestbook hiện tại. Thử link giả, thu hồi link tại tiệc, camera QR, reset ảnh nền, mở toàn màn hình, xoay thiết bị, reconnect, màn hình có 0 và 500+ lời chúc, giảm chuyển động và hoạt động liên tục.

## 6. Storage và khả năng tương thích

- Ảnh khách mời lên trực tiếp Supabase bằng URL ký có thời hạn. Giữ đối tượng chưa duyệt trong bucket private. Tạo thumbnail, dọn file thất lạc sau upload lỗi và kiểm soát tổng bytes bằng cơ chế giữ quota khi cấp phiên upload rồi xác nhận khi hoàn tất. Với ZIP lớn, tạo file nền rồi trả link tải ký thay vì gửi cả file qua Function.
- Ví dụ dung lượng 200 ảnh × 1,5 MB cộng 200 thumbnail × 0,15 MB là khoảng 330 MB mỗi thiệp. Tải ZIP và các lượt mở ảnh lớn tăng lưu lượng tải ra. Đo riêng số thiệp, dung lượng đang lưu, egress thumbnail, egress ảnh gốc, số lần export trước khi quyết định gói 2 GB.
- Photo Booth mở camera qua HTTPS sau thao tác của khách. Hỗ trợ chọn ảnh khi quyền bị từ chối hoặc trình duyệt nhúng không cấp camera. Canvas xuất Blob, đóng camera khi rời trang, giải phóng object URL, hạn chế ảnh quá lớn trên thiết bị thiếu bộ nhớ.
- Chế độ fullscreen gọi API từ nút bấm. Nếu không được hỗ trợ, trình chiếu vẫn dùng bố cục phủ vùng hiển thị. Thử trên Safari iPhone, Chrome Android, Zalo, Facebook và trình duyệt kết nối TV/máy chiếu trước khi mở rộng.

## 7. Tài liệu tham chiếu

- [Supabase Storage · TUS resumable uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)
- [Supabase Storage · Quyền bucket và URL ký](https://supabase.com/docs/guides/storage/buckets/fundamentals)
- [Supabase Realtime · Broadcast và Postgres Changes](https://supabase.com/docs/guides/realtime/subscribing-to-database-changes)
- [Supabase · Cách tính lưu lượng tải ra](https://supabase.com/docs/guides/platform/manage-your-usage/egress)
- [Vercel · Giới hạn payload Function](https://vercel.com/docs/errors/function_payload_too_large)
- [MDN · Quyền camera và HTTPS](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [MDN · Xuất ảnh Canvas thành Blob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)
- [MDN · Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen)
