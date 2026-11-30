export const weddingFaq = [
  ['Có thể thử thiệp trước khi đặt không?', 'Có. Mở thư viện, chọn một mẫu để trải nghiệm hoặc tự tạo bản demo. Sau khi duyệt thiết kế và xác nhận đơn hàng, đội ngũ mới thực hiện bàn giao thiệp chính thức.'],
  ['Tôi cần chuẩn bị những gì?', 'Tên cô dâu, chú rể, ngày giờ và địa điểm, 5–7 ảnh ban đầu, cùng lời mời hoặc yêu cầu về phong cách. Có thể bổ sung ảnh và thông tin sau trong quá trình thiết kế.'],
  ['Gói 109k, 159k và 199k khác nhau thế nào?', 'Basic phù hợp lời mời gọn nhẹ. Premium bổ sung câu chuyện, link riêng khách mời và RSVP chi tiết. Diamond bổ sung video, lưu bút, QR mừng cưới và xuất báo cáo phản hồi. Xem bảng so sánh gói để chọn đúng nhu cầu.'],
  ['Link thiệp hoạt động trong bao lâu?', 'Thiệp chính thức mới mặc định có thời hạn 90 ngày. Thời hạn cụ thể, nhu cầu gia hạn và chi phí nếu có được xác nhận khi chốt đơn. Hãy báo ngày cưới để đội ngũ đặt thời hạn phù hợp.'],
  ['Có sửa thiệp sau khi gửi link cho khách không?', 'Hãy liên hệ đội ngũ kèm link thiệp hoặc mã yêu cầu. Phạm vi chỉnh sửa, chi phí và thời gian xử lý được thống nhất theo đơn hàng; với thiệp đang hoạt động, ưu tiên giữ nguyên link đã gửi.'],
  ['Khách mời có cần tải ứng dụng hoặc đăng nhập không?', 'Không cần. Khách mở link trên trình duyệt, xem thiệp, nghe nhạc và hồi đáp theo các tính năng được bật trên thiệp.'],
  ['Tôi có thể gửi lời mời riêng cho từng người không?', 'Có ở Premium và Diamond với mẫu tích hợp của Wedding MP. Đội ngũ có thể cấu hình danh sách để mỗi khách nhận đường link riêng chứa mã ngẫu nhiên và lời chào cá nhân hóa.'],
  ['Gửi ảnh chất lượng cao bằng cách nào?', 'Dùng JPEG, PNG hoặc WebP, mỗi ảnh tối đa 15 MiB. Tránh ảnh chụp lại màn hình hoặc ảnh đã nén nhiều lần. Ảnh gốc được giữ trong kho riêng tư để phục vụ thiết kế.'],
  ['Thiệp có dùng được trên iPhone và Android không?', 'Các mẫu có bố cục responsive và chế độ giảm chuyển động. Nhạc nền thường cần một thao tác chạm để phát theo chính sách của trình duyệt.'],
  ['Bàn giao, thanh toán và hoàn tiền như thế nào?', 'Đội ngũ xác nhận báo giá, phạm vi, thời gian bàn giao, thời hạn link và nội dung chỉnh sửa trước khi thanh toán. Yêu cầu hủy hoặc hoàn tiền được xử lý theo thỏa thuận và chính sách dịch vụ.'],
] as const;

