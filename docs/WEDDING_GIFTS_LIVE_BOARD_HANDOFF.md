# Wedding Gifts · Thử nghiệm Live Board

## Kích hoạt

1. Triển khai nhánh `Update-UI`.
2. Chạy [migration Live Board](../supabase/migrations/202612020001_wedding_gifts_live_board.sql) trên Supabase staging và kiểm tra trước khi áp dụng vào cơ sở dữ liệu phục vụ khách. Tính năng mặc định tắt; migration giữ nguyên lời chúc và quyền truy cập theo dõi hiện tại.
3. Tại **Quản trị → Quản lý quà cưới**, chọn một thiệp đã xuất bản, bật Live Board, điền cấu hình và lưu. Hạn hiệu lực là thời điểm sớm hơn giữa hạn thiệp và hạn Live Board. Hạn ngày tùy chọn tính đến cuối ngày theo giờ Việt Nam.
4. Mở **link theo dõi dành cho chủ thiệp** có mã owner đi kèm. Trong **Quà cưới**, mở **Live Board**. Tạo link trình chiếu, lưu link cho thiết bị trình chiếu và tải QR để in nếu cần.
5. Dùng QR thử gửi một lời chúc có đồng ý cho trình chiếu. Làm mới danh sách trong Gift Center, duyệt lời chúc rồi quan sát màn chiếu. Thử ẩn thử một lời chúc và dùng chức năng thu hồi link để xác nhận màn chiếu ngừng cập nhật.

## Phạm vi bản thử nghiệm

- Danh mục ba nhóm quà, cấp thủ công **Live Board**, thư đội ngũ tùy từng thiệp và QR gửi lời chúc.
- Link trình chiếu chỉ đọc lời chúc đã duyệt. Tạo link mới vô hiệu hóa link cũ. Link hiện tại được nhớ trong phiên trình duyệt chủ thiệp đã tạo link. Việc thu hồi và kiểm tra hạn có hiệu lực ở lần cập nhật kế tiếp của màn chiếu.
- Màn chiếu dùng bố cục Romantic Glass, nền ảnh bìa nếu có, tự cập nhật khi trang đang mở, tạm dừng luân phiên, toàn màn hình hoặc vừa cửa sổ. Số ô công bố tối đa 20; giao diện tự giảm ô trên màn nhỏ. Trên điện thoại có tối đa 6 ô.
- API dùng chung `invitation_wishes` với thiệp hiện tại. Xác nhận của khách áp dụng riêng cho màn trình chiếu. Lời chúc gửi qua QR vẫn xuất hiện theo quy tắc sổ lời chúc của thiệp. Chủ thiệp chỉ có thể duyệt lời chúc cũ sau khi xác nhận đã có sự đồng ý của người gửi.
- Quyền tự động theo gói, Wedding Memories, Photo Booth, Guestbook nâng cao và Wish Book thuộc [các đợt sau](WEDDING_GIFTS_IMPLEMENTATION_PLAN.md).

## Kiểm tra trước buổi tiệc

- Thử trên TV hoặc máy chiếu thực tế, với bố cục ảnh bìa có khuôn mặt ở giữa. Kiểm tra độ nét và khoảng cách quét QR.
- Đảm bảo thiết bị chiếu giữ tab ở foreground và có kết nối. Giữ bản sao link trình chiếu cho thiết bị dự phòng.
- Kiểm thử trình chiếu liên tục 2 giờ tại 1080p và thử trên iPhone/Zalo trước khi mở cho nhiều khách hàng.
