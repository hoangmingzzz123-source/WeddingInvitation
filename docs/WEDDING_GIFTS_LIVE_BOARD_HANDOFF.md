# Wedding Gifts · Thử nghiệm Live Board

## Kích hoạt

1. Triển khai nhánh `Update-UI`.
2. Nếu Supabase đã chạy [migration Live Board ban đầu](../supabase/migrations/202612020001_wedding_gifts_live_board.sql), chỉ chạy [migration Tự động duyệt](../supabase/migrations/202612020003_live_board_auto_approval.sql). Thử trên staging trước. Tự động duyệt mặc định tắt và chỉ áp dụng cho lời chúc mới gửi qua QR khi khách đồng ý trình chiếu.
3. Tại **Quản trị → Quản lý quà cưới**, chọn một thiệp đã xuất bản, bật Live Board, điền cấu hình và lưu. Hạn hiệu lực là thời điểm sớm hơn giữa hạn thiệp và hạn Live Board. Hạn ngày tùy chọn tính đến cuối ngày theo giờ Việt Nam.
4. Mở **link theo dõi dành cho chủ thiệp** có mã owner đi kèm. Trong **Quà cưới**, mở **Live Board**. Tạo link trình chiếu, lưu link cho thiết bị trình chiếu và tải QR để in nếu cần.
5. Dùng QR thử gửi một lời chúc có đồng ý cho trình chiếu. Làm mới danh sách trong Gift Center, duyệt một lời chúc hoặc chọn nhiều mục và duyệt cùng lúc. Thử ẩn, bật tự động duyệt và gửi lại một lời chúc có đồng ý qua QR. Thử thu hồi link để xác nhận màn chiếu dừng.

## Phạm vi bản thử nghiệm

- Danh mục ba nhóm quà, cấp thủ công **Live Board**, thư đội ngũ tùy từng thiệp và QR gửi lời chúc.
- Link trình chiếu chỉ đọc lời chúc đã duyệt. Tạo link mới vô hiệu hóa link cũ. Link hiện tại được nhớ trong phiên trình duyệt chủ thiệp đã tạo link. Việc thu hồi và kiểm tra hạn có hiệu lực ở lần cập nhật kế tiếp của màn chiếu.
- Màn chiếu dùng bố cục Romantic Glass, nền ảnh bìa nếu có, tự cập nhật khi trang đang mở, tạm dừng luân phiên, toàn màn hình hoặc vừa cửa sổ. Các bong bóng xuất phát từ mép dưới, bay lên xuyên qua vùng trình chiếu rồi tan dần ở mép trên. Vị trí xuất phát thay đổi giữa hai bên và giữa màn hình, các lời chúc cùng đường bay được đưa lên lệch thời điểm để giữ khoảng cách. Màn rộng chiếu tối đa 8 lời chúc ngắn cùng lúc. Lời chúc dài dùng nhiều không gian hơn và có thêm thời gian đọc. Hai nút điều khiển tự ẩn sau 5 giây. Đưa chuột hoặc chạm vào vùng nút ở góc dưới bên phải để hiện lại. Phần minh họa tại `/tinh-nang/qua-cuoi` dùng cùng hiệu ứng với lời chúc mẫu.
- API dùng chung `invitation_wishes` với thiệp hiện tại. Xác nhận của khách áp dụng riêng cho màn trình chiếu. Lời chúc gửi qua QR vẫn xuất hiện theo quy tắc sổ lời chúc của thiệp. Khi lời chúc cũ chưa ghi nhận đồng ý, nút Duyệt dùng với lời nhắc xác nhận có sẵn ngay trên danh sách. Hệ thống chặn duyệt lời chúc nếu khách đã từ chối trình chiếu.
- Quyền tự động theo gói, Wedding Memories, Photo Booth, Guestbook nâng cao và Wish Book thuộc [các đợt sau](WEDDING_GIFTS_IMPLEMENTATION_PLAN.md).

## Kiểm tra trước buổi tiệc

- Thử trên TV hoặc máy chiếu thực tế, với bố cục ảnh bìa có khuôn mặt ở giữa. Kiểm tra độ nét và khoảng cách quét QR.
- Đảm bảo thiết bị chiếu giữ tab ở foreground và có kết nối. Giữ bản sao link trình chiếu cho thiết bị dự phòng.
- Kiểm thử trình chiếu liên tục 2 giờ tại 1080p và thử trên iPhone/Zalo trước khi mở cho nhiều khách hàng.