export interface GuideArticle {
  slug: string;
  title: string;
  category: string;
  description: string;
  sections: Array<{ title: string; paragraphs: string[]; tips?: string[] }>;
  templateId?: string;
}
export const guideArticles: GuideArticle[] = [
  {slug:'cach-tao-thiep-cuoi-online',title:'Tạo thiệp cưới online từ A đến Z',category:'Hướng dẫn sử dụng',description:'Từ chọn phong cách, chuẩn bị dữ liệu, tạo demo đến kiểm tra và gửi link cưới cho khách.',templateId:'sealed-with-love',sections:[
    {title:'1. Chọn mẫu theo không khí tiệc cưới',paragraphs:['Thiệp là lời chào đầu tiên của ngày vui. Hãy chọn mẫu hợp địa điểm, ảnh cưới và cách xưng hô của hai gia đình. Mở demo trên điện thoại trước khi quyết định.'],tips:['Phong thư, serif và giấy kem phù hợp phong cách trang trọng.','Tạp chí và cinematic hợp album ảnh có cảm giác điện ảnh.','Mẫu truyền thống phù hợp thiệp nhà trai và nhà gái.']},
    {title:'2. Chuẩn bị và cá nhân hóa',paragraphs:['Chọn Tạo thiệp để thử công cụ Studio, hoặc gửi yêu cầu thiết kế nếu muốn đội ngũ hỗ trợ. Điền ngày giờ, tên chính xác, địa chỉ và ảnh chất lượng cao. Kiểm tra lại bản đồ, phần album, RSVP và nhạc.']},
    {title:'3. Duyệt bản xem trước',paragraphs:['Bản demo không phải link thiệp chính thức. Duyệt nội dung, gói dịch vụ, thời hạn link và chi phí trước khi xác nhận. Khi được bàn giao, thử link trên một thiết bị khác rồi mới gửi cho khách.']},
  ]},
  {slug:'mau-tin-nhan-moi-cuoi-zalo',title:'Mẫu tin nhắn mời cưới qua Zalo',category:'Cẩm nang cưới',description:'Gợi ý lời mời cho người lớn tuổi, đồng nghiệp, bạn bè và khách ở xa.',templateId:'letterpress-atelier',sections:[
    {title:'Người lớn tuổi và họ hàng',paragraphs:['“Con/cháu trân trọng kính mời Bác cùng gia đình tới dự lễ cưới của chúng con vào [ngày, giờ] tại [địa điểm]. Sự hiện diện của Bác là niềm vui lớn của gia đình. Con gửi Bác thiệp và thông tin chi tiết tại [link].”']},
    {title:'Đồng nghiệp',paragraphs:['“Em trân trọng mời anh/chị đến chung vui cùng vợ chồng em vào [ngày, giờ]. Thông tin tiệc và chỉ đường có trong thiệp: [link]. Rất mong được đón tiếp anh/chị!”']},
    {title:'Bạn bè thân thiết',paragraphs:['“Tụi mình cưới rồi! Thân mời bạn đến dự ngày vui của tụi mình vào [ngày, giờ]. Mở thiệp ở [link] và hồi âm để tụi mình chuẩn bị chỗ ngồi nha.”']},
    {title:'Kiểm tra trước khi gửi',paragraphs:['Điền đúng tên người nhận, dùng link thiệp chính thức (không gửi link quản trị hoặc link theo dõi), kiểm tra ảnh chia sẻ trên ứng dụng nhắn tin. Nếu khách không thuận tiện mở link, gửi kèm ngày giờ và địa chỉ bằng chữ.']},
  ]},
  {slug:'checklist-chuan-bi-lam-thiep',title:'Checklist chuẩn bị thông tin và ảnh làm thiệp',category:'Chuẩn bị ngày cưới',description:'Danh sách cần có để giảm số lần sửa thiệp và tránh nhầm thông tin trước khi gửi khách.',templateId:'the-wedding-journal',sections:[
    {title:'Thông tin cần xác minh',paragraphs:['Tách rõ ngày cưới chung, ngày lễ tại nhà gái, ngày lễ tại nhà trai và giờ tiệc nếu khác nhau. Đối chiếu chính tả tên, tên nhà hàng, số nhà, đường và chi nhánh với địa điểm thực tế.'],tips:['Tên cô dâu và chú rể đúng dấu tiếng Việt.','Ngày, giờ đón khách và địa chỉ của từng bên.','Lời mời, phong cách, nhạc và yêu cầu riêng.']},
    {title:'Chọn ảnh chất lượng cao',paragraphs:['Chuẩn bị 5–7 ảnh gốc ban đầu. Ưu tiên ảnh bìa dọc hoặc ngang phù hợp mẫu, một ảnh chân dung rõ và một nhóm ảnh kể chuyện. Tải JPEG, PNG hoặc WebP không quá 15 MiB mỗi ảnh.']},
    {title:'Kiểm tra khi bàn giao',paragraphs:['Mở thiệp trên điện thoại, thử chỉ đường, thử RSVP bằng dữ liệu kiểm thử được quản trị viên dọn sau đó. Kiểm tra tài khoản nhận quà nếu có và thời hạn link trước khi phát hành.']},
  ]},
  {slug:'quan-ly-khach-moi-rsvp',title:'Quản lý khách mời và RSVP không bị rối',category:'Hướng dẫn sử dụng',description:'Phân nhóm khách, gửi link riêng, đọc phản hồi và chuẩn bị danh sách dự tiệc.',templateId:'tui-minh-cuoi-roi',sections:[
    {title:'Lập danh sách theo nhóm',paragraphs:['Tạo bảng với tên, nhóm và nhà trai/nhà gái. Phân biệt số lời mời với số người dự thực tế; một người được mời có thể đi cùng gia đình.']},
    {title:'Gửi link và theo dõi phản hồi',paragraphs:['Premium và Diamond hỗ trợ link khách mời riêng trên mẫu tích hợp. Chỉ gửi từng link cho người tương ứng. Khách hồi đáp qua thiệp; phản hồi bằng link riêng có thể cập nhật lại mà không tạo một dòng trùng.']},
    {title:'Chốt danh sách với nhà hàng',paragraphs:['Dùng link theo dõi riêng mà đội ngũ bàn giao; lọc theo nhà trai/nhà gái và trạng thái tham dự. Gói Diamond có thể xuất file báo cáo. Đối chiếu khách chưa hồi đáp trước khi chốt số bàn.']},
  ]},
  {slug:'chon-phong-cach-thiep-cuoi',title:'Chọn phong cách thiệp phù hợp với album cưới',category:'Cảm hứng thiết kế',description:'Gợi ý lựa chọn phong cách từ lãng mạn, truyền thống đến editorial và cinematic.',templateId:'blush-floral',sections:[
    {title:'Tối giản và lãng mạn',paragraphs:['Ảnh sáng, nền studio và trang phục trung tính thường hợp thiệp kem, serif hoặc màu hồng dịu. Chọn phông chữ dễ đọc và tránh nhiều họa tiết đè vào khuôn mặt.']},
    {title:'Truyền thống, hiện đại hoặc editorial',paragraphs:['Ảnh áo dài, lễ gia tiên và gam đỏ phù hợp thiết kế Việt có hoạ tiết và khung viền. Album thời trang, ảnh đen trắng hoặc chân dung tương phản mạnh phù hợp bố cục tạp chí.']},
    {title:'Cinematic và scrapbook',paragraphs:['Ảnh có ánh sáng kịch tính hợp màn phim; ảnh chụp tự nhiên, chuyến đi và kỷ niệm hợp scrapbook. Dù chọn phong cách nào, hãy thử cả màn mở, ảnh bìa, RSVP và đọc thông tin trên màn hình nhỏ.']},
  ]},
  {slug:'thiep-cuoi-online-va-thiep-giay',title:'Thiệp cưới online hay thiệp giấy?',category:'Cẩm nang cưới',description:'So sánh tình huống sử dụng và cách kết hợp thiệp giấy với link thiệp online.',templateId:'vietnamese-traditional',sections:[
    {title:'Khi nào nên dùng thiệp online?',paragraphs:['Link tiện cho người ở xa, dễ cập nhật thông tin và có thể chứa bản đồ, album, nhạc cùng RSVP. Khách dùng điện thoại có thể mở trực tiếp mà không cần cài ứng dụng.']},
    {title:'Khi nào nên giữ thiệp giấy?',paragraphs:['Thiệp giấy có giá trị kỷ niệm và phù hợp các lời mời cần sự trang trọng, nhất là với người ít sử dụng điện thoại. Không nên mặc định mọi khách đều có thể mở link.']},
    {title:'Kết hợp hai hình thức',paragraphs:['Dùng thiệp giấy cho người thân và QR dẫn đến thiệp online để khách tra cứu địa chỉ hoặc hồi đáp. Kiểm tra mã QR bằng nhiều thiết bị trước khi in để đảm bảo đúng link đang hoạt động.']},
  ]},
  {slug:'thiep-cuoi-phong-cach-han-quoc',title:'Thiệp cưới phong cách Hàn Quốc: chọn ảnh và bố cục',category:'Cảm hứng thiết kế',description:'Gợi ý tạo lời mời trong trẻo, nhẹ nhàng với nhiếp ảnh studio và các chi tiết tinh tế.',templateId:'soft-fade-floral',sections:[
    {title:'Giữ một bảng màu thống nhất',paragraphs:['Chọn một tông trung tính như kem, be, trắng ấm hoặc xanh nhạt, kết hợp một màu nhấn. Dùng ít phông chữ và để ảnh có khoảng thở.']},
    {title:'Chọn ảnh với nhiều góc kể chuyện',paragraphs:['Một ảnh chân dung rõ để làm bìa, một ảnh toàn thân và các khoảnh khắc tự nhiên tạo nhịp cho album. Ưu tiên ảnh gốc, tránh lọc màu quá mạnh làm thay đổi màu da.']},
    {title:'Thử trên điện thoại',paragraphs:['Mở các mẫu Blush Floral, Soft Fade Floral hoặc Letterpress Atelier rồi so sánh cách tên, ảnh và ngày cưới xuất hiện. Chọn mẫu giúp người lớn tuổi dễ đọc thông tin, không chỉ đẹp trên màn hình máy tính.']},
  ]},
  {slug:'cam-hung-thiep-cuoi-2027',title:'8 cảm hứng mẫu thiệp để thử cho ngày cưới 2027',category:'Cảm hứng thiết kế',description:'Từ tối giản sang trọng đến điện ảnh, phong thư, scrapbook và thiết kế mang bản sắc Việt.',templateId:'the-love-gazette',sections:[
    {title:'Sang trọng và cá nhân hóa',paragraphs:['Quiet luxury chú trọng chất giấy, khoảng trắng, tên hai người và ảnh chân dung. Phong thư dấu sáp tạo cảm giác nhận lời mời riêng. Mẫu tạp chí kể câu chuyện theo chương, phù hợp bộ ảnh editorial. Nếu thích bố cục báo giấy, thử The Love Gazette.'],tips:['Quiet luxury','Phong thư tương tác','Tạp chí cưới']},
    {title:'Bản sắc và chất riêng',paragraphs:['Thiệp truyền thống Việt có thể dùng màu son, sen, họa tiết hình học và chữ dễ đọc. Phong cách postcard hợp đám cưới ở xa, còn scrapbook giúp kết hợp kỷ niệm, ảnh chụp đời thường và dấu thời gian.'],tips:['Truyền thống Việt','Bưu thiếp hành trình','Scrapbook']},
    {title:'Cảm xúc chuyển động',paragraphs:['Cinematic dùng khung hình, nhạc và chuyển cảnh có nhịp; concept celestial tạo không gian tinh tế bằng đường nét và ánh sáng. Paper Garden Pop-up là một biến thể giấy gấp nhiều lớp dành cho câu chuyện lãng mạn. Đây là các hướng sáng tạo để tham khảo, không phải bảng xếp hạng xu hướng dựa trên khảo sát. Hãy luôn ưu tiên ngày giờ, địa chỉ và nút hồi đáp dễ sử dụng.'],tips:['Cinematic','Celestial']},
  ]},
];
