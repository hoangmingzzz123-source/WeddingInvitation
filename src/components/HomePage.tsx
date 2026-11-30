import React from 'react';
import { MessageCircle, Sparkles, Image, Send } from 'lucide-react';
import { Navigation } from './Navigation';
import { HeroSection } from './HeroSection';
import { PricingPackages } from './PricingPackages';
import { TemplateGallery } from './TemplateGallery';
import { Features } from './Features';
import { VideoSection } from './VideoSection';
import { Testimonials } from './Testimonials';
import { FinalCTA } from './FinalCTA';
import { FloatingPetals } from './FloatingPetals';
import { WhyChooseUs } from './WhyChooseUs';
import { EnhancedFooter } from './EnhancedFooter';

export function HomePage() {
  const scrollToContact = () => {
    const footer = document.querySelector('.finalCTA-content');
    if (footer) {
      footer.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FAF7F2]">
      <FloatingPetals />
      
      <Navigation />
      <HeroSection />
      <TemplateGallery />
      <PricingPackages />
      <WhyChooseUs />
      <Features />
      <VideoSection />
      <Testimonials />
      <section className="home-service-guide" aria-labelledby="home-service-title"><div><p className="home-service-kicker">TỪ Ý TƯỞNG ĐẾN LỜI MỜI</p><h2 id="home-service-title">Chỉ ba bước để có thiệp của riêng bạn</h2><div className="home-service-steps">{[{icon:Sparkles,title:'Chọn phong cách',text:'Xem mẫu thực tế, chọn màu sắc và gói phù hợp.'},{icon:Image,title:'Cá nhân hóa',text:'Thêm ảnh, thông tin cưới, nhạc và những lời mời thân thương.'},{icon:Send,title:'Chia sẻ với khách mời',text:'Kiểm tra bản demo, xác nhận và gửi link thiệp.'}].map((step,i)=><article key={step.title}><span>0{i+1}</span><step.icon/><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><a href="/tao-thiep">Thử tạo thiệp của bạn →</a></div></section>
      <section className="home-faq" aria-labelledby="home-faq-title"><div><p className="home-service-kicker">THÔNG TIN HỮU ÍCH</p><h2 id="home-faq-title">Câu hỏi thường gặp</h2>{[['Có xem thử trước khi đặt không?','Bạn có thể mở mẫu thiệp, tự tạo demo hoặc gửi yêu cầu thiết kế để trao đổi trước khi xác nhận đơn hàng.'],['Thiệp có hiển thị tốt trên điện thoại không?','Các mẫu được thiết kế theo hướng responsive. Bạn có thể xem album, thông tin cưới và các tính năng tương ứng với gói trên điện thoại.'],['Khách mời có thể xác nhận tham dự như thế nào?','Thiệp có RSVP theo tính năng từng gói. Khách mời điền phản hồi trực tiếp; chủ thiệp quản lý dữ liệu qua link chia sẻ được cấp.'],['Tôi muốn sửa nội dung hoặc yêu cầu hỗ trợ thì sao?','Liên hệ Wedding Invitation MP kèm mã yêu cầu hoặc link thiệp. Xem thêm chính sách dịch vụ trước khi xác nhận.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<a href="/chinh-sach-dich-vu">Đọc chính sách dịch vụ →</a></div></section>
      <FinalCTA />
      <EnhancedFooter />

      {/* Floating Contact Button */}
      <button
        type="button"
        onClick={scrollToContact}
        className="floating-contact"
        aria-label="Mở khu vực liên hệ tư vấn"
      >
        <MessageCircle aria-hidden="true" />
        <span>Tư vấn</span>
      </button>
    </div>
  );
}
