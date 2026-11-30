import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Play, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { HERO_IMAGES } from '../utils/imageConstants';

const desktopVideoUrl = 'https://youtube.com/shorts/1Klof84DNic?si=498FWUmZT18akGNI';
const mobileVideoUrl = 'https://youtube.com/shorts/1Klof84DNic?si=498FWUmZT18akGNI';

function youtubeEmbedUrl(value: string) {
  const url = new URL(value);
  const videoId = url.pathname.match(/\/(?:shorts|embed)\/([\w-]+)/)?.[1] ?? url.searchParams.get('v');
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) return '';
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`;
}

export function VideoSection() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia('(max-width: 767px)').matches,
  );

  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => setIsMobileViewport(viewport.matches);
    updateViewport();
    viewport.addEventListener('change', updateViewport);
    window.addEventListener('resize', updateViewport);
    return () => {
      viewport.removeEventListener('change', updateViewport);
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  const embedUrl = youtubeEmbedUrl(isMobileViewport ? mobileVideoUrl : desktopVideoUrl);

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
            style={{ fontFamily: '"Playfair Display", serif' }}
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
            src={HERO_IMAGES.banner}
            alt="Video Preview"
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
              <Dialog.Description className="visually-hidden">Xem video giới thiệu hoặc mở trực tiếp trên YouTube.</Dialog.Description>
              <iframe
                src={embedUrl}
                title="Video giới thiệu thiệp cưới online"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <a href={isMobileViewport ? mobileVideoUrl : desktopVideoUrl} target="_blank" rel="noopener noreferrer">Không phát được? Mở trên YouTube</a>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </section>
  );
}
