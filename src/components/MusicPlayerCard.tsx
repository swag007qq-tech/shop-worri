import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ListMusic,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CloverIcon, SparkleIcon } from './DecorativeArt';

interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
}

const CALM_PLAYLIST: PlaylistTrack[] = [
  {
    id: 'snowfall',
    title: 'snowfall',
    artist: 'øneheart',
    url: 'https://archive.org/download/oneheart-x-reidenshi-snowfall/%C3%B8neheart%20x%20reidenshi%20-%20snowfall.mp3',
  },
  {
    id: 'coffee',
    title: 'coffee',
    artist: 'beabadoobee',
    url: 'https://archive.org/download/gs_beabadoobee-coffee/1-01%20Coffee.mp3',
  },
  {
    id: 'merry-go-round',
    title: 'merry-go-round of life',
    artist: 'joe hisaishi',
    url: 'https://archive.org/download/joe-hisaishi-howl-s-moving-castle-kissvk.com/Joe%20Hisaishi-Howl-s%20Moving%20Castle-kissvk.com.mp3',
  },
  {
    id: 'glue-song',
    title: 'glue song',
    artist: 'beabadoobee',
    url: 'https://archive.org/download/beabadoobee-glue-song-lyrics/beabadoobee%20-%20Glue%20Song%20%28Lyrics%29.mp3',
  },
  {
    id: 'comptine',
    title: "comptine d'un autre été",
    artist: 'yann tiersen',
    url: 'https://archive.org/download/calm-relaxing-piano-collection/Calm%20Relaxing%20Piano%20-%20Collection%20%282020%29/02%20Yann%20Tiersen%20-%20Comptine%20d%27Un%20Autre%20Ete%20%28L%27Apres-Midi%29%20%28Portrait%20Version%29.mp3',
  },
  {
    id: 'nothing',
    title: 'nothing',
    artist: 'bruno major',
    url: 'https://archive.org/download/bruno-major-nothing-lyric-chord-video-bruno-major/Bruno%20Major%20-%20Nothing%20%28Lyric%20%26%20Chord%20Video%29%20-%20Bruno%20Major.mp3',
  },
  {
    id: 'nuvole-bianche',
    title: 'nuvole bianche',
    artist: 'ludovico einaudi',
    url: 'https://archive.org/download/LudovicoEinaudiNuvoleBiancheHD/Ludovico%20Einaudi%20-%20Nuvole%20Bianche%20%5BHD%5D.mp3',
  },
  {
    id: 'moon-song',
    title: 'moon song',
    artist: 'phoebe bridgers',
    url: 'https://archive.org/download/Punisher-Phoebe-Bridgers/06%20-%20Moon%20Song.mp3',
  },
  {
    id: 'la-vie-en-rose',
    title: 'la vie en rose',
    artist: 'instrumental version',
    url: 'https://archive.org/download/carmen-cavallaro-la-vie-en-rose/Carmen%20Cavallaro%20-%20La%20Vie%20en%20Rose.mp3',
  },
  {
    id: 'we-fell-in-love',
    title: 'we fell in love in october',
    artist: 'girl in red',
    url: 'https://archive.org/download/girl-in-red-we-fell-in-love-in-october_202609/girl%20in%20red%20-%20we%20fell%20in%20love%20in%20october.mp3',
  },
];

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

interface FloatingNote {
  id: number;
  left: string;
  driftX: number[];
  riseY: number;
  rotate: number[];
  delay: number;
  duration: number;
  kind: 'single-note' | 'double-note' | 'sparkle' | 'clover';
}

const FLOATING_NOTES: FloatingNote[] = [
  { id: 1, left: '12%', driftX: [0, -10, 6, -4], riseY: -64, rotate: [-8, 10, -6], delay: 0, duration: 2.6, kind: 'double-note' },
  { id: 2, left: '28%', driftX: [0, 12, -6, 8], riseY: -74, rotate: [6, -12, 8], delay: 0.55, duration: 2.8, kind: 'single-note' },
  { id: 3, left: '50%', driftX: [0, -8, 10, -2], riseY: -68, rotate: [-5, 8, -4], delay: 1.05, duration: 2.5, kind: 'sparkle' },
  { id: 4, left: '72%', driftX: [0, 10, -8, 6], riseY: -72, rotate: [8, -10, 5], delay: 0.3, duration: 2.7, kind: 'double-note' },
  { id: 5, left: '86%', driftX: [0, -12, 4, -8], riseY: -60, rotate: [-10, 12, -6], delay: 1.4, duration: 2.6, kind: 'single-note' },
  { id: 6, left: '40%', driftX: [0, 8, -10, 4], riseY: -58, rotate: [0, 18, -8], delay: 1.8, duration: 2.4, kind: 'clover' },
  { id: 7, left: '62%', driftX: [0, -6, 12, 0], riseY: -70, rotate: [-6, 10, -4], delay: 2.1, duration: 2.75, kind: 'single-note' },
];

const SingleNoteSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3V16.5C11.2 15.9 10.1 15.6 9 15.8C7.1 16.1 5.7 17.6 6 19.3C6.3 21 8.1 22 10 21.7C11.8 21.4 13.5 20 13.5 18.2V7.8L18.5 9.2V5.5L12 3Z"
      fill="currentColor"
    />
  </svg>
);

const DoubleNoteSvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9 18V5L20 3V16"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="6.5" cy="18" r="2.7" fill="currentColor" />
    <circle cx="17.5" cy="16" r="2.7" fill="currentColor" />
  </svg>
);

export const MusicPlayerCard: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const currentTrack = CALM_PLAYLIST[trackIndex];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
  }, []);

  useEffect(() => {
    if (!playlistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPlaylistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playlistOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setCurrentTime(0);
    setDuration(0);
    audio.load();

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [trackIndex]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    }
  };

  const handleSelectTrack = (index: number) => {
    if (index === trackIndex) {
      handleTogglePlay();
      return;
    }
    setIsPlaying(true);
    setTrackIndex(index);
  };

  const handlePrev = () => {
    setTrackIndex((prev) => (prev - 1 + CALM_PLAYLIST.length) % CALM_PLAYLIST.length);
  };

  const handleNext = () => {
    setTrackIndex((prev) => (prev + 1) % CALM_PLAYLIST.length);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    const audio = audioRef.current;
    if (audio && Number.isFinite(nextTime)) {
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full flex flex-col items-center relative">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(true);
          setTrackIndex((prev) => (prev + 1) % CALM_PLAYLIST.length);
        }}
      />

      {/* Floating musical notes rising gracefully out of the player while playing */}
      <AnimatePresence>
        {isPlaying && !prefersReducedMotion && (
          <div
            className="pointer-events-none absolute -top-2 inset-x-0 h-16 z-30 overflow-visible"
            aria-hidden="true"
          >
            {FLOATING_NOTES.map((note) => (
              <motion.div
                key={note.id}
                initial={{ y: 14, x: 0, opacity: 0, scale: 0.45 }}
                animate={{
                  y: [14, note.riseY * 0.55, note.riseY],
                  x: note.driftX,
                  opacity: [0, 0.95, 0.75, 0],
                  scale: [0.45, 1.05, 0.85],
                  rotate: note.rotate,
                }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{
                  duration: note.duration,
                  delay: note.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                style={{ left: note.left }}
                className="absolute top-0 text-[#6F933F] drop-shadow-[0_2px_6px_rgba(255,255,255,0.9)]"
              >
                {note.kind === 'single-note' && <SingleNoteSvg className="w-5 h-5" />}
                {note.kind === 'double-note' && <DoubleNoteSvg className="w-5 h-5" />}
                {note.kind === 'sparkle' && (
                  <SparkleIcon className="w-4 h-4 text-[#F8E78E]" />
                )}
                {note.kind === 'clover' && <CloverIcon className="w-4 h-4" />}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Double-rim player card with luminous backlight when playing */}
      <div className="w-full relative">
        {/* Outer soft ambient backlight halo */}
        <AnimatePresence>
          {isPlaying && (
            <>
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.85, scale: 1 }
                    : {
                        opacity: [0.68, 0.96, 0.68],
                        scale: [0.99, 1.035, 0.99],
                      }
                }
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.35 } }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.35 }
                    : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{
                  background:
                    'radial-gradient(circle at 25% 30%, rgba(190, 231, 118, 0.85) 0%, rgba(250, 240, 165, 0.68) 45%, rgba(164, 212, 92, 0.65) 100%)',
                }}
                className="pointer-events-none -inset-3 absolute rounded-[40px] blur-xl z-0"
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.75 }
                    : { opacity: [0.5, 0.9, 0.5] }
                }
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.3 }
                    : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{
                  boxShadow:
                    '0 0 26px 4px rgba(177, 222, 99, 0.68), 0 0 46px 8px rgba(249, 237, 152, 0.48)',
                }}
                className="pointer-events-none -inset-0.5 absolute rounded-[32px] z-0"
                aria-hidden="true"
              />
            </>
          )}
        </AnimatePresence>

        <div
          className={`sage-outer-rim rounded-[30px] p-1.5 w-full relative z-10 transition-all duration-500 ${
            isPlaying
              ? '!border-[#BCE07A] shadow-[0_0_30px_rgba(166,214,88,0.52),0_12px_28px_-6px_rgba(130,162,82,0.34)]'
              : ''
          }`}
        >
          <div
            className={`sage-glass rounded-[24px] px-4 py-3.5 sm:px-5 sm:py-4 w-full relative overflow-hidden transition-all duration-500 ${
              isPlaying
                ? '!border-white shadow-[0_0_20px_rgba(221,244,166,0.75),inset_0_0_24px_rgba(255,252,222,0.78)]'
                : ''
            }`}
            aria-label="Музыкальный плеер"
          >
            {/* Soft breathing glow & diagonal silk shimmer inside card while playing */}
            <AnimatePresence>
              {isPlaying && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 0.5 }
                        : { opacity: [0.38, 0.72, 0.38] }
                    }
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(255, 250, 206, 0.72) 0%, rgba(214, 240, 156, 0.45) 55%, transparent 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                  />
                  {!prefersReducedMotion && (
                    <motion.div
                      initial={{ x: '-130%', opacity: 0 }}
                      animate={{ x: ['-130%', '150%'], opacity: [0, 0.65, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 3.4,
                        repeat: Infinity,
                        repeatDelay: 1.2,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </AnimatePresence>

          {/* Top row: musical note + clickable track selector + sparkle + glossy clover */}
          <div className="relative z-10 flex items-center justify-between gap-2 mb-2 sm:mb-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <motion.span
                animate={
                  isPlaying && !prefersReducedMotion
                    ? { rotate: [-7, 7, -7], y: [0, -2, 0] }
                    : { rotate: 0, y: 0 }
                }
                transition={
                  isPlaying
                    ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
                className="inline-flex items-center justify-center text-[#698A39]"
              >
                <Music className="w-6 h-6" strokeWidth={2.5} />
              </motion.span>

              <AnimatePresence>
                {isPlaying && !prefersReducedMotion && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0.6 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0, scaleX: 0.6 }}
                    className="flex items-end gap-[2.5px] h-4"
                    aria-hidden="true"
                  >
                    {[0, 1, 2].map((bar) => (
                      <motion.span
                        key={bar}
                        animate={{
                          scaleY: [0.35, 1, 0.45, 0.9, 0.35],
                        }}
                        transition={{
                          duration: 0.9 + bar * 0.18,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: bar * 0.14,
                        }}
                        style={{ transformOrigin: 'bottom' }}
                        className="w-[3px] h-3.5 rounded-full bg-[#7CA049]"
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clickable track button to open playlist */}
            <button
              type="button"
              onClick={() => setPlaylistOpen(true)}
              aria-label="Открыть список песен"
              className="min-w-0 flex-1 text-center px-2 py-1 rounded-xl hover:bg-white/60 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
            >
              <span className="flex items-center justify-center gap-1 text-xs font-extrabold text-[#5E7E33] truncate">
                <span className="truncate">
                  {currentTrack.title} — {currentTrack.artist}
                </span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#7A9C4D] group-hover:translate-y-0.5 transition-transform" />
              </span>
              <span className="block text-[10.5px] font-bold text-[#7F9E52] tabular-nums">
                {trackIndex + 1}/{CALM_PLAYLIST.length} · {formatTime(currentTime)} /{' '}
                {duration > 0 ? formatTime(duration) : '--:--'}
              </span>
            </button>

            <div className="flex items-center gap-1.5 relative shrink-0">
              <SparkleIcon className="w-4 h-4 text-[#ECE4AA]" />
              <motion.div
                animate={
                  isPlaying && !prefersReducedMotion
                    ? { rotate: [0, 8, -8, 0] }
                    : { rotate: 0 }
                }
                transition={
                  isPlaying
                    ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
              >
                <CloverIcon className="w-7 h-7" withStem />
              </motion.div>
              <SparkleIcon className="w-2.5 h-2.5 text-[#D8E7B4] absolute -bottom-3 right-0" />
            </div>
          </div>

          {/* Center transport controls */}
          <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-5 mb-3 sm:mb-3.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Предыдущий трек"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#6B8C3B] hover:bg-white/60 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82A854]"
            >
              <SkipBack className="w-5 h-5 fill-[#6B8C3B]" strokeWidth={2.2} />
            </button>

            <div className="relative flex items-center justify-center">
              <AnimatePresence>
                {isPlaying && !prefersReducedMotion && (
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0.6 }}
                    animate={{ scale: [0.95, 1.38], opacity: [0.55, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
                    className="pointer-events-none absolute w-16 h-16 rounded-full border-2 border-[#A6C86E]"
                    aria-hidden="true"
                  />
                )}
              </AnimatePresence>

              <div className="sage-outer-rim rounded-full p-1 relative z-10">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                  className="sage-pill-active w-14 h-14 sm:w-[58px] sm:h-[58px] rounded-full flex items-center justify-center text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82A854]"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-white" strokeWidth={2.4} />
                  ) : (
                    <Play className="w-6 h-6 fill-white translate-x-0.5" strokeWidth={2.4} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Следующий трек"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#6B8C3B] hover:bg-white/60 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82A854]"
            >
              <SkipForward className="w-5 h-5 fill-[#6B8C3B]" strokeWidth={2.2} />
            </button>
          </div>

          {/* Interactive progress track + playlist button + volume toggle */}
          <div className="relative z-10 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPlaylistOpen(true)}
              aria-label="Список песен"
              title="Список песен"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B8C3B] hover:bg-white/60 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82A854]"
            >
              <ListMusic className="w-[18px] h-[18px]" strokeWidth={2.3} />
            </button>

            <div className="relative flex-1 h-5 flex items-center">
              <div className="w-full h-2.5 rounded-full bg-[#D9E8BC] shadow-inner overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-[#B3CD82] to-[#98B764] transition-shadow duration-500 ${
                    isPlaying ? 'shadow-[0_0_10px_rgba(168,214,88,0.85)]' : ''
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span
                className={`pointer-events-none absolute w-4 h-4 rounded-full bg-white border-2 border-[#C2DA94] -translate-x-1/2 transition-shadow duration-500 ${
                  isPlaying
                    ? 'shadow-[0_0_10px_rgba(182,226,102,0.9)]'
                    : 'shadow-sm'
                }`}
                style={{ left: `${progressPercent}%` }}
                aria-hidden="true"
              />
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Перемотка трека"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B8C3B] hover:bg-white/50 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#82A854]"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" strokeWidth={2.2} />
              ) : (
                <Volume2 className="w-5 h-5 fill-[#6B8C3B]/85" strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* Playlist selector modal */}
      <AnimatePresence>
        {playlistOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center px-3.5 py-6"
            role="dialog"
            aria-modal="true"
            aria-label="Список песен"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setPlaylistOpen(false)}
              className="fixed inset-0 bg-[#526D31]/25 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[440px] max-h-[82dvh] flex flex-col"
            >
              <div className="sage-outer-rim rounded-[30px] p-1.5 flex flex-col max-h-[82dvh]">
                <div className="bg-[#F6FAEB] rounded-[25px] border border-white/95 shadow-xl flex flex-col max-h-[80dvh] overflow-hidden">
                  {/* Modal header */}
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#DCEBC0] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="sage-glass w-9 h-9 rounded-full inline-flex items-center justify-center text-[#698A39] shrink-0">
                        <ListMusic className="w-4 h-4" strokeWidth={2.4} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-extrabold text-[#5D7D32] truncate">
                          плейлист
                        </h2>
                        <p className="text-xs font-bold text-[#7F9E52]">
                          {CALM_PLAYLIST.length} спокойных композиций
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPlaylistOpen(false)}
                      aria-label="Закрыть список песен"
                      className="sage-glass sage-glass-hover w-9 h-9 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" strokeWidth={2.5} />
                    </button>
                  </div>

                  {/* Song list */}
                  <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
                    {CALM_PLAYLIST.map((track, idx) => {
                      const isCurrent = idx === trackIndex;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => handleSelectTrack(idx)}
                          className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-[18px] flex items-center justify-between gap-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
                            isCurrent
                              ? 'sage-pill-active text-white'
                              : 'sage-glass sage-glass-hover text-[#5D7D32]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                                isCurrent
                                  ? 'bg-white/25 text-white'
                                  : 'bg-[#E5F1CE] text-[#698A39]'
                              }`}
                            >
                              {isCurrent && isPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-current" />
                              ) : isCurrent ? (
                                <Play className="w-3.5 h-3.5 fill-current translate-x-[1px]" />
                              ) : (
                                idx + 1
                              )}
                            </span>

                            <div className="min-w-0">
                              <p className="text-sm font-extrabold truncate">
                                {track.title}
                              </p>
                              <p
                                className={`text-xs font-bold truncate ${
                                  isCurrent ? 'text-white/85' : 'text-[#7F9E52]'
                                }`}
                              >
                                {track.artist}
                              </p>
                            </div>
                          </div>

                          <CloverIcon className="w-5 h-5 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
