import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { SparkleIcon } from './DecorativeArt';

interface MoneyStarsCelebrationProps {
  open: boolean;
  telegramUrl: string;
  onClose: () => void;
}

type ParticleKind = 'star' | 'coin' | 'bill' | 'sparkle';

interface RainParticle {
  id: number;
  leftPercent: number;
  startY: string;
  endY: string;
  driftX: number;
  rotateStart: number;
  rotateEnd: number;
  scale: number;
  delay: number;
  duration: number;
  kind: ParticleKind;
}

const RAIN_PARTICLES: RainParticle[] = [
  { id: 1, leftPercent: 6, startY: '-12vh', endY: '108vh', driftX: 28, rotateStart: -20, rotateEnd: 160, scale: 1.05, delay: 0.0, duration: 2.85, kind: 'bill' },
  { id: 2, leftPercent: 14, startY: '-16vh', endY: '108vh', driftX: -22, rotateStart: 10, rotateEnd: 220, scale: 1.0, delay: 0.15, duration: 2.75, kind: 'star' },
  { id: 3, leftPercent: 22, startY: '-10vh', endY: '108vh', driftX: 18, rotateStart: 0, rotateEnd: 290, scale: 0.95, delay: 0.08, duration: 2.8, kind: 'coin' },
  { id: 4, leftPercent: 30, startY: '-14vh', endY: '108vh', driftX: -26, rotateStart: -15, rotateEnd: 180, scale: 1.1, delay: 0.25, duration: 2.9, kind: 'bill' },
  { id: 5, leftPercent: 38, startY: '-12vh', endY: '108vh', driftX: 22, rotateStart: 25, rotateEnd: 260, scale: 1.0, delay: 0.05, duration: 2.7, kind: 'star' },
  { id: 6, leftPercent: 46, startY: '-15vh', endY: '108vh', driftX: -16, rotateStart: 0, rotateEnd: 320, scale: 1.08, delay: 0.2, duration: 2.85, kind: 'coin' },
  { id: 7, leftPercent: 54, startY: '-10vh', endY: '108vh', driftX: 24, rotateStart: -30, rotateEnd: 195, scale: 1.05, delay: 0.12, duration: 2.8, kind: 'bill' },
  { id: 8, leftPercent: 62, startY: '-16vh', endY: '108vh', driftX: -20, rotateStart: 15, rotateEnd: 240, scale: 1.0, delay: 0.3, duration: 2.75, kind: 'star' },
  { id: 9, leftPercent: 70, startY: '-12vh', endY: '108vh', driftX: 18, rotateStart: 0, rotateEnd: 280, scale: 0.95, delay: 0.06, duration: 2.85, kind: 'coin' },
  { id: 10, leftPercent: 78, startY: '-14vh', endY: '108vh', driftX: -24, rotateStart: -18, rotateEnd: 185, scale: 1.1, delay: 0.18, duration: 2.9, kind: 'bill' },
  { id: 11, leftPercent: 86, startY: '-10vh', endY: '108vh', driftX: 16, rotateStart: 20, rotateEnd: 250, scale: 1.0, delay: 0.1, duration: 2.75, kind: 'star' },
  { id: 12, leftPercent: 93, startY: '-15vh', endY: '108vh', driftX: -18, rotateStart: 0, rotateEnd: 300, scale: 0.9, delay: 0.35, duration: 2.7, kind: 'coin' },
  { id: 13, leftPercent: 10, startY: '-18vh', endY: '108vh', driftX: 28, rotateStart: 0, rotateEnd: 150, scale: 0.85, delay: 0.45, duration: 2.55, kind: 'sparkle' },
  { id: 14, leftPercent: 26, startY: '-18vh', endY: '108vh', driftX: -22, rotateStart: 15, rotateEnd: 230, scale: 1.0, delay: 0.55, duration: 2.5, kind: 'coin' },
  { id: 15, leftPercent: 42, startY: '-20vh', endY: '108vh', driftX: 20, rotateStart: -25, rotateEnd: 165, scale: 1.05, delay: 0.42, duration: 2.6, kind: 'bill' },
  { id: 16, leftPercent: 58, startY: '-18vh', endY: '108vh', driftX: -20, rotateStart: 30, rotateEnd: 255, scale: 0.95, delay: 0.5, duration: 2.55, kind: 'star' },
  { id: 17, leftPercent: 74, startY: '-20vh', endY: '108vh', driftX: 24, rotateStart: 0, rotateEnd: 210, scale: 0.9, delay: 0.62, duration: 2.45, kind: 'sparkle' },
  { id: 18, leftPercent: 82, startY: '-18vh', endY: '108vh', driftX: -18, rotateStart: -15, rotateEnd: 280, scale: 1.0, delay: 0.38, duration: 2.65, kind: 'coin' },
  { id: 19, leftPercent: 18, startY: '-22vh', endY: '108vh', driftX: 16, rotateStart: 12, rotateEnd: 215, scale: 0.92, delay: 0.72, duration: 2.35, kind: 'star' },
  { id: 20, leftPercent: 50, startY: '-22vh', endY: '108vh', driftX: -20, rotateStart: -20, rotateEnd: 185, scale: 1.02, delay: 0.68, duration: 2.4, kind: 'bill' },
  { id: 21, leftPercent: 66, startY: '-22vh', endY: '108vh', driftX: 22, rotateStart: 0, rotateEnd: 305, scale: 0.96, delay: 0.76, duration: 2.3, kind: 'coin' },
  { id: 22, leftPercent: 34, startY: '-22vh', endY: '108vh', driftX: -16, rotateStart: 0, rotateEnd: 170, scale: 0.88, delay: 0.82, duration: 2.25, kind: 'sparkle' },
];

