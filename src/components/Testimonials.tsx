import {useEffect,useState} from 'react';
import {Star,ShieldCheck,ArrowRight,MessageCircleHeart,Image,CalendarCheck} from 'lucide-react';
import {reviewRequest,type VerifiedReview} from '../lib/reviews';

// Illustrative content only. These are not customer testimonials, are not
// stored in the verified-review database, and never contribute to any rating.
export const reviewExamples = [
  {icon:Image,topic:'Giao diện & album',text:'“Mình muốn ảnh cưới rõ nét, thiệp đẹp trên điện thoại và mỗi mẫu có một dấu ấn riêng.”'},
  {icon:CalendarCheck,topic:'Trải nghiệm khách mời',text:'“Mở thiệp dễ, có chỉ đường và hồi đáp để hai bên gia đình tiện chuẩn bị.”'},
  {icon:MessageCircleHeart,topic:'Thiết kế & hỗ trợ',text:'“Mình muốn được xem bản demo và trao đổi chỉnh sửa trước khi nhận thiệp chính thức.”'},
];

export function ReviewExamples({unavailable=false}:{unavailable?:boolean}) {
  return <>
    <div className="review-example-intro"><strong>Ví dụ phản hồi minh họa</strong><p>{unavailable?'Chưa tải được đánh giá thật.':'Chưa có đánh giá xác thực được công khai.'} Các nội dung dưới đây chỉ minh họa những tiêu chí khách hàng có thể nhận xét, không phải lời của khách đã sử dụng dịch vụ.</p></div>
    <div className="verified-review-grid review-example-grid">{reviewExamples.map(example=><article key={example.topic} className="review-example">
      <span className="review-example-badge"><example.icon size={15}/> Ví dụ minh họa</span>
      <h3>{example.topic}</h3><p>{example.text}</p><small>Không phải đánh giá khách hàng thực tế</small>
    </article>)}</div>
  </>;
}

export function Testimonials({full=false}:{full?:boolean}) {
  const [reviews,setReviews]=useState<VerifiedReview[]>([]);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  useEffect(()=>{
    let alive=true;
    reviewRequest<VerifiedReview[]>('public').then(r=>{if(alive){setReviews(Array.isArray(r)?r:[]);setStatus('ready')}})
      .catch(()=>{if(alive)setStatus('error')});
    return()=>{alive=false};
  },[]);
  return <section id="testimonials" className="verified-reviews">
    <header><p>WEDDING MP · TRẢI NGHIỆM KHÁCH HÀNG</p><h2>Khách hàng nói gì về Wedding MP?</h2><p>Những đánh giá đã xác thực được công khai khi khách hàng đồng ý.</p></header>
    {reviews.length>0 ? <div className="verified-review-grid">{reviews.slice(0,full?100:3).map(r=><article key={r.id}>
      <span className="verified-badge"><ShieldCheck size={15}/> Đã sử dụng dịch vụ</span>
      <div className="review-stars" aria-label={`${r.rating}/5 sao`}>{Array.from({length:5},(_,i)=><Star key={i} size={17} fill={i<r.rating?'currentColor':'none'}/>)}</div>
      <p>“{r.message}”</p><strong>{r.display_name}</strong><small>{new Date(r.submitted_at).toLocaleDateString('vi-VN')}</small>
    </article>)}</div> : status==='loading' ? <p className="verified-empty" role="status">Đang tải đánh giá…</p> : <ReviewExamples unavailable={status==='error'}/>}
    {!full&&<a className="review-more" href="/danh-gia">Xem trang đánh giá <ArrowRight size={16}/></a>}
  </section>;
}
