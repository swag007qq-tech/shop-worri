import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, KeyRound, Loader2, Sparkles, X } from 'lucide-react';
import { CloverIcon, CuteCrownIcon, SparkleIcon } from './DecorativeArt';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string) => void;
}

type LoginStage = 'checking' | 'form' | 'loading';

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  onClose,
  onAuthenticated,
}) => {
  const [stage, setStage] = useState<LoginStage>('checking');
  const [isConfigured, setIsConfigured] = useState<boolean>(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!open) return;

    setPassword('');
    setError('');
    setShowPassword(false);
    setSubmitting(false);
    setStage('checking');

    let cancelled = false;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (cancelled) return;
        setIsConfigured(Boolean(data.configured));
        setStage('form');
      })
      .catch(() => {
        if (cancelled) return;
        setIsConfigured(true);
        setStage('form');
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || stage === 'loading') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, stage, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = password.trim();
    if (!trimmed) {
      setError('введите пароль');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const endpoint = isConfigured ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: isConfigured ? password : trimmed }),
      });
      const data = (await res.json()) as { token?: string; error?: string };

      if (!res.ok || !data.token) {
        setError(data.error ? data.error.toLowerCase() : 'неверный пароль');
        setShakeKey((k) => k + 1);
        setSubmitting(false);
        return;
      }

      const token = data.token;
      setSubmitting(false);
      setStage('loading');

      window.setTimeout(() => {
        onAuthenticated(token);
      }, 1550);
    } catch {
      setError('ошибка соединения с сервером');
      setShakeKey((k) => k + 1);
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center px-3.5 py-6"
          role="dialog"
          aria-modal="true"
          aria-label="Вход администратора"
        >
          {/* Soft pastel backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={stage !== 'loading' ? onClose : undefined}
            className="fixed inset-0 bg-[#4E6B2D]/35 backdrop-blur-xs"
          />

          {/* Modal container with ambient pastel glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[430px]"
          >
            {/* Soft outer luminous glow behind modal */}
            <div
              aria-hidden="true"
              className="pointer-events-none -inset-3 absolute rounded-[42px] blur-xl opacity-75"
              style={{
                background:
                  'radial-gradient(circle at 30% 20%, rgba(210, 238, 152, 0.78) 0%, rgba(255, 248, 198, 0.65) 50%, rgba(169, 214, 102, 0.55) 100%)',
              }}
            />

            <div className="sage-outer-rim rounded-[34px] p-1.5 relative">
              <div className="bg-[#F6FAEB] rounded-[29px] border border-white/95 shadow-2xl p-5 sm:p-7 relative overflow-hidden">
                {/* Decorative corner clovers & sparkles */}
                <SparkleIcon className="w-5 h-5 text-[#ECE4AA] absolute top-5 left-5 pointer-events-none" />
                <SparkleIcon className="w-4 h-4 text-[#C6DF97] absolute bottom-5 right-6 pointer-events-none" />

                {stage !== 'loading' && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрыть окно входа"
                    className="sage-glass sage-glass-hover w-9 h-9 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer absolute top-4 right-4 z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
                  >
                    <X className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                )}

                <AnimatePresence mode="wait">
                  {stage === 'loading' ? (
                    <motion.div
                      key="loading-stage"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="py-6 flex flex-col items-center text-center gap-4"
                    >
                      <div className="relative">
                        <motion.div
                          animate={{ scale: [1, 1.28, 1], opacity: [0.45, 0.85, 0.45] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute -inset-3 rounded-full bg-[#D9F0A6]/70 blur-md"
                          aria-hidden="true"
                        />
                        <div className="sage-outer-rim rounded-full p-1 relative">
                          <motion.div
                            animate={{ rotate: [0, -6, 6, 0], y: [0, -3, 0] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                            className="sage-pill-active w-16 h-16 rounded-full inline-flex items-center justify-center"
                          >
                            <CuteCrownIcon className="w-9 h-9" />
                          </motion.div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-xl font-extrabold text-[#59792E]">
                          добро пожаловать!
                        </h3>
                        <p className="text-sm font-bold text-[#7F9E52] inline-flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#A4C768]" />
                          <span>открываем панель администратора..</span>
                        </p>
                      </div>

                      <div className="w-full h-2.5 rounded-full bg-[#DCEBC1] overflow-hidden shadow-inner mt-1">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 1.45, ease: 'easeInOut' }}
                          style={{ transformOrigin: 'left' }}
                          className="w-full h-full rounded-full bg-gradient-to-r from-[#B3CD82] to-[#8EAE5D]"
                        />
                      </div>
                    </motion.div>
                  ) : stage === 'checking' ? (
                    <motion.div
                      key="checking-stage"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-10 flex flex-col items-center gap-3 text-[#6E8F3E]"
                    >
                      <Loader2 className="w-7 h-7 animate-spin" />
                      <p className="text-sm font-bold">проверяем доступ..</p>
                    </motion.div>
                  ) : (
                    <motion.form
                      key={`form-stage-${shakeKey}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={
                        error
                          ? { opacity: 1, y: 0, x: [0, -8, 8, -6, 6, 0] }
                          : { opacity: 1, y: 0 }
                      }
                      transition={{ duration: 0.35 }}
                      onSubmit={handleSubmit}
                      className="flex flex-col items-center text-center"
                    >
                      {/* Crown crest */}
                      <div className="sage-outer-rim rounded-full p-1 mb-3">
                        <div className="sage-glass w-14 h-14 rounded-full inline-flex items-center justify-center">
                          <CuteCrownIcon className="w-8 h-8" />
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1.5 mb-1">
                        <CloverIcon className="w-4 h-4" />
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#5A7A2F]">
                          {isConfigured ? 'вход администратора' : 'первый вход в панель'}
                        </h2>
                        <CloverIcon className="w-4 h-4" />
                      </div>

                      <p className="text-xs sm:text-sm font-bold text-[#7D9D4E] mb-5 max-w-[320px]">
                        {isConfigured
                          ? 'введите пароль, чтобы управлять товарами и смотреть статистику корзин'
                          : 'задайте пароль администратора для этого магазина (сохранится на сервере)'}
                      </p>

                      {/* Password input pill */}
                      <div className="w-full mb-3">
                        <div className="sage-outer-rim rounded-full p-[3px]">
                          <div className="sage-glass min-h-[48px] rounded-full px-4 flex items-center gap-2.5">
                            <KeyRound
                              className="w-4 h-4 text-[#739443] shrink-0"
                              strokeWidth={2.3}
                            />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError('');
                              }}
                              placeholder="введите пароль.."
                              aria-label="Пароль администратора"
                              autoFocus
                              autoComplete="current-password"
                              className="w-full min-w-0 bg-transparent text-sm sm:text-base font-extrabold text-[#58782D] placeholder:text-[#9DB67A] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#759645] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Error message */}
                      <AnimatePresence>
                        {error && (
                          <motion.p
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-xs sm:text-sm font-extrabold text-[#D05A6E] mb-3"
                          >
                            {error}
                          </motion.p>
                        )}
                      </AnimatePresence>

                      {/* Submit button */}
                      <div className="sage-outer-rim rounded-full p-1 w-full mt-1">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="sage-pill-active w-full min-h-[48px] rounded-full inline-flex items-center justify-center gap-2 text-white font-extrabold text-base cursor-pointer disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
                        >
                          {submitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <span>{isConfigured ? 'войти' : 'сохранить и войти'}</span>
                              <SparkleIcon className="w-4 h-4 text-[#FAF0B8]" />
                            </>
                          )}
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
