# Wedding Invitation MP — Admin setup

## 1. Tạo Supabase project

1. Tạo project trong Supabase.
2. Mở **SQL Editor** và chạy file `supabase/migrations/202610060001_admin_crm.sql`.
3. Sau đó chạy `supabase/migrations/202611060001_published_invitations.sql` để bật link thiệp chính thức theo slug.
4. Chạy `supabase/migrations/202611060002_custom_invitation_templates.sql` để tạo kho gói mẫu ZIP.
5. Vào **Authentication → Users**, tạo tài khoản admin bằng email và mật khẩu riêng.
6. Chạy câu SQL sau, thay email bằng tài khoản vừa tạo:

```sql
insert into public.admin_users (user_id, email, display_name)
select id, email, 'Hoàng Minh'
from auth.users
where email = 'YOUR_ADMIN_EMAIL';
```

Không mở đăng ký công khai. Chỉ tạo tài khoản quản trị trong Dashboard.

## 2. Cấu hình local

Sao chép `.env.example` thành `.env.local`, sau đó điền Project URL và publishable key.

```bash
cp .env.example .env.local
npm run dev
```

Trang đăng nhập quản trị: `/admin/login`.

## 3. Cấu hình Vercel

Thêm các biến môi trường cho Production và Preview:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `VITE_PUBLIC_INVITATION_DOMAIN` (tùy chọn, domain gốc do bạn sở hữu và có wildcard DNS để truy cập thiệp bằng subdomain)

`SUPABASE_SECRET_KEY` chỉ được dùng ở server Vercel và tuyệt đối không được thêm tiền tố `VITE_`.
Nút tạo link thiệp thực tế luôn tạo URL dạng `/invite/slug` trên domain ứng dụng hiện tại. Nếu cần truy cập bằng subdomain riêng, chỉ dùng domain do bạn quản lý: thêm domain gốc và wildcard `*.domain` vào Vercel, đồng thời cấu hình DNS theo hướng dẫn Vercel. Không thể tự tạo wildcard con dưới domain hệ thống `wedding-invitation-mp.vercel.app`.

## 4. Luồng vận hành

1. Khách gửi `/yeu-cau-thiep` hoặc admin tạo hồ sơ thủ công.
2. Admin chọn mẫu, rà soát dữ liệu và tạo link preview.
3. Khách mở `/preview/:token`, xác nhận popup demo rồi xem thiệp.
4. Admin nhấn **Xác nhận khách đặt mẫu**. Hệ thống tạo và sao chép link thiệp chính thức theo tên cô dâu/chú rể; link mặc định hết hạn sau 90 ngày. Trong demo, có thể chỉnh ngày hết hạn hoặc xóa ngày để link không hết hạn.
5. Nút **Xuất code ZIP** được mở; server xác minh lại JWT, quyền admin và trạng thái đơn trước khi sinh file. Xóa demo sẽ gỡ cả link preview và link chính thức liên kết với demo đó.

Trước khi deploy tính năng thời hạn thiệp chính thức, áp dụng migration `supabase/migrations/202611080002_published_invitation_expiry.sql`. Các link đã tồn tại nhận thời hạn mặc định 90 ngày kể từ lúc migration được áp dụng.

Khách hàng có thể được đánh dấu **Hoàn thành** từ hồ sơ Admin. Đây là trạng thái cuối cùng: không thể xóa khách đã hoàn thành hoặc đổi trạng thái đó về trạng thái khác. Áp dụng migration `supabase/migrations/202611080003_protect_completed_customers.sql` trước khi deploy thay đổi này.

## 5. Kiểm tra bảo mật

- `/admin` không được liên kết từ website công khai, nhưng bảo mật thật nằm ở Auth + RLS.
- Bảng khách hàng và demo không cấp quyền trực tiếp cho `anon`.
- Preview công khai chỉ đọc qua API bằng token và chỉ khi còn hiệu lực.
- Secret key chỉ tồn tại ở Vercel.

## 6. Triển khai upload ảnh bằng Supabase

