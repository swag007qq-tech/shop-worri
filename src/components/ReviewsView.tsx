import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { SparkleIcon } from './DecorativeArt';

const SOFT_LIGHT_MOTES = [
  { id: 1, x: -78, y: -54, size: 'w-4 h-4', kind: 'sparkle' as const, color: 'text-white/90', delay: 0.15, duration: 2.5 },
  { id: 2, x: 84, y: -48, size: 'w-4 h-4', kind: 'sparkle' as const, color: 'text-[#D6F2A2]/90', delay: 0.3, duration: 2.45 },
  { id: 3, x: -58, y: -72, size: 'w-3 h-3', kind: 'orb' as const, color: 'bg-white/80', delay: 0.45, duration: 2.35 },
  { id: 4, x: 64, y: -76, size: 'w-3.5 h-3.5', kind: 'orb' as const, color: 'bg-[#C9EA8A]/75', delay: 0.25, duration: 2.5 },
  { id: 5, x: -96, y: 12, size: 'w-3.5 h-3.5', kind: 'sparkle' as const, color: 'text-[#C8EA89]/85', delay: 0.55, duration: 2.3 },
  { id: 6, x: 96, y: 16, size: 'w-3.5 h-3.5', kind: 'sparkle' as const, color: 'text-white/85', delay: 0.4, duration: 2.4 },
  { id: 7, x: -24, y: -82, size: 'w-3.5 h-3.5', kind: 'sparkle' as const, color: 'text-white/90', delay: 0.7, duration: 2.2 },
  { id: 8, x: 28, y: 60, size: 'w-3 h-3', kind: 'orb' as const, color: 'bg-[#E5F7BE]/75', delay: 0.6, duration: 2.25 },
  { id: 9, x: -42, y: 54, size: 'w-3 h-3', kind: 'orb' as const, color: 'bg-white/75', delay: 0.85, duration: 2.05 },
  { id: 10, x: 18, y: -62, size: 'w-4 h-4', kind: 'sparkle' as const, color: 'text-[#D9F3A8]/90', delay: 0.95, duration: 1.95 },
];

const TELEGRAM_CHANNEL_URL = 'https://t.me/adoptmss';

