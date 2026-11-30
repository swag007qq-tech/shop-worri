import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CloverIcon, SparkleIcon } from './DecorativeArt';

interface CloverParticle {
  id: number;
  x: string;
  y: string;
  rotate: number;
  scale: number;
  delay: number;
  duration: number;
  sizeClass: string;
  withStem?: boolean;
}

const CLOVER_PARTICLES: CloverParticle[] = [
  { id: 1, x: '-42vw', y: '-38vh', rotate: -55, scale: 1.15, delay: 0.05, duration: 2.35, sizeClass: 'w-9 h-9 sm:w-12 sm:h-12', withStem: true },
  { id: 2, x: '44vw', y: '-36vh', rotate: 52, scale: 1.1, delay: 0.08, duration: 2.4, sizeClass: 'w-8 h-8 sm:w-11 sm:h-11', withStem: true },
  { id: 3, x: '-46vw', y: '6vh', rotate: -82, scale: 0.95, delay: 0.12, duration: 2.25, sizeClass: 'w-8 h-8 sm:w-10 sm:h-10' },
  { id: 4, x: '46vw', y: '8vh', rotate: 76, scale: 1.0, delay: 0.1, duration: 2.3, sizeClass: 'w-8 h-8 sm:w-11 sm:h-11' },
  { id: 5, x: '-38vw', y: '40vh', rotate: -42, scale: 1.15, delay: 0.15, duration: 2.4, sizeClass: 'w-9 h-9 sm:w-12 sm:h-12', withStem: true },
  { id: 6, x: '40vw', y: '38vh', rotate: 48, scale: 1.05, delay: 0.18, duration: 2.35, sizeClass: 'w-9 h-9 sm:w-11 sm:h-11', withStem: true },
  { id: 7, x: '-16vw', y: '-44vh', rotate: -28, scale: 0.9, delay: 0.2, duration: 2.2, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9' },
  { id: 8, x: '18vw', y: '-43vh', rotate: 34, scale: 0.95, delay: 0.22, duration: 2.25, sizeClass: 'w-8 h-8 sm:w-10 sm:h-10' },
  { id: 9, x: '-14vw', y: '44vh', rotate: -60, scale: 0.9, delay: 0.26, duration: 2.15, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9' },
  { id: 10, x: '16vw', y: '43vh', rotate: 58, scale: 0.95, delay: 0.24, duration: 2.2, sizeClass: 'w-7 h-7 sm:w-10 sm:h-10' },
  { id: 11, x: '-30vw', y: '-18vh', rotate: -95, scale: 0.85, delay: 0.34, duration: 2.1, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', withStem: true },
  { id: 12, x: '32vw', y: '-16vh', rotate: 88, scale: 0.88, delay: 0.38, duration: 2.1, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', withStem: true },
  { id: 13, x: '-28vw', y: '24vh', rotate: -50, scale: 0.92, delay: 0.45, duration: 2.0, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9' },
  { id: 14, x: '30vw', y: '22vh', rotate: 54, scale: 0.9, delay: 0.48, duration: 2.0, sizeClass: 'w-7 h-7 sm:w-9 sm:h-9' },
  { id: 15, x: '0vw', y: '-46vh', rotate: 22, scale: 0.85, delay: 0.52, duration: 1.95, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8' },
  { id: 16, x: '2vw', y: '46vh', rotate: -30, scale: 0.85, delay: 0.55, duration: 1.95, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8' },
  { id: 17, x: '-44vw', y: '-16vh', rotate: -70, scale: 0.8, delay: 0.62, duration: 1.9, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', withStem: true },
  { id: 18, x: '45vw', y: '-14vh', rotate: 68, scale: 0.82, delay: 0.65, duration: 1.9, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', withStem: true },
  { id: 19, x: '-22vw', y: '-34vh', rotate: -40, scale: 0.78, delay: 0.72, duration: 1.8, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8' },
  { id: 20, x: '24vw', y: '34vh', rotate: 44, scale: 0.8, delay: 0.75, duration: 1.8, sizeClass: 'w-6 h-6 sm:w-8 sm:h-8' },
];

const SPARKLE_PARTICLES = [
  { id: 1, x: '-32vw', y: '-26vh', delay: 0.12 },
  { id: 2, x: '34vw', y: '-24vh', delay: 0.25 },
  { id: 3, x: '-35vw', y: '28vh', delay: 0.42 },
  { id: 4, x: '32vw', y: '26vh', delay: 0.55 },
  { id: 5, x: '0vw', y: '-36vh', delay: 0.65 },
  { id: 6, x: '0vw', y: '36vh', delay: 0.75 },
];

export const IntroSplash: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);

    // Total intro duration: 3 seconds (2.55s showcase + 0.45s fade-out)
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2550);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4 select-none pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, #F2F8E0 0%, #DCEBC0 48%, #C4DC9A 100%)',
          }}
          aria-label="Заставка Shop_worri#clen"
        >
          {/* Soft glowing aura behind the floating logo */}
          <div
            className="absolute w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full bg-white/55 blur-3xl"
            aria-hidden="true"
          />

          {/* Center anchor for screen-wide clovers + forward/backward floating logo */}
          <div className="relative flex items-center justify-center">
            {/* Clovers smoothly scattering across the whole screen */}
            {!prefersReducedMotion &&
              CLOVER_PARTICLES.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.15, opacity: 0, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    scale: [0.15, p.scale * 1.1, p.scale * 0.92],
                    opacity: [0, 0.96, 0.82, 0],
                    rotate: p.rotate,
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute z-10"
                  aria-hidden="true"
                >
                  <CloverIcon className={p.sizeClass} withStem={p.withStem} />
                </motion.div>
              ))}

            {/* Soft sparkles scattering smoothly */}
            {!prefersReducedMotion &&
              SPARKLE_PARTICLES.map((s) => (
                <motion.div
                  key={`sparkle-${s.id}`}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                  animate={{
                    x: s.x,
                    y: s.y,
                    scale: [0.2, 1.15, 0.55],
                    opacity: [0, 0.9, 0],
                  }}
                  transition={{
                    duration: 1.9,
                    delay: s.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute z-10 text-[#FAF2BC]"
                  aria-hidden="true"
                >
                  <SparkleIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                </motion.div>
              ))}

            {/* Logo smoothly moving forward and backward (scale + gentle float) */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.85 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      scale: [0.88, 1.07, 0.94, 1.05, 0.98],
                      y: [8, -6, 4, -4, 0],
                    }
              }
              transition={{
                duration: 2.55,
                ease: 'easeInOut',
              }}
              className="relative z-20 w-[76vw] max-w-[295px] sm:max-w-[385px] lg:max-w-[440px]"
            >
              <img
                src="/assets/intro-logo.png"
                alt="Shop_worri#clen"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain drop-shadow-[0_14px_28px_rgba(105,138,57,0.28)]"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
