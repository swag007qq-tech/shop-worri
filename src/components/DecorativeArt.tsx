import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart } from 'lucide-react';

export const CloverIcon: React.FC<{ className?: string; withStem?: boolean }> = ({
  className = 'w-5 h-5',
  withStem = false,
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="exactCloverGrad" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#DDF0B2" />
        <stop offset="58%" stopColor="#B3D07B" />
        <stop offset="100%" stopColor="#8DB057" />
      </radialGradient>
    </defs>
    {withStem && (
      <path
        d="M18 19.5C18 24.5 19.3 29.2 21.8 32"
        stroke="#749841"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    )}
    <path
      d="M18 17.5C14.3 13 11.4 7 15 4.4C16.8 3.2 18 5.2 18 5.2C18 5.2 19.2 3.2 21 4.4C24.6 7 21.7 13 18 17.5Z"
      fill="url(#exactCloverGrad)"
      stroke="#759942"
      strokeWidth="1.25"
    />
    <path
      d="M18 18.5C14.3 23 11.4 29 15 31.6C16.8 32.8 18 30.8 18 30.8C18 30.8 19.2 32.8 21 31.6C24.6 29 21.7 23 18 18.5Z"
      fill="url(#exactCloverGrad)"
      stroke="#759942"
      strokeWidth="1.25"
    />
    <path
      d="M17.5 18C13 14.3 7 11.4 4.4 15C3.2 16.8 5.2 18 5.2 18C5.2 18 3.2 19.2 4.4 21C7 24.6 13 21.7 17.5 18Z"
      fill="url(#exactCloverGrad)"
      stroke="#759942"
      strokeWidth="1.25"
    />
    <path
      d="M18.5 18C23 14.3 29 11.4 31.6 15C32.8 16.8 30.8 18 30.8 18C30.8 18 32.8 19.2 31.6 21C29 24.6 23 21.7 18.5 18Z"
      fill="url(#exactCloverGrad)"
      stroke="#759942"
      strokeWidth="1.25"
    />
    <circle cx="15.2" cy="9.2" r="1.4" fill="#FFFFFF" fillOpacity="0.7" />
    <circle cx="9.6" cy="15.8" r="1.2" fill="#FFFFFF" fillOpacity="0.6" />
    <circle cx="18" cy="18" r="1.5" fill="#E9F5CE" />
  </svg>
);

export const SparkleIcon: React.FC<{ className?: string; filled?: boolean }> = ({
  className = 'w-4 h-4',
  filled = true,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 2C12.7 7.6 16.4 11.3 22 12C16.4 12.7 12.7 16.4 12 22C11.3 16.4 7.6 12.7 2 12C7.6 11.3 11.3 7.6 12 2Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0.8' : '1.8'}
      strokeLinejoin="round"
    />
  </svg>
);

/* Exact cute shopping cart icon with tiny leaf/heart inside basket matching the mockup */
export const CuteCartIcon: React.FC<{ className?: string; strokeColor?: string }> = ({
  className = 'w-5 h-5',
  strokeColor = 'currentColor',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3.5 5.5H6.8L9.6 17.5C9.85 18.55 10.8 19.3 11.9 19.3H21.2C22.25 19.3 23.15 18.6 23.45 17.6L25.2 10.6C25.4 9.8 24.8 9 23.95 9H8.2"
      stroke={strokeColor}
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Cute tiny heart/butterfly accent inside basket */}
    <path
      d="M13.6 13.4C13.6 12.2 15.2 11.8 16 12.8C16.8 11.8 18.4 12.2 18.4 13.4C18.4 14.7 16 15.9 16 15.9C16 15.9 13.6 14.7 13.6 13.4Z"
      fill={strokeColor}
    />
    <circle cx="11.8" cy="22.8" r="1.7" fill={strokeColor} />
    <circle cx="20.6" cy="22.8" r="1.7" fill={strokeColor} />
  </svg>
);

/* Exact rounded 3-peak crown with pearl tips matching the admin button */
export const CuteCrownIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.5 19.5L3.8 10.2L9.6 14.2L14 7.5L18.4 14.2L24.2 10.2L23.5 19.5C23.4 20.6 22.5 21.4 21.4 21.4H6.6C5.5 21.4 4.6 20.6 4.5 19.5Z"
      fill="#C6DC9B"
      fillOpacity="0.6"
      stroke="#729442"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="3.8" cy="8.8" r="1.6" fill="#B5D184" stroke="#729442" strokeWidth="1.4" />
    <circle cx="14" cy="6" r="1.7" fill="#B5D184" stroke="#729442" strokeWidth="1.4" />
    <circle cx="24.2" cy="8.8" r="1.6" fill="#B5D184" stroke="#729442" strokeWidth="1.4" />
  </svg>
);

const playKawaiiMeow = (ctxRef: React.MutableRefObject<AudioContext | null>) => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    // Gentle formant bandpass-like lowpass filter for a warm kitten vocal tone
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.44);
    filter.Q.setValueAtTime(2.6, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.18, now + 0.045);
    masterGain.gain.setValueAtTime(0.16, now + 0.16);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    // Main pitch contour: quick rise ("me-") then soft downward glide ("-ow")
    const mainOsc = ctx.createOscillator();
    mainOsc.type = 'triangle';
    mainOsc.frequency.setValueAtTime(530, now);
    mainOsc.frequency.exponentialRampToValueAtTime(840, now + 0.085);
    mainOsc.frequency.exponentialRampToValueAtTime(435, now + 0.44);

    // Soft harmonic layer for sweetness
    const harmonicOsc = ctx.createOscillator();
    const harmonicGain = ctx.createGain();
    harmonicOsc.type = 'sine';
    harmonicOsc.frequency.setValueAtTime(1060, now);
    harmonicOsc.frequency.exponentialRampToValueAtTime(1680, now + 0.085);
    harmonicOsc.frequency.exponentialRampToValueAtTime(870, now + 0.44);
    harmonicGain.gain.setValueAtTime(0.25, now);

    mainOsc.connect(filter);
    harmonicOsc.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    mainOsc.start(now);
    harmonicOsc.start(now);
    mainOsc.stop(now + 0.48);
    harmonicOsc.stop(now + 0.48);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
};

