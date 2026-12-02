import {PackagePrice} from './PackagePrice';
import { ArrowRight, BookOpen, CalendarCheck, Check, Heart, Image, Link2, MessageCircle, ShieldCheck, Sparkles, Users, WalletCards } from 'lucide-react';
import { weddingFaq, guideArticles, type GuideArticle } from '../data/weddingGuide';
import { giftGuidePath } from '../data/weddingGifts';
import { weddingPackages } from '../data/packages';
import { weddingTemplates, REAL_WEDDING_TEMPLATE_ID } from '../data/templates';
import { Navigation } from './Navigation';
import { EnhancedFooter } from './EnhancedFooter';

const comparison: Array<[string,string,string,string]> = [
  ['Màn mở thiệp, nhạc, bản đồ','Có','Có','Có'],
  ['Album / thư viện ảnh','Album ≤ 10 ảnh','Thư viện ≤ 30 ảnh','Thư viện ≤ 30 ảnh'],
  ['Câu chuyện tình yêu','—','Có','Có'],
  ['Link riêng từng khách','—','Có','Có'],
  ['RSVP chi tiết','Có / Không','Số khách, xe, thực đơn','Số khách, xe, thực đơn'],
  ['Chọn nhạc nền','Mặc định','2 bài MP3','2 bài MP3'],
  ['Video, lưu bút, QR mừng cưới','—','—','Có'],
  ['Xuất báo cáo RSVP','—','—','CSV / Excel'],
  ['Thời hạn link, bàn giao, sửa đổi','Theo xác nhận đơn','Theo xác nhận đơn','Theo xác nhận đơn'],
];

