import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star, X } from 'lucide-react';
import { CloverIcon, SparkleIcon } from './DecorativeArt';

export type PaymentCurrency = 'uah' | 'stars' | 'mixed';

interface PaymentMethodModalProps {
  open: boolean;
  canPayUah: boolean;
  canPayStars: boolean;
  totalUah: number;
  totalStars: number;
  totalItemsCount: number;
  onSelectMethod: (method: PaymentCurrency) => void;
  onClose: () => void;
}

export const PaymentMethodModal: React.FC<PaymentMethodModalProps> = ({
  open,
  canPayUah,
  canPayStars,
  totalUah,
  totalStars,
  totalItemsCount,
  onSelectMethod,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const bothAvailable = canPayUah && canPayStars;
  const onlyUah = canPayUah && !canPayStars;
  const onlyStars = !canPayUah && canPayStars;
  const isMixed = !canPayUah && !canPayStars;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[55] flex items-center justify-center px-3.5 py-6"
          role="dialog"
          aria-modal="true"
          aria-label="Выбор способа оплаты"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#4F6B2D]/35 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[420px]"
          >
            <div className="sage-outer-rim rounded-[32px] p-1.5">
              <div className="bg-[#F6FAEB] rounded-[27px] border border-white/95 shadow-2xl p-5 sm:p-6 relative overflow-hidden">
                <SparkleIcon className="w-4 h-4 text-[#ECE4AA] absolute top-4 left-4 pointer-events-none" />

                {/* Header */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <CloverIcon className="w-6 h-6 shrink-0" withStem />
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#5B7B30] truncate">
                      оплата заказа
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрыть"
                    className="sage-glass sage-glass-hover w-9 h-9 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
                  >
                    <X className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>

                {/* Repeated full amount summary */}
                <div className="sage-glass rounded-[22px] p-4 mb-5 space-y-2">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#789848]">
                    <span>товаров в заказе:</span>
                    <span className="font-extrabold text-[#5D7D32] tabular-nums">
                      {totalItemsCount} шт.
                    </span>
                  </div>

                  <div className="pt-1 border-t border-[#DCEAC2] flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-[#5D7D32]">
                      полная сумма:
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      {(canPayUah || (isMixed && totalUah > 0)) && (
                        <span className="inline-flex items-center gap-1 text-base font-extrabold text-[#5E7E33]">
                          <CloverIcon className="w-4 h-4 shrink-0" />
                          {totalUah} грн
                        </span>
                      )}
                      {bothAvailable || (isMixed && totalUah > 0 && totalStars > 0) ? (
                        <span className="text-[#B6CE8D] font-bold" aria-hidden="true">
                          {isMixed ? '+' : '/'}
                        </span>
                      ) : null}
                      {(canPayStars || (isMixed && totalStars > 0)) && (
                        <span className="inline-flex items-center gap-1 text-base font-extrabold text-[#9A7A2C]">
                          <Star
                            className="w-4 h-4 fill-[#F6D365] text-[#D8A636] shrink-0"
                            strokeWidth={2.2}
                          />
                          {totalStars} зв.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Question / currency availability */}
                <p className="text-center text-base sm:text-[17px] font-extrabold text-[#5B7B30] mb-4">
                  {bothAvailable
                    ? 'как вам будет удобнее оплатить?'
                    : onlyUah
                    ? 'выбранные товары продаются в гривнах'
                    : onlyStars
                    ? 'выбранные товары продаются в звёздах'
                    : 'оформить заказ по выбранным товарам'}
                </p>

                {/* Currency choice buttons */}
                {bothAvailable ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sage-outer-rim rounded-[24px] p-1">
                      <button
                        type="button"
                        onClick={() => onSelectMethod('uah')}
                        className="sage-pill-active w-full min-h-[76px] px-4 py-3 rounded-[20px] flex flex-col items-center justify-center gap-1 text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold">
                          <CloverIcon className="w-4 h-4 shrink-0" />
                          <span>в гривнах</span>
                        </span>
                        <span className="text-xs font-extrabold text-white/90 tabular-nums">
                          {totalUah} грн
                        </span>
                      </button>
                    </div>

                    <div className="sage-outer-rim rounded-[24px] p-1">
                      <button
                        type="button"
                        onClick={() => onSelectMethod('stars')}
                        className="w-full min-h-[76px] px-4 py-3 rounded-[20px] flex flex-col items-center justify-center gap-1 text-[#7B5B13] bg-gradient-to-b from-[#FFF3BA] via-[#FCE489] to-[#F3CF63] border-[1.5px] border-white/90 shadow-[0_6px_16px_-4px_rgba(216,166,54,0.38),inset_0_3px_7px_rgba(255,255,255,0.75)] hover:brightness-[1.03] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8A636]"
                      >
                        <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold">
                          <Star
                            className="w-4 h-4 fill-[#FFFBEB] text-[#B88318] shrink-0"
                            strokeWidth={2.2}
                          />
                          <span>в звёздах</span>
                        </span>
                        <span className="text-xs font-extrabold text-[#8A6617] tabular-nums">
                          {totalStars} ⭐
                        </span>
                      </button>
                    </div>
                  </div>
                ) : onlyUah ? (
                  <div className="sage-outer-rim rounded-[24px] p-1">
                    <button
                      type="button"
                      onClick={() => onSelectMethod('uah')}
                      className="sage-pill-active w-full min-h-[60px] px-4 py-3 rounded-[20px] flex items-center justify-center gap-2 text-white font-extrabold text-base cursor-pointer"
                    >
                      <CloverIcon className="w-4 h-4 shrink-0" />
                      <span>оплатить · {totalUah} грн</span>
                    </button>
                  </div>
                ) : onlyStars ? (
                  <div className="sage-outer-rim rounded-[24px] p-1">
                    <button
                      type="button"
                      onClick={() => onSelectMethod('stars')}
                      className="w-full min-h-[60px] px-4 py-3 rounded-[20px] flex items-center justify-center gap-2 text-[#7B5B13] bg-gradient-to-b from-[#FFF3BA] via-[#FCE489] to-[#F3CF63] border-[1.5px] border-white/90 shadow-[0_6px_16px_-4px_rgba(216,166,54,0.38),inset_0_3px_7px_rgba(255,255,255,0.75)] font-extrabold text-base cursor-pointer"
                    >
                      <Star
                        className="w-4 h-4 fill-[#FFFBEB] text-[#B88318] shrink-0"
                        strokeWidth={2.2}
                      />
                      <span>оплатить · {totalStars} звёзд</span>
                    </button>
                  </div>
                ) : (
                  <div className="sage-outer-rim rounded-[24px] p-1">
                    <button
                      type="button"
                      onClick={() => onSelectMethod('mixed')}
                      className="sage-pill-active w-full min-h-[60px] px-4 py-3 rounded-[20px] flex items-center justify-center gap-2 text-white font-extrabold text-base cursor-pointer"
                    >
                      <span>оформить заказ</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
