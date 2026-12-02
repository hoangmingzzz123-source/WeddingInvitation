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
