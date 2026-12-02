import {PackagePrice} from './PackagePrice';
import React, { useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Sparkles, Heart, Play } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { weddingTemplates } from '../data/templates';

const compactQuery='(max-width: 700px), (prefers-reduced-motion: reduce)';
const subscribeMotion=(notify:()=>void)=>{const q=window.matchMedia(compactQuery);q.addEventListener('change',notify);return()=>q.removeEventListener('change',notify);};
const compactSnapshot=()=>window.matchMedia(compactQuery).matches;
export function HeroSection() {
  const compactMotion=useSyncExternalStore(subscribeMotion,compactSnapshot,()=>true);
  return (
    <section id="home" className="home-hero relative min-h-screen flex items-center justify-center px-4 md:px-16 pt-28 pb-16 overflow-hidden">
      <div className="home-hero__static-background absolute inset-0 z-0" aria-hidden="true"/>
      {!compactMotion && <div className="home-hero__particles absolute inset-0 pointer-events-none z-0" aria-hidden="true">{Array.from({length:6},(_,i)=><i key={i} style={{left:`${(i*37+13)%100}%`,top:`${(i*23+11)%100}%`,animationDelay:`${i*1.5}s`}}/>)}</div>}
      {/* Content Container */}
      <div className="home-hero__layout relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <motion.div
          initial={compactMotion ? false : { opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="home-hero__copy space-y-6 text-center lg:text-left"
        >
          <motion.div
            initial={compactMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFF4D3] rounded-full shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-[#C29B43]" />
            <span className="text-sm text-[#A88434]">Cá nhân hóa · Tinh tế · Tối ưu mobile</span>
          </motion.div>

          <motion.h1
            initial={compactMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl text-[#C29B43] tracking-wide"
            style={{ 
              fontFamily: '"Wedding Serif", serif',
              letterSpacing: '0.5px',
            }}
          >
            <motion.span
              animate={compactMotion ? undefined : {
                textShadow: [
                  '0 0 10px rgba(194, 155, 67, 0.3)',
                  '0 0 20px rgba(194, 155, 67, 0.5)',
                  '0 0 10px rgba(194, 155, 67, 0.3)',
                ],
              }}
              transition={{
                duration: 4,
                repeat: compactMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
            >
              Thiệp Cưới Online
            </motion.span>
          </motion.h1>

          <motion.p
            initial={compactMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-xl md:text-2xl text-[#4A4A4A]"
            style={{ 
              fontFamily: '"Wedding Sans", sans-serif',
              fontWeight: 300,
            }}
          >
            Một đường link nhỏ, trọn vẹn câu chuyện của hai bạn.

          </motion.p>

          <motion.div
            initial={compactMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
          >
            {/* Main CTA with Glow */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={() => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })}
                className="relative bg-[#C29B43] hover:bg-[#A88434] text-white px-8 py-6 rounded-full shadow-lg overflow-hidden group"
                style={{ fontFamily: '"Wedding Sans", sans-serif' }}
              >
                {/* Golden Glow Effect */}
                <motion.div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    boxShadow: '0 0 25px rgba(194, 155, 67, 0.8), inset 0 0 20px rgba(255, 215, 0, 0.3)',
                  }}
                />
                
                {/* Shimmer Animation */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={compactMotion ? undefined : {
                    x: ['-200%', '200%'],
                  }}
                  transition={{
                    duration: 3,
                    repeat: compactMotion ? 0 : Infinity,
                    ease: "linear",
                  }}
                />

                <span className="relative z-10 flex items-center">
                  <Heart className="w-5 h-5 mr-2" />
                  Xem {weddingTemplates.length} mẫu thiệp
                </span>
              </Button>
            </motion.div>

            {/* Secondary CTA */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={() => {
                  const videoSection = document.querySelector('[id="video-section-pointer"]');
                  videoSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                variant="outline"
                className="border-2 border-[#C29B43] text-[#C29B43] hover:bg-[#C29B43] hover:text-white px-8 py-6 rounded-full transition-all group"
                style={{ fontFamily: '"Wedding Sans", sans-serif' }}
              >
                <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Xem Video Demo
              </Button>
            </motion.div>
          </motion.div>

          {/* Quick Links to Packages */}
          <motion.div
            initial={compactMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-3 justify-center lg:justify-start pt-4"
          >
            {[
              { id: '109k' as const, label: 'Basic', color: '#F7DADA' },
              { id: '159k' as const, label: 'Premium', color: '#FFE5B4' },
              { id: '199k' as const, label: 'Diamond', color: '#E6D7FF' },
            ].map((pkg, i) => (
              <motion.button
                key={pkg.id}
                whileHover={{ scale: 1.1, y: -2 }}
                onClick={() => {
                  window.location.hash = `templates-filter-${pkg.id}`;
                  setTimeout(() => {
                    document.getElementById('templates')?.scrollIntoView({ 
                      behavior: 'smooth',
                      block: 'start'
                    });
                  }, 100);
                }}
                className="px-4 py-2 rounded-full text-sm transition-all shadow-md hover:shadow-lg"
                style={{
                  backgroundColor: pkg.color,
                  color: '#1B2A41',
                }}
              >
                {pkg.label} <PackagePrice tier={pkg.id} compact/>
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Content - Mockup */}
        <motion.div
          initial={compactMotion ? false : { opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="home-hero__visual relative"
        >
          <motion.div
            animate={{ 
              y: compactMotion ? 0 : [0, -12, 0],
              rotate: compactMotion ? 0 : [2, 3, 2],
            }}
            transition={{
              duration: 6,
              repeat: compactMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="home-hero__card relative z-10"
          >
            <div className="relative">
              <motion.div
                className="absolute inset-0 blur-3xl opacity-30 rounded-3xl"
                style={{ background: 'radial-gradient(circle, #FFDDB0 0%, transparent 70%)' }}
                animate={compactMotion ? undefined : {
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 4,
                  repeat: compactMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
              />
              <ImageWithFallback
                src="/images/wedding-hero-768.webp"
                srcSet="/images/wedding-hero-576.webp 576w, /images/wedding-hero-768.webp 768w"
                sizes="(max-width: 544px) 74vw, (max-width: 1024px) 368px, 432px"
                width={768}
                height={1152}
                fetchPriority="high"
                decoding="async"
                alt="Cô dâu và chú rể trong không gian lễ cưới với hoa trắng"
                className="home-hero__image relative rounded-3xl shadow-2xl"
              />
            </div>
          </motion.div>

          {/* Decorative Elements */}
          <motion.div
            className="absolute -top-10 -left-10 w-32 h-32 bg-[#F7DADA] rounded-full blur-3xl opacity-20"
            animate={{
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 5,
              repeat: compactMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#C29B43] rounded-full blur-3xl opacity-10"
            animate={{
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 6,
              repeat: compactMotion ? 0 : Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
