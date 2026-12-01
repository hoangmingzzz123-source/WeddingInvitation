# Bàn giao thiệp và cập nhật mẫu an toàn

## Vấn đề trước đây

- `published_invitations` chỉ lưu slug, customer_id và demo_id. API lấy template_id từ demo còn có thể sửa.
- `PublishedInvitationPage` gọi renderer chung mới nhất. Thay CSS, layout hoặc tài nguyên mẫu có thể đổi giao diện của một slug đã bàn giao.
- Không thể phục hồi tự động thiết kế lịch sử đã bị ghi đè trước khi có versioning. Mốc V1 là cây mã commit `bead1868fb9ab47a00e23eb906363f7aaf07ef87`.

## Cơ chế triển khai

1. Bản thiết kế đã có trước lần nâng cấp này là `signature-v1`. Manifest `src/data/releases/signature-v1.json` lưu cấu hình 48 mẫu, tier, label, mã kiểm tra markup. Không chỉnh sửa manifest này khi phát triển phiên bản mới.
2. `signature-v2` là lớp thiết kế minh họa mới. CSS chỉ tác dụng dưới `data-presentation-version="signature-v2"`, tài nguyên nằm trong `/images/releases/signature-v2/`. Mặc định thư viện/draft xem bản mới.
3. API đọc phiên bản pinned của link chính thức. Nếu chưa có cột ở Supabase, vẫn trả V1 và không làm lỗi thiệp. Không tự động nâng phiên bản khi tải lại link.
4. Migration `supabase/migrations/202612010001_pin_invitation_presentation.sql` bổ sung cột presentation_version, presentation_template_id và presentation_custom_template_id. Backfill link cũ về V1 theo mẫu đang dùng tại lúc migration. Link tạo sau migration nhận V2 qua default và trigger. Trigger từ chối sửa pin hoặc demo_id của link đã tồn tại. ZIP tái xuất chọn cùng phiên bản; các revision ZIP đang có bàn giao không được tự dọn.
5. Nội dung khách, ảnh, cấu hình hồi âm, khách mời và lời chúc vẫn dùng payload/db hiện tại. Đây là khóa **phiên bản thiết kế**, không khóa mọi chỉnh sửa thông tin của khách. Không thay slug, không tạo lại RSVP, không reset ngày hết hạn.

## Triển khai / kiểm tra không phá vỡ dữ liệu

- Triển khai ứng dụng có cả V1/V2 trước. Chạy migration bằng SQL editor sau khi kiểm tra bản deploy, backup cơ sở dữ liệu. Migration chưa được chạy trên production trong lần cập nhật này.
- Trước migration: link cũ và link tạo mới vẫn tương thích V1; admin hiện cảnh báo. Không bàn giao một thiết kế V2 chỉ dựa vào preview nếu chưa kích hoạt pin.
- Sau migration, kiểm tra bằng truy vấn chỉ đọc:
  ```sql
  select presentation_version, count(*) from public.published_invitations group by presentation_version;
  ```
  Chọn một link cũ: kiểm tra phiên bản V1, ảnh, form, nhạc, khách mời và ngày hết hạn. Dùng một hồ sơ test mới xác nhận/bàn giao và kiểm tra V2, sau đó kiểm tra re-export ZIP và RSVP test.
- Nếu muốn nâng thiệp khách cũ có chủ đích: tạo demo/bản bàn giao mới, cho khách duyệt, giữ link cũ. Không UPDATE version tự động. Quy trình chuyển link cũ sang version mới cần tính năng duyệt/rollback rõ ràng riêng.

## Chính sách phát hành V3 trở đi

- Không chỉnh file/art đường dẫn của V1/V2, không xóa bản cũ, không áp CSS mới ngoài scope phiên bản.
- Thêm manifest/profile phiên bản, entry renderer nếu cần sửa cấu trúc lớn, assets có namespace/hash và test golden markup/ảnh chụp desktop/mobile. Mỗi release migration đổi default cho **bàn giao mới**; giữ renderer trước đó.
- Mức khóa hiện nay bảo vệ profile, template ID và CSS bổ sung. Shared React components/CSS/fonts/music vẫn được dùng chung: muốn bảo đảm tuyệt đối với mọi lần thay đổi core cần tách thành các build renderer bất biến (ví dụ `releases/signature-v1/<build-hash>/`) trên cùng origin, lưu checksum, lưu bản ZIP/HTML-CSS-JS và tài nguyên vào storage versioned, cùng API RSVP/Wishes ổn định. Không tự chuyển sang iframe hay nới CSP. Test golden markup không thay thế kiểm tra hình ảnh/transition thực tế.
- Không thực hiện rollback deployment xuống bản chưa biết version của thiệp đã xuất bản V2. Nếu cần rollback, deploy bản tương thích vẫn chứa các renderer đã bàn giao. Chiến lược giữ media và TTL dựa theo chính sách lưu trữ đã cam kết, không dọn các phiên bản còn khách sử dụng.
