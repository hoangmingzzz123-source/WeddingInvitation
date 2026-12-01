import { useState } from 'react';
import { motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Play, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import introVideo from '../asset/WeddingInvitationMP_Intro.mp4';
import {introPoster,introPosterSrcSet} from '../data/optimizedImages';

export function VideoSection() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  return (
    <section className="home-video relative py-24 px-4 md:px-16 bg-gradient-to-b from-[#FAF7F2] to-white overflow-hidden">
      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12 space-y-4"
        >
          <h2 
            className="text-5xl md:text-6xl text-[#C29B43]"
            id="video-section-pointer"
            style={{ fontFamily: '"Wedding Serif", serif' }}
          >
            Xem Video Giới Thiệu
          </h2>
          <p className="text-xl text-[#4A4A4A] max-w-2xl mx-auto ">
            Khám phá tấm thiệp được cá nhân hóa cho câu chuyện của hai bạn.
          </p>
        </motion.div>

        {/* Video Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl group"
        >
          {/* Thumbnail */}
          <ImageWithFallback
            src={introPoster}
            srcSet={introPosterSrcSet}
            sizes="(max-width: 640px) 94vw, (max-width: 1024px) 86vw, 960px"
            loading="lazy" decoding="async" width={768} height={432}
            alt="Ảnh bìa video giới thiệu thiệp cưới"
            className="w-full h-full object-cover"
          />

          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-all" />

          {/* Play Button */}
          <motion.button
            type="button"
            aria-label="Phát video giới thiệu"
            aria-haspopup="dialog"
            onClick={() => setIsVideoOpen(true)}
            className="absolute inset-0 flex cursor-pointer items-center justify-center"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="w-24 h-24 bg-[#C29B43] rounded-full flex items-center justify-center shadow-2xl"
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(194, 155, 67, 0.4)',
                  '0 0 0 20px rgba(194, 155, 67, 0)',
                ],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
              }}
            >
              <Play className="w-10 h-10 text-white ml-1" fill="white" />
            </motion.div>
          </motion.button>
        </motion.div>

        {/* Video Modal */}
        <Dialog.Root open={isVideoOpen} onOpenChange={setIsVideoOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="home-video-modal__overlay" />
            <Dialog.Content className="home-video-modal" onCloseAutoFocus={(event) => {
              event.preventDefault();
              document.querySelector<HTMLButtonElement>('[aria-label="Phát video giới thiệu"]')?.focus({ preventScroll: true });
            }}>
              <div className="home-video-modal__header">
                <Dialog.Title>Video giới thiệu</Dialog.Title>
                <Dialog.Close asChild>
                  <button type="button" aria-label="Đóng video"><X aria-hidden="true" /></button>
                </Dialog.Close>
              </div>
              <Dialog.Description className="visually-hidden">Video giới thiệu thiệp cưới online.</Dialog.Description>
              {isVideoOpen && <video
                src={introVideo}
                aria-label="Video giới thiệu thiệp cưới online"
                poster={introPoster}
                autoPlay
                controls
                playsInline
                preload="none"
              >
                Trình duyệt của bạn chưa hỗ trợ video MP4.
              </video>}
              <a className="home-video-modal__fallback" href={introVideo} target="_blank" rel="noopener noreferrer">Mở video trực tiếp nếu không phát được</a>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </section>
  );
}
