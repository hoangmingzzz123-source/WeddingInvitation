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
import { HomeExperience, GuidePreview, PricingComparison, ServiceFaq } from './ServiceContent';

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
      <VideoSection />
      <HomeExperience />
      <PricingPackages />
      <PricingComparison />
      <WhyChooseUs />
      <Features />
      <section className="home-service-guide" aria-labelledby="home-service-title"><div><p className="home-service-kicker">TỪ Ý TƯỞNG ĐẾN LỜI MỜI</p><h2 id="home-service-title">Chỉ ba bước để có thiệp của riêng bạn</h2><div className="home-service-steps">{[{icon:Sparkles,title:'Chọn phong cách',text:'Xem mẫu thực tế, chọn màu sắc và gói phù hợp.'},{icon:Image,title:'Cá nhân hóa',text:'Thêm ảnh, thông tin cưới, nhạc và những lời mời thân thương.'},{icon:Send,title:'Chia sẻ với khách mời',text:'Kiểm tra bản demo, xác nhận và gửi link thiệp.'}].map((step,i)=><article key={step.title}><span>0{i+1}</span><step.icon/><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><a href="/tao-thiep">Thử tạo thiệp của bạn →</a></div></section>
      <Testimonials />
      <GuidePreview />
      <ServiceFaq compact />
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