## Theo dõi tải

- Mỗi màn hình đang mở hỏi khoảng 7 giây/lần, dùng một truy vấn Supabase nếu phiên bản lời chúc chưa đổi. Tab chạy nền dùng nhịp 30 giây. Bản minh họa xử lý tại trình duyệt.
- Với 100 màn hình mở, tải nền vào khoảng 14 lượt hỏi/giây. Khi danh sách thay đổi, màn hình tải lại từng trang 100 lời chúc. Đây là ước tính từ chu kỳ cập nhật. Tải thực tế cần đo trên staging.
- Khi thử ở quy mô nhiều tiệc cùng lúc, theo dõi thời gian phản hồi p95, HTTP 429/5xx và tải Supabase. Nếu polling hoặc tải lại nhiều trang chiếm đáng kể, ưu tiên đồng bộ phần thay đổi hoặc phát phiên bản qua Supabase Realtime với kênh riêng.
- Mỗi IP dùng chung tại một thiệp được gửi tối đa 30 lời chúc qua QR mỗi phút. Thử trên Wi-Fi sảnh tiệc để xác định mức giới hạn phù hợp trước giờ trình chiếu.

## Hàng đợi trình chiếu

- Màn chiếu tìm lời chúc tiếp theo phù hợp với đường bay trống trong danh sách ưu tiên, rồi trong hàng đợi luân phiên. Lời chúc chưa vừa chỗ giữ nguyên vị trí chờ.
- Khi lời chúc dài đã chờ ít nhất một vòng bay ngắn (18,5 giây), giữ đường bay phù hợp sẽ trống sớm nhất cho lời chúc đó. Các đường bay còn lại tiếp tục nhận lời chúc. Nếu lời chúc bị ẩn hoặc thu hồi trong lúc chờ, giải phóng chỗ đã giữ.
- Nhịp thả và giới hạn cấu hình hiện hành giữ nguyên. Thay đổi chỉ ở màn chiếu và bản minh họa dùng chung, không yêu cầu migration.

## Ưu tiên sau rà soát handoff V9

| Mức | Hạng mục | Việc tiếp theo |
| --- | --- | --- |
| P0 | Release và dữ liệu | Smoke test có đăng nhập trên Preview bằng đơn thử, qua ảnh gốc, duyệt demo, bàn giao, RSVP, đánh giá một lần và quyền truy cập link. Kiểm tra migration giá và Live Board Auto Approval đã áp dụng đúng môi trường. So sánh một thiệp đã bàn giao với một thiệp mới. Code và migration mới nhất cho bàn giao là `signature-v9.2`; handoff cũ còn trỏ đến mặc định V9. |
| P0 | Mobile và màn chiếu | Đo LCP/INP/CLS trên mạng chậm và kiểm tra 10 mẫu nổi bật trước trên Safari/iPhone, Zalo và Chrome/Android. Sau đó rà phần còn lại. Thử Live Board 2 giờ và gửi đồng thời qua Wi-Fi dùng chung. |
| P0 | Studio Pro và bàn giao | Thiết kế lưu nội dung bản nháp, snapshot lúc khách duyệt và lịch sử phiên bản riêng. Khóa phiên bản thiết kế hiện có tiếp tục bảo vệ mẫu thiệp; snapshot cần bảo vệ nội dung/ảnh. Làm tiếp preview editor của Admin, crop ảnh và sắp xếp section/album. |
| P1 | Guest Hub và vận hành | Link khách riêng, lưu link tracking, duyệt đánh giá, lịch bàn giao, nhắc hạn trên dashboard và xuất Excel/CSV đã có trong mã nguồn. Phần tiếp theo là chỉnh danh sách khách theo quyền chủ thiệp, RSVP nâng cao, checklist theo đơn, lịch sử thao tác và báo cáo thu theo gói/mẫu/nguồn. |
| P1/P2 | Marketing và quà cưới | Chốt nơi thu thập và báo cáo sự kiện chuyển đổi; mã hiện phát sự kiện ở trình duyệt. Sau khi kiểm tra Live Board trên staging, ưu tiên Memory Wall có giới hạn dung lượng và kiểm duyệt. Các mẫu mới và sơ đồ bàn để sau các hạng mục ổn định. |