export const ReviewsView: React.FC = () => {
  const [lightBurstKey, setLightBurstKey] = useState(0);
  const [isBursting, setIsBursting] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    return () => {
      if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    };
  }, []);

  const handleTykClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (redirectTimerRef.current) window.clearTimeout(redirectTimerRef.current);
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);

    setLightBurstKey((prev) => prev + 1);
    setIsBursting(true);

    const openChannel = () => {
      const link = document.createElement('a');
      link.href = TELEGRAM_CHANNEL_URL;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const delayMs = prefersReducedMotion ? 450 : 3000;
    redirectTimerRef.current = window.setTimeout(openChannel, delayMs);
    fadeTimerRef.current = window.setTimeout(() => setIsBursting(false), 3200);
  };

  return (
    <section
      aria-label="Отзывы и пруфы выдачи"
      className="relative w-full pt-4 sm:pt-5 lg:pt-6 pb-8"
    >
      {/* Top-center satin bow straddling the upper card border */}
      <img
        src="/assets/reviews-top-bow.png"
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none select-none absolute -top-2 sm:-top-3 left-1/2 -translate-x-1/2 w-[165px] sm:w-[225px] lg:w-[260px] h-auto z-30"
      />

      {/* Double-rim main glass panel */}
      <div className="sage-outer-rim rounded-[32px] sm:rounded-[40px] p-[4px] sm:p-[5px] relative">
        <div className="sage-product-card rounded-[28px] sm:rounded-[35px] relative overflow-hidden min-h-[340px] sm:min-h-[430px] lg:min-h-[470px] flex flex-col items-center justify-center px-5 py-14 sm:px-14 sm:py-16">
          {/* Subtle connecting satin ribbon curves matching the photo */}
          <svg
            viewBox="0 0 1100 480"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-55 z-0"
            aria-hidden="true"
          >
            <path
              d="M420 26 C310 55 215 110 155 185"
              stroke="#B4CE84"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M680 26 C790 10 925 25 1030 95"
              stroke="#B4CE84"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Left hand-drawn ribbon, clover & sparkles */}
          <img
            src="/assets/reviews-left-decor.png"
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute left-0 top-0 bottom-0 h-full w-auto max-w-[26%] sm:max-w-[22%] object-contain object-left opacity-45 sm:opacity-95 z-0"
          />

          {/* Right hand-drawn two clovers, ribbon & sparkles */}
          <img
            src="/assets/reviews-right-decor.png"
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute right-0 top-0 bottom-0 h-full w-auto max-w-[28%] sm:max-w-[24%] object-contain object-right opacity-45 sm:opacity-95 z-0"
          />

          {/* Subtle top-left & bottom-left sparkles matching the photo */}
          <SparkleIcon
            className="hidden sm:block pointer-events-none absolute left-[24%] top-[24%] w-5 h-5 text-[#98B96A] z-0"
            filled={false}
          />
          <SparkleIcon
            className="hidden sm:block pointer-events-none absolute left-[24%] bottom-[16%] w-5 h-5 text-[#7CA04C] z-0"
            filled={false}
          />

          {/* Small clover near lower-right of ТЫК button */}
          <img
            src="/assets/reviews-small-clover.png"
            alt=""
            referrerPolicy="no-referrer"
            className="hidden sm:block pointer-events-none select-none absolute right-[23%] bottom-[12%] w-12 lg:w-16 h-auto z-10 opacity-95"
          />

          {/* Center headline text */}
          <div className="relative z-20 text-center max-w-[92%] sm:max-w-[540px] lg:max-w-[620px]">
            <h1 className="text-[20px] min-[400px]:text-[22px] sm:text-[28px] lg:text-[32px] font-extrabold text-[#678839] leading-[1.28] tracking-tight">
              посмотреть пруфы выдачи
              <br />
              и отзывы от клиентов
              <br />
              можно тут -
            </h1>
          </div>

          {/* Action button row: burst marks + glossy "ТЫК ♡" button + burst marks */}
          <div className="relative z-20 mt-6 sm:mt-8 flex items-center justify-center gap-3 sm:gap-5">
            {/* Left 3 slanted accent lines */}
            <svg
              viewBox="0 0 36 56"
              fill="none"
              className="w-6 h-10 sm:w-8 sm:h-12 text-[#719241] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M10 8L28 19M5 29L27 29M11 49L28 38"
                stroke="currentColor"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            </svg>

            {/* Double-rim glossy "ТЫК ♡" pill with soft 3-second white-green light animation */}
            <div className="relative flex items-center justify-center">
              <AnimatePresence>
                {isBursting && (
                  <div
                    key={lightBurstKey}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
                    aria-hidden="true"
                  >
                    {/* Gentle breathing pearlescent-white & pastel-matcha glow */}
                    <motion.span
                      initial={{ scale: 0.75, opacity: 0 }}
                      animate={
                        prefersReducedMotion
                          ? { scale: 1.25, opacity: [0, 0.45, 0] }
                          : {
                              scale: [0.8, 1.55, 1.8, 2.05],
                              opacity: [0, 0.55, 0.48, 0],
                            }
                      }
                      exit={{ opacity: 0 }}
                      transition={{ duration: 2.95, ease: 'easeInOut' }}
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255,255,255,0.82) 0%, rgba(214,240,164,0.52) 45%, rgba(169,212,102,0.2) 75%, transparent 100%)',
                      }}
                      className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full blur-xl"
                    />

                    {/* Soft pearlescent-white halo ripple */}
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1.95, opacity: [0, 0.55, 0.25, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.6, ease: 'easeOut' }}
                        style={{
                          boxShadow:
                            '0 0 18px rgba(255,255,255,0.65), 0 0 28px rgba(188,224,124,0.45)',
                        }}
                        className="absolute inset-0 rounded-full border border-white/80 blur-[0.5px]"
                      />
                    )}

                    {/* Second slow pastel-green halo ripple */}
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scale: 0.96, opacity: 0 }}
                        animate={{ scale: 2.25, opacity: [0, 0.45, 0.2, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.85, delay: 0.35, ease: 'easeOut' }}
                        style={{
                          boxShadow: '0 0 22px rgba(178, 218, 108, 0.45)',
                        }}
                        className="absolute inset-0 rounded-full border border-[#C3E588]/70 blur-[0.5px]"
                      />
                    )}

                    {/* Slow floating white & pastel-green light motes */}
                    {!prefersReducedMotion &&
                      SOFT_LIGHT_MOTES.map((mote) => (
                        <motion.span
                          key={mote.id}
                          initial={{ x: 0, y: 6, scale: 0.3, opacity: 0 }}
                          animate={{
                            x: mote.x,
                            y: mote.y,
                            scale: [0.3, 0.95, 0.65],
                            opacity: [0, 0.78, 0.55, 0],
                          }}
                          transition={{
                            duration: mote.duration,
                            delay: mote.delay,
                            ease: 'easeInOut',
                          }}
                          className={`absolute ${
                            mote.kind === 'orb'
                              ? `${mote.size} rounded-full ${mote.color} blur-[1px]`
                              : `drop-shadow-[0_0_5px_rgba(255,255,255,0.7)] ${mote.color}`
                          }`}
                        >
                          {mote.kind === 'sparkle' && (
                            <SparkleIcon className={mote.size} />
                          )}
                        </motion.span>
                      ))}
                  </div>
                )}
              </AnimatePresence>

              <motion.div
                animate={
                  isBursting && !prefersReducedMotion
                    ? { scale: [1, 0.97, 1.03, 1.01, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 2.8, ease: 'easeInOut' }}
                className={`sage-outer-rim rounded-full p-1 sm:p-1.5 relative z-10 transition-all duration-700 ${
                  isBursting
                    ? 'shadow-[0_0_24px_rgba(255,255,255,0.8),0_0_38px_rgba(180,222,110,0.55)]'
                    : ''
                }`}
              >
                <a
                  href={TELEGRAM_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleTykClick}
                  className="sage-pill-active relative overflow-hidden min-h-[54px] sm:min-h-[66px] px-8 sm:px-14 rounded-full inline-flex items-center justify-center gap-2.5 sm:gap-3.5 text-white font-black text-xl sm:text-[26px] lg:text-[28px] tracking-wide whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
                >
                  {/* Slow silky white-green light shimmer gliding across the button */}
                  <AnimatePresence>
                    {isBursting && !prefersReducedMotion && (
                      <motion.span
                        key={`sweep-${lightBurstKey}`}
                        initial={{ x: '-130%', opacity: 0 }}
                        animate={{ x: '150%', opacity: [0, 0.55, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 2.2, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-y-0 w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/55 to-[#DDF5AC]/35"
                        aria-hidden="true"
                      />
                    )}
                  </AnimatePresence>

                  <span className="relative z-10">ТЫК</span>
                  <Heart
                    className={`relative z-10 w-6 h-6 sm:w-7 sm:h-7 shrink-0 transition-all duration-700 ${
                      isBursting ? 'fill-white/90 scale-105' : ''
                    }`}
                    strokeWidth={2.7}
                  />
                </a>
              </motion.div>
            </div>

            {/* Right 3 slanted accent lines */}
            <svg
              viewBox="0 0 36 56"
              fill="none"
              className="w-6 h-10 sm:w-8 sm:h-12 text-[#719241] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M26 8L8 19M31 29L9 29M25 49L8 38"
                stroke="currentColor"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