1. Áp dụng `202611030001_customer_photos_drive.sql`, `202611030002_customer_photo_abuse_limits.sql`, `202611030003_secure_customer_workflows.sql`, `202611060001_published_invitations.sql` và `202611060002_custom_invitation_templates.sql` sau migration CRM. Kiểm tra giới hạn Storage toàn dự án đủ cho ảnh gốc 15 MiB và ZIP tối đa 32 MiB.
2. Cấu hình các biến Supabase theo `.env.example` trên Vercel. Triển khai lại sau khi áp dụng migration. Trang gửi yêu cầu luôn hiện phần tải 5–7 ảnh. Giữ `GOOGLE_DRIVE_ENABLED=false` nếu chỉ lưu trên Supabase.
3. Server cấp mã xác minh có chữ ký, dùng trong 5 phút và có thể gửi sau 1,5 giây. Server kiểm tra nguồn gửi từ trình duyệt và trường bẫy bot. PostgreSQL giới hạn 8 phiên mới mỗi IP và 4 phiên mới mỗi số điện thoại chuẩn hóa trong một giờ. Giới hạn toàn site mặc định 60 phiên mỗi giờ, chỉnh bằng `UPLOAD_LIMIT_PER_HOUR` (1–500). Thử lại phiên đã tạo dùng cùng mã phiên. Tùy chọn đặt `UPLOAD_ABUSE_SECRET` ổn định ở server để giữ các bộ đếm qua lần đổi khóa Supabase.
4. Chạy thử 5 ảnh, có một ảnh trên 6 MiB. Kiểm tra mã yêu cầu, chọn cover/album, link đã hết hạn và ZIP mở offline.
5. Migration bảo mật thu hồi quyền gọi trực tiếp RPC gửi yêu cầu và xem demo cũ. Triển khai frontend/API mới cùng đợt với migration. Điền đầy đủ biến Supabase phía server và trình duyệt.

### Tùy chọn đồng bộ Drive hoặc thu gom phiên bỏ dở

Bật Drive API, cấu hình OAuth offline với scope `drive.file` và đặt `GOOGLE_DRIVE_ENABLED=true` nếu cần đồng bộ. Cấu hình `CRON_SECRET` và lịch worker nếu cần chạy đồng bộ hoặc thu gom ảnh phiên bỏ dở. Có thể chạy lịch với Drive tắt để chỉ thu gom.

Bật `pg_cron`, `pg_net` và Vault trên Supabase. Trong Vault, đặt `wedding_media_worker_url` là URL đầy đủ của `/api/customer-media?action=worker` và `wedding_media_worker_secret` trùng `CRON_SECRET`.

```sql
select cron.schedule('wedding-drive-sync', '* * * * *', $job$
  select net.http_get(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'wedding_media_worker_url'),
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name = 'wedding_media_worker_secret')
    ),
    timeout_milliseconds := 290000
  );
$job$);
```

Worker lấy một hồ sơ mỗi lượt, sử dụng lease và ID Drive được giữ trong DB khi retry. Ảnh gốc đã nhận được giữ nguyên để đối chiếu. Phiên bỏ dở hết hạn sau 24 giờ. Tệp đã tải một phần chỉ được thu gom khi worker chạy, sau thời gian chờ để token upload hết hạn. Với yêu cầu xóa dữ liệu, xác minh mã yêu cầu, thu hồi link demo, xóa bản gốc, bản web và ZIP theo tiền tố UUID trong ba bucket, xóa folder Drive theo ID, rồi xóa hồ sơ theo quy trình của chủ website. Link ảnh đã ký chỉ có hiệu lực ngắn và hết hạn theo thời hạn của demo.


## Order progress & revenue (Update-UI)

Run `supabase/migrations/202611300001_order_finance.sql` in the existing project's SQL Editor after the preceding migrations. It creates two new admin-only tables (`customer_orders`, `customer_order_payments`) and a refund validation trigger; no existing record is changed or removed. The CRM continues to work if this migration has not been applied; finance controls remain disabled with an explanatory notice. No secret or service-role key belongs in the client.