export const BrandMascotLogo: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const [meowKey, setMeowKey] = useState(0);
  const [showMeow, setShowMeow] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleCatClick = () => {
    playKawaiiMeow(audioCtxRef);
    setMeowKey((prev) => prev + 1);
    setShowMeow(true);

    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setShowMeow(false);
    }, 1550);
  };

  return (
    <motion.button
      type="button"
      onClick={handleCatClick}
      aria-label="Нажать на котика — сказать meow"
      whileTap={{ scale: 0.96 }}
      animate={
        meowKey > 0
          ? { scale: [1, 1.045, 0.98, 1], rotate: [0, -1.8, 1.5, 0] }
          : { scale: 1, rotate: 0 }
      }
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className={`relative select-none flex items-center justify-center cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] group ${className}`}
    >
      {!imgError ? (
        <img
          src="/assets/mascot-logo.png"
          alt="Shop_worri#clen"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-auto object-contain pointer-events-none select-none transition-transform duration-200 group-hover:scale-[1.015]"
        />
      ) : (
        <div className="sage-glass rounded-3xl px-6 py-4 text-center">
          <span className="text-2xl font-extrabold text-[#698A39]">Shop_worri#clen</span>
        </div>
      )}

      {/* Speech bubble "meow" popping up next to the kitty */}
      <AnimatePresence>
        {showMeow && (
          <motion.div
            key={meowKey}
            initial={{ opacity: 0, scale: 0.6, y: 12, rotate: -6 }}
            animate={{ opacity: 1, scale: [0.6, 1.1, 1], y: 0, rotate: 2 }}
            exit={{ opacity: 0, scale: 0.85, y: -8 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute -top-2 right-1 sm:right-3 z-30"
            aria-live="polite"
          >
            <div className="sage-outer-rim rounded-full p-[3px] shadow-md">
              <div className="bg-white/95 border border-[#DCEBC0] rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-sm">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#5E7E32]">
                  meow
                </span>
                <Heart
                  className="w-3.5 h-3.5 fill-[#F28D9E] text-[#DF697F]"
                  strokeWidth={2.3}
                />
              </div>
            </div>
            {/* Cute speech bubble tail pointing toward the cat */}
            <span
              className="block w-3 h-3 bg-white border-l border-b border-[#C6DA9E] rotate-[-18deg] -mt-1.5 ml-3 rounded-bl-sm"
              aria-hidden="true"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export const CloudBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
    {/* Exact pastel cream-matcha sky gradient */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 38% 22%, #F8FAEC 0%, #F1F6E0 48%, #E7F0CF 100%)',
      }}
    />

    {/* Top sky soft fluffy cloud puffs matching the photo */}
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className="absolute top-0 left-0 w-full h-24 sm:h-32 opacity-70"
    >
      <path
        d="M0 0 L1440 0 L1440 55 C1350 95 1240 85 1160 50 C1060 95 920 90 830 48 C740 88 610 85 520 45 C420 92 260 92 170 48 C95 82 35 72 0 55 Z"
        fill="#E9F2D2"
        fillOpacity="0.65"
      />
    </svg>

    {/* Subtle bokeh circles */}
    <div className="absolute top-6 left-[35%] w-40 h-40 rounded-full bg-white/45 blur-xl" />
    <div className="absolute top-10 left-[55%] w-32 h-32 rounded-full bg-white/40 blur-lg" />
    <div className="absolute top-1/3 left-1/2 w-80 h-80 rounded-full bg-[#E3EEC8]/45 blur-3xl" />

    {/* Exact top-right bow & clover from photo */}
    <img
      src="/assets/top-right-bow.png"
      alt=""
      referrerPolicy="no-referrer"
      className="hidden sm:block absolute top-0 right-0 w-56 md:w-72 lg:w-[26.3vw] max-w-[440px] h-auto object-contain select-none opacity-95"
    />

    {/* Right-edge tiny sparkles matching photo */}
    <div className="hidden lg:flex flex-col gap-32 absolute right-2 top-[43%] text-[#95B664]">
      <SparkleIcon className="w-4 h-4" filled={false} />
      <SparkleIcon className="w-4 h-4" filled={false} />
    </div>

    {/* Exact bottom-left bow, ribbon, clover & clouds pinned behind player on desktop */}
    <img
      src="/assets/bottom-left-decor.png"
      alt=""
      referrerPolicy="no-referrer"
      className="hidden lg:block absolute bottom-0 left-0 w-[25vw] max-w-[418px] h-auto object-contain object-bottom select-none"
    />

    {/* Exact bottom cloud strip & bottom-right bow from photo */}
    <img
      src="/assets/bottom-clouds.png"
      alt=""
      referrerPolicy="no-referrer"
      className="absolute bottom-0 left-0 w-full h-12 sm:h-16 md:h-20 lg:h-[9.5vh] max-h-[95px] object-cover object-bottom select-none"
    />
  </div>
);
