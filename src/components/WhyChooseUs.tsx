import { motion } from 'motion/react';
import {
  ArrowUpRight,
  HeartHandshake,
  Palette,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { weddingTemplates } from '../data/templates';
import { ImageWithFallback } from './figma/ImageWithFallback';

const values = [
  {
    icon: Palette,
    title: 'Thiết kế có gu',
    description: 'Mỗi mẫu có một nhịp kể chuyện, bảng màu và hệ chữ riêng thay vì chỉ thay ảnh.',
  },
  {
    icon: Smartphone,
    title: 'Ưu tiên điện thoại',
    description: 'Bố cục, cỡ chữ và thao tác được tinh chỉnh cho màn hình khách mời sử dụng nhiều nhất.',
  },
  {
    icon: Sparkles,
    title: 'Cá nhân hóa vừa đủ',
    description: 'Tên, ngày cưới, hình ảnh, âm nhạc và lời mời đều có thể mang dấu ấn của hai bạn.',
  },
  {
    icon: HeartHandshake,
    title: 'Đồng hành đến ngày vui',
    description: 'Quy trình rõ ràng từ chọn mẫu, gửi nội dung, duyệt bản xem trước đến khi bàn giao.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="editorial-story" aria-labelledby="editorial-story-title">
      <div className="editorial-story__inner">
        <div className="editorial-story__visuals" aria-label="Không khí ngày cưới">
          <motion.figure
            className="editorial-story__figure editorial-story__figure--primary"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
          >
            <ImageWithFallback
              src="/images/editorial/bride-portrait.webp"
              alt="Cô dâu trong váy cưới trắng tại một khu vườn cổ điển"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Khoảnh khắc của riêng hai bạn</figcaption>
          </motion.figure>

          <motion.figure
            className="editorial-story__figure editorial-story__figure--secondary"
            initial={{ opacity: 0, y: 38 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.12 }}
          >
            <ImageWithFallback
              src="/images/editorial/reception-table.webp"
              alt="Bàn tiệc cưới trang nhã với hoa trắng và ánh nến"
              loading="lazy"
              decoding="async"
            />
          </motion.figure>

          <motion.figure
            className="editorial-story__figure editorial-story__figure--detail"
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.2 }}
          >
            <ImageWithFallback
              src="/images/editorial/ring-detail.webp"
              alt="Khoảnh khắc trao nhẫn cưới"
              loading="lazy"
              decoding="async"
            />
          </motion.figure>
        </div>

        <div className="editorial-story__content">
          <p className="editorial-story__eyebrow">Được làm để lưu giữ cảm xúc</p>
          <h2 id="editorial-story-title">
            Không chỉ là một lời mời.
            <em>Đó là câu chuyện của hai bạn.</em>
          </h2>
          <p className="editorial-story__lead">
            Một tấm thiệp tốt giúp khách mời cảm nhận ngày vui ngay từ lần chạm đầu tiên:
            đẹp, dễ xem và đủ gần gũi để muốn mở lại nhiều lần.
          </p>

          <div className="editorial-story__values">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.article
                  key={value.title}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <span><Icon aria-hidden="true" /></span>
                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.description}</p>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="editorial-story__footer">
            <div>
              <strong>{weddingTemplates.length}</strong>
              <span>mẫu thiệp đang hoạt động</span>
            </div>
            <div>
              <strong>03</strong>
              <span>gói linh hoạt theo nhu cầu</span>
            </div>
            <a href="/tinh-nang">
              Xem toàn bộ tính năng
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