const StarGraphic: React.FC = () => (
  <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm" aria-hidden="true">
    <path
      d="M18 3L22.3 12.2L32.4 13.5L25 20.5L26.9 30.6L18 25.6L9.1 30.6L11 20.5L3.6 13.5L13.7 12.2L18 3Z"
      fill="#FBE278"
      stroke="#DFAD38"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="15" cy="14" r="2" fill="#FFFBE0" />
  </svg>
);

const CoinGraphic: React.FC = () => (
  <svg viewBox="0 0 36 36" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm" aria-hidden="true">
    <circle cx="18" cy="18" r="14" fill="#FCE584" stroke="#D9A834" strokeWidth="2.2" />
    <circle cx="18" cy="18" r="10.2" fill="#F6D159" stroke="#E4B53E" strokeWidth="1.2" />
    <text
      x="18"
      y="22.5"
      textAnchor="middle"
      fontSize="13"
      fontWeight="900"
      fill="#A77A14"
      fontFamily="'Nunito', sans-serif"
    >
      ₴
    </text>
  </svg>
);

const BillGraphic: React.FC = () => (
  <svg viewBox="0 0 48 30" className="w-11 h-7 sm:w-12 sm:h-8 drop-shadow-sm" aria-hidden="true">
    <rect
      x="2"
      y="2"
      width="44"
      height="26"
      rx="6"
      fill="#BFE08C"
      stroke="#759B42"
      strokeWidth="2.2"
    />
    <rect
      x="6"
      y="6"
      width="36"
      height="18"
      rx="3.5"
      fill="#E9F5D0"
      stroke="#96BA62"
      strokeWidth="1.2"
    />
    <circle cx="24" cy="15" r="5.5" fill="#A6CB71" stroke="#759B42" strokeWidth="1.4" />
    <text
      x="24"
      y="18.2"
      textAnchor="middle"
      fontSize="9"
      fontWeight="900"
      fill="#FFFFFF"
      fontFamily="'Nunito', sans-serif"
    >
      $
    </text>
  </svg>
);

export const MoneyStarsCelebration: React.FC<MoneyStarsCelebrationProps> = ({
  open,
  telegramUrl,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;

    // Slowly rain stars & money for 3 seconds, then automatically redirect to Telegram chat @vuksuaaa with prefilled text
    const redirectTimer = window.setTimeout(() => {
      const link = document.createElement('a');
      link.href = telegramUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onClose();
    }, 3000);

    return () => window.clearTimeout(redirectTimer);
  }, [open, telegramUrl, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="money-stars-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden px-4 bg-[#4F6B2D]/35 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Оформляем покупку"
        >
          {/* Slowly falling stars & money rain */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
            {RAIN_PARTICLES.map((p) => (
              <motion.div
                key={p.id}
                initial={{
                  y: p.startY,
                  x: 0,
                  rotate: p.rotateStart,
                  scale: p.scale,
                  opacity: 0,
                }}
                animate={{
                  y: p.endY,
                  x: p.driftX,
                  rotate: p.rotateEnd,
                  opacity: [0, 1, 1, 0.85],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'linear',
                }}
                style={{ left: `${p.leftPercent}%` }}
                className="absolute top-0"
              >
                {p.kind === 'star' && <StarGraphic />}
                {p.kind === 'coin' && <CoinGraphic />}
                {p.kind === 'bill' && <BillGraphic />}
                {p.kind === 'sparkle' && (
                  <SparkleIcon className="w-6 h-6 text-[#FFF4AE]" />
                )}
              </motion.div>
            ))}
          </div>

          {/* Clean loading card: "оформляем покупку.." */}
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[330px]"
          >
            <div className="sage-outer-rim rounded-[32px] p-1.5">
              <div className="sage-glass rounded-[27px] px-6 py-7 text-center flex flex-col items-center gap-4">
                <div className="sage-outer-rim rounded-full p-1">
                  <div className="sage-pill-active w-14 h-14 rounded-full inline-flex items-center justify-center text-white">
                    <Loader2 className="w-7 h-7 animate-spin" strokeWidth={2.5} />
                  </div>
                </div>

                <h3 className="text-xl font-extrabold text-[#5B7B30] tracking-tight">
                  оформляем покупку..
                </h3>

                {/* Smooth 3-second loading progress bar */}
                <div className="w-full h-2.5 rounded-full bg-[#DCEBC1] overflow-hidden shadow-inner">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 2.95, ease: 'easeInOut' }}
                    style={{ transformOrigin: 'left' }}
                    className="w-full h-full rounded-full bg-gradient-to-r from-[#B3CD82] to-[#8EAE5D]"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