export function PricingComparison() {
  return <section className="mp-content-section mp-pricing-compare" aria-labelledby="mp-pricing-compare">
    <div className="mp-content-inner"><header className="mp-content-heading"><span>CHỌN ĐÚNG NHU CẦU</span><h2 id="mp-pricing-compare">So sánh các gói thiệp</h2><p>Ba lựa chọn cho ba mức trải nghiệm, cùng một ngày vui thật trọn vẹn.</p></header>
      <div className="mp-table-scroll" tabIndex={0} role="region" aria-label="Bảng so sánh gói thiệp có thể cuộn ngang"><table><thead><tr><th scope="col">Tính năng</th>{weddingPackages.map(p=><th scope="col" key={p.id} className={p.popular?'mp-recommended-plan':''}><small>{p.popular?'ĐƯỢC GỢI Ý':'GÓI THIỆP'}</small>{p.name}</th>)}</tr></thead><tbody><tr><th scope="row">Giá hiện tại</th>{weddingPackages.map(p=><td key={p.id}><PackagePrice tier={p.id}/></td>)}</tr>{comparison.map(row=><tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((value,i)=><td key={i}>{value==='Có'?<span className="mp-compare-yes"><Check size={16}/> Có</span>:value}</td>)}</tr>)}</tbody><tfoot><tr><th scope="row">Khám phá</th>{weddingPackages.map(p=><td key={p.id}><a href={`/templates?filter=${p.id}`}>Xem mẫu <ArrowRight size={15}/></a></td>)}</tr></tfoot></table></div>
      <p className="mp-content-note"><ShieldCheck size={18}/> Link mới mặc định 90 ngày. Thời hạn cụ thể, số lần chỉnh sửa, bàn giao, phụ phí và gia hạn được thống nhất trước khi thanh toán. <a href="/chinh-sach-dich-vu">Chính sách dịch vụ</a>.</p>
    </div>
  </section>;
}
export function ServiceFaq({ compact = false }: {compact?:boolean}) {
  return <section className="home-faq mp-content-section" aria-labelledby="home-faq-title"><div className="mp-content-inner"><header className="mp-content-heading"><span>THÔNG TIN HỮU ÍCH</span><h2 id="home-faq-title">Câu hỏi thường gặp</h2><p>Mọi điều cần biết trước khi gửi yêu cầu làm thiệp.</p></header>{weddingFaq.slice(0,compact?6:undefined).map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}<a className="mp-text-link" href={compact?'/huong-dan':'/chinh-sach-dich-vu'}>{compact?'Xem thêm hướng dẫn & câu hỏi':'Đọc chính sách dịch vụ'} <ArrowRight size={16}/></a></div></section>;
}
export function HomeExperience() {
  const real=weddingTemplates.find(t=>t.id===REAL_WEDDING_TEMPLATE_ID);
  return <section className="mp-content-section mp-experience" aria-labelledby="mp-experience-title"><div className="mp-content-inner">
    <header className="mp-content-heading"><span>THIỆP LÀ LỜI CHÀO ĐẦU TIÊN</span><h2 id="mp-experience-title">Không chỉ là một đường link</h2><p>Thử những trải nghiệm khách mời sẽ thực sự sử dụng trong ngày vui.</p></header>
    <div className="mp-experience-grid">
      {[{icon:Sparkles,title:'Mở thiệp theo concept',text:'Hiệu ứng phong thư, dấu sáp, lật trang hay điện ảnh.',href:'/demo/sealed-with-love'},{icon:Image,title:'Một câu chuyện bằng ảnh',text:'Album và từng khoảnh khắc được trình bày theo phong cách riêng.',href:'/demo/little-memories'},{icon:CalendarCheck,title:'Lịch ngày cưới & hồi đáp',text:'Khách xem lịch, chỉ đường và phản hồi số người tham dự.',href:'/demo/the-wedding-journal'},{icon:MessageCircle,title:'Lời chúc & quà mừng',text:'Khám phá sổ lưu bút và tiện ích trong gói Diamond.',href:'/demo/afterglow-premiere'}].map(t=><a key={t.title} href={t.href} className="mp-feature-card"><t.icon size={25}/><h3>{t.title}</h3><p>{t.text}</p><span>Trải nghiệm demo <ArrowRight size={15}/></span></a>)}
    </div>
    {real&&<article className="mp-real-wedding"><img src={real.thumbnail} alt="Ảnh xem trước thiệp cưới thực tế" loading="lazy" decoding="async"/><div><span>THIỆP CƯỚI THỰC TẾ</span><h3>{real.name}</h3><p>Khám phá một sản phẩm đã được giới thiệu trong thư viện Wedding MP, từ lời mời đến từng chi tiết ngày vui.</p><a href={real.externalUrl??real.route} target="_blank" rel="noopener noreferrer">Xem thiệp thực tế <ArrowRight size={16}/></a></div></article>}
  </div></section>;
}
export function GuidePreview() {
  return <section className="mp-content-section mp-guide-preview"><div className="mp-content-inner"><header className="mp-content-heading"><span>WEDDING MP JOURNAL</span><h2>Cẩm nang dành cho hai bạn</h2><p>Những điều nhỏ giúp ngày vui được chuẩn bị chu đáo.</p></header><div className="mp-guide-grid">{guideArticles.slice(0,3).map((a,i)=><GuideCard key={a.slug} article={a} index={i}/>)}</div><a href="/huong-dan" className="mp-text-link">Xem tất cả bài hướng dẫn <ArrowRight size={16}/></a></div></section>;
}
function GuideCard({article,index}:{article:GuideArticle;index:number}) {
  const template=weddingTemplates.find(t=>t.id===article.templateId);
  return <article className="mp-guide-card"><a href={`/huong-dan/${article.slug}`}>{template&&<img src={template.thumbnail} alt="" loading="lazy" decoding="async"/>}<div><span>{String(index+1).padStart(2,'0')} / {article.category}</span><h3>{article.title}</h3><p>{article.description}</p><strong>Đọc bài viết <ArrowRight size={16}/></strong></div></a></article>;
}
export function GuidePage({article}:{article?:GuideArticle}) {
  return <div className="mp-content-page"><Navigation/><main>
    {article?<><section className="mp-article-hero"><a href="/huong-dan">← Cẩm nang Wedding MP</a><span>{article.category}</span><h1>{article.title}</h1><p>{article.description}</p></section><article className="mp-article-body">
      {article.sections.map(section=><section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(p=><p key={p}>{p}</p>)}{section.tips&&<ul>{section.tips.map(t=><li key={t}>{t}</li>)}</ul>}</section>)}
      <aside><Sparkles/><h3>Biến ý tưởng thành thiệp của hai bạn</h3><p>Khám phá thiết kế, mở bản demo và lựa chọn cách tạo phù hợp.</p><a href={article.templateId?`/demo/${article.templateId}`:'/templates'}>Xem mẫu gợi ý <ArrowRight size={16}/></a><a href="/tao-thiep">Tự tạo bản demo</a></aside>
    </article><section className="mp-content-section"><div className="mp-content-inner"><h2>Bài viết liên quan</h2><div className="mp-guide-grid">{guideArticles.filter(a=>a.slug!==article.slug).slice(0,3).map((a,i)=><GuideCard key={a.slug} article={a} index={i}/>)}</div></div></section></>:<>
      <section className="mp-article-hero"><span><BookOpen size={18}/> THE WEDDING GUIDE</span><h1>Chuẩn bị lời mời thật đẹp.</h1><p>Hướng dẫn sử dụng Wedding Invitation MP, cảm hứng mẫu thiệp và checklist thiết thực.</p><div className="mp-page-shortcuts"><a href="/tao-thiep">Tạo demo ngay <ArrowRight size={16}/></a><a href="/bang-gia">So sánh gói</a><a href="/tra-cuu">Tra cứu yêu cầu</a><a href={giftGuidePath}>Hướng dẫn sử dụng quà cưới</a></div></section>
      <section className="mp-content-section"><div className="mp-content-inner"><div className="mp-guide-grid">{guideArticles.map((a,i)=><GuideCard key={a.slug} article={a} index={i}/>)}</div></div></section><ServiceFaq/>
    </>}
  </main><EnhancedFooter/></div>;
}
export function PricingPage() {
  return <div className="mp-content-page"><Navigation/><main><section className="mp-article-hero"><span><WalletCards size={18}/> WEDDING MP SERVICES</span><h1>Chọn gói cho ngày vui.</h1><p>Từ lời mời tinh gọn đến thiệp tương tác nhiều lớp. Xem tính năng và trao đổi phạm vi trước khi xác nhận đơn.</p><a className="mp-text-link" href="/yeu-cau-thiep">Gửi yêu cầu tư vấn <ArrowRight size={17}/></a></section><PricingComparison/><ServiceFaq/></main><EnhancedFooter/></div>;
}