In Admin → Đơn hàng & doanh thu, select a customer, enter the actual agreed quote and handover deadline, and save. Record receipts and refunds only after they actually happen. The selected month's total uses transaction dates, not quote dates or package prices. Outstanding balances cover confirmed/completed orders and account for receipts/refunds across all months. Payment history is append-only; corrections use an appropriate refund entry, not silent deletion. Deleting a customer detaches their order instead of erasing the financial ledger.


## Verified reviews and private Studio images (Update-UI)
Apply `supabase/migrations/202611300002_verified_reviews.sql` followed by `202611300003_studio_draft_images.sql` in the same Supabase project. These add tables/RPCs and one private bucket; existing customers and payment records are untouched. Admin → Đánh giá: issue a 30-day single-use link for a completed customer, copy it to send manually, and publish only with explicit customer consent. Existing demo testimonials are replaced by verified records; no historical claims are imported automatically.

New Studio uploads preserve originals (15 MiB/file) and use 2048px maximum WebP derivatives; the link stores opaque image references instead of base64 bytes. Content drafts continue to be saved in the browser; image access expires after 30 days. Current safeguards: 40 upload reservations/IP/day, 150/day globally, 2,000 total reservations and 500 MiB declared original-image storage pending housekeeping. The bucket is private, and only server-side service role can reserve or sign access. Old embedded links remain readable; generating a new link offers to transfer old images. Do not make this bucket public. Xem quy trình thu gom ảnh nháp hết hạn bên dưới.


## Thu gom ảnh nháp và bản chốt Studio

### Ảnh nháp hết hạn

- Vào **Admin → Tổng quan → Ảnh nháp Studio hết hạn** và bấm **Xem danh sách sẽ dọn**. Kết quả chỉ đọc, tối đa một lô 20 bản ghi, gồm thời điểm hết hạn và số byte gốc đang tính vào quota. Hệ thống chọn ảnh đã hết hạn thêm ít nhất 3 giờ để link ảnh ký trước đó có thời gian hết hiệu lực.
- Giữ `STUDIO_DRAFT_CLEANUP_ENABLED=false` trong khi kiểm tra staging. Sau khi xác nhận chính sách lưu giữ và kết quả xem trước, cấu hình `STUDIO_DRAFT_CLEANUP_ENABLED=true` ở môi trường đã chọn. Cron worker hiện có (`/api/customer-media?action=worker`) sẽ dọn mỗi lần một lô. Nếu chưa dùng worker, có thể lên lịch riêng cho `GET /api/customer-media?action=studio-draft-cleanup&mode=execute` với `Authorization: Bearer <CRON_SECRET>`. Endpoint này mặc định chỉ xem trước khi thiếu `mode=execute`. Bí mật chỉ đặt ở server hoặc Vault.
- Tác vụ chỉ xóa hai object theo định danh từng bản ghi trong bucket `studio-draft-images`, rồi mới xóa bản ghi để giải phóng quota. Lỗi Storage giữ bản ghi cho lần thử sau. Bản ghi có đường dẫn không hợp lệ được bỏ qua và cần rà soát riêng. Ảnh gốc khách gửi theo hồ sơ, thiệp đã giao và ZIP ở các bucket khác nằm ngoài phạm vi.

### Bản chốt Studio

- Áp dụng [migration `202612020004_studio_approval_snapshots.sql`](supabase/migrations/202612020004_studio_approval_snapshots.sql) trên staging sau các migration Studio ảnh nháp, thiệp xuất bản và khóa phiên bản thiết kế. Migration thêm bảng riêng và trigger khi tạo link chính thức. Thiệp đã giao trước đó không được gắn mốc chốt lịch sử hồi tố.
- Sau khi tạo link chính thức, mở card demo trong Admin và mở **Bản chốt Studio**. Bản chốt tự lưu tên, ngày, nội dung, cấu hình và tham chiếu ảnh theo hồ sơ lúc tạo link. Thiệp cũ có thể dùng **Chốt nội dung hiện tại** làm mốc từ thời điểm bấm.
- **Khôi phục thành bản nháp mới** tạo link preview riêng có hạn 7 ngày. Link chính thức, RSVP, lời chúc và danh sách khách vẫn dùng hồ sơ gốc. Mở preview mới để đối chiếu trước khi bàn giao. Bản chốt dùng ảnh gốc của hồ sơ theo tham chiếu, không phải bản sao file Storage. Xóa hẳn hồ sơ vẫn xóa dữ liệu gắn với hồ sơ theo quy trình hiện có.
- Thử với một đơn mẫu. Bàn giao bản có ảnh bìa và ảnh album, sau đó sửa nội dung demo và khôi phục. So sánh nội dung, vai trò ảnh và vị trí lấy nét. Kiểm tra retry cùng mã yêu cầu không tạo trùng demo và tài khoản không có quyền Admin không thể đọc hay khôi phục bản chốt.

## Wedding Memories · Tường ảnh và Photo Booth

1. Áp dụng `supabase/migrations/202612020005_wedding_memories.sql` sau migration Live Board và khóa phiên bản thiệp. Migration thêm bảng riêng có RLS, RPC quyền server và bucket riêng `wedding-memory-wall`. Các thiệp hiện tại giữ quyền quà cũ.
2. Trong **Admin → Quản lý quà cưới**, chọn một thiệp đã xuất bản. Bật **Photo Booth**, **Tường ảnh khách mời** hoặc cả hai, rồi lưu. Trong link theo dõi riêng của chủ thiệp, mở **Quà cưới → Wedding Memories** để tải QR cho khách và duyệt ảnh.
3. Photo Booth ghép ảnh trên thiết bị. Chọn **1 ảnh** hoặc **2×2** để xuất khung 1200 × 1500 px, hoặc **3 ảnh dọc** để xuất dải 570 × 1500 px. Chụp lần lượt hoặc lấy ảnh có sẵn. Khung dùng theo nhóm phong cách của thiệp đã chốt. Tên và ngày cưới được ghép lúc lưu. Hệ thống thử tải JPG khi đủ số ảnh. Trên trình duyệt chặn tự tải, dùng **Lưu ảnh** hoặc quét QR bằng thiết bị khác.
4. Bản QR giữ tạm trong cơ sở dữ liệu, tối đa 30 phút. **Chụp lại** xóa bản tạm của phiên hiện tại, QR cũ ngừng hoạt động. Ảnh đã tải và ảnh khách chủ động gửi lên tường có vòng đời riêng. Wall nhận tối đa 200 ảnh và 100 MiB mỗi thiệp, mỗi ảnh Web JPG tối đa 1,5 MiB. Công khai chỉ gồm ảnh đã duyệt; chủ thiệp có thể ẩn hoặc xóa.
5. Bật `WEDDING_MEMORIES_CLEANUP_ENABLED=true` khi worker `/api/customer-media?action=worker` đã được cấu hình. Worker dọn bản QR hết hạn, phiên tải dở và tệp Storage sau khi xóa thiệp. Có thể chạy lịch riêng cho `GET /api/wedding-gifts?action=memories-cleanup` với `Authorization: Bearer <CRON_SECRET>`. QR hết hạn bị từ chối truy cập ngay cả khi worker chưa chạy.
6. Trên staging, cấp quyền cho thiệp thử rồi chụp và quét QR bằng thiết bị thứ hai, thử đổi camera, từ chối quyền camera, chọn ảnh từ thư viện, chụp lại và quét QR cũ, duyệt/ẩn/xóa ảnh. Kiểm tra Safari iPhone, Chrome Android và Zalo trước khi dùng tại tiệc.

## Màn mở thiệp V9.4

Thư viện và Studio đã dùng V9.4. Áp dụng `supabase/migrations/202612020007_signature_v94_default.sql` để các lượt bàn giao mới dùng V9.4. Migration chỉ thay mặc định khi tạo thiệp mới. Các link cũ tiếp tục đọc đúng phiên bản thiết kế đã lưu.
