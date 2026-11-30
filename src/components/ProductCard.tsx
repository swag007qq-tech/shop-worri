import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Heart, Star } from 'lucide-react';
import { CloverIcon, CuteCartIcon, SparkleIcon } from './DecorativeArt';
import {
  isSafeImageUrl,
  normalizeRarities,
  ProductItem,
  RARITY_BADGE_META,
} from '../types/shop';

interface ProductCardProps {
  product: ProductItem;
  isFavorite: boolean;
  cartQuantity: number;
  onToggleFavorite: (productId: number) => void;
  onAddToCart: (productId: number) => void;
}

const HEART_BURST_PARTICLES = [
  { id: 1, x: -20, y: -22, rotate: -22, scale: 0.9, type: 'heart' as const },
  { id: 2, x: 22, y: -20, rotate: 24, scale: 0.85, type: 'heart' as const },
  { id: 3, x: -25, y: 8, rotate: -35, scale: 0.75, type: 'sparkle' as const },
  { id: 4, x: 24, y: 12, rotate: 30, scale: 0.8, type: 'sparkle' as const },
  { id: 5, x: 0, y: -28, rotate: 0, scale: 0.95, type: 'heart' as const },
  { id: 6, x: -12, y: 22, rotate: -15, scale: 0.7, type: 'heart' as const },
];

const CLOVER_CART_BURST = [
  { id: 1, x: -42, y: -48, rotate: -55, scale: 1.05, delay: 0, withStem: true, type: 'clover' as const },
  { id: 2, x: -16, y: -62, rotate: -22, scale: 0.9, delay: 0.04, withStem: false, type: 'clover' as const },
  { id: 3, x: 14, y: -64, rotate: 28, scale: 1.1, delay: 0.02, withStem: true, type: 'clover' as const },
  { id: 4, x: 40, y: -44, rotate: 52, scale: 0.95, delay: 0.05, withStem: false, type: 'clover' as const },
  { id: 5, x: -52, y: -16, rotate: -75, scale: 0.82, delay: 0.06, withStem: false, type: 'clover' as const },
  { id: 6, x: 46, y: -12, rotate: 68, scale: 0.85, delay: 0.07, withStem: true, type: 'clover' as const },
  { id: 7, x: -28, y: -36, rotate: -35, scale: 0.85, delay: 0.03, withStem: false, type: 'sparkle' as const },
  { id: 8, x: 28, y: -38, rotate: 40, scale: 0.9, delay: 0.05, withStem: false, type: 'sparkle' as const },
  { id: 9, x: 0, y: -46, rotate: 12, scale: 0.78, delay: 0.08, withStem: false, type: 'clover' as const },
];

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  cartQuantity,
  onToggleFavorite,
  onAddToCart,
}) => {
  const [burstKey, setBurstKey] = useState(0);
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  const [cartBurstKey, setCartBurstKey] = useState(0);
  const [showCartBurst, setShowCartBurst] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!showHeartBurst) return;
    const t = window.setTimeout(() => setShowHeartBurst(false), 680);
    return () => window.clearTimeout(t);
  }, [showHeartBurst, burstKey]);

  useEffect(() => {
    if (!showCartBurst) return;
    const t = window.setTimeout(() => setShowCartBurst(false), 820);
    return () => window.clearTimeout(t);
  }, [showCartBurst, cartBurstKey]);

  useEffect(() => {
    if (!justAdded) return;
    const t = window.setTimeout(() => setJustAdded(false), 950);
    return () => window.clearTimeout(t);
  }, [justAdded, cartQuantity]);

  const handleFavoriteClick = () => {
    const nextIsFav = !isFavorite;
    onToggleFavorite(product.id);
    if (nextIsFav) {
      setBurstKey((prev) => prev + 1);
      setShowHeartBurst(true);
    } else {
      setShowHeartBurst(false);
    }
  };

  const isOutOfStock = product.stock <= 0;
  const isAtStockLimit = cartQuantity >= product.stock;
  const canAddToCart = !isOutOfStock && !isAtStockLimit;
  const rarities = normalizeRarities(product.rarities);

  const handleAddToCartClick = () => {
    if (!canAddToCart) return;
    onAddToCart(product.id);
    setJustAdded(true);
    setCartBurstKey((prev) => prev + 1);
    setShowCartBurst(true);
  };

  return (
    <div className="sage-outer-rim rounded-[28px] p-[3.5px] h-full w-full min-w-0 flex flex-col">
      <article
        aria-label={product.title}
        className="sage-product-card rounded-[24px] p-3 sm:p-3.5 relative flex-1 w-full h-full flex flex-col justify-between min-h-[212px] sm:min-h-[224px]"
      >
        {/* Clipped background decoration layer (wavy cloud + inner sparkle) */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 240 85"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-20 opacity-90"
          >
            <path
              d="M0 48 C48 22 98 22 140 44 C180 62 214 36 240 46 L240 85 L0 85 Z"
              fill="#EAF3D4"
            />
          </svg>
          <SparkleIcon className="absolute right-4 bottom-14 w-3.5 h-3.5 text-white" />
        </div>

        {/* Top row: stock badge on left + Favorite Heart circle on right */}
        <div className="relative z-20 flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-white/80 shadow-xs whitespace-nowrap shrink-0 ${
              isOutOfStock
                ? 'bg-[#FBE2E6] text-[#B94A5E]'
                : 'bg-white/75 text-[#688839]'
            }`}
          >
            {isOutOfStock ? 'нет в наличии' : `${product.stock} шт.`}
          </span>

          <div className="relative">
            <AnimatePresence>
              {showHeartBurst && (
                <div
                  key={burstKey}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
                  aria-hidden="true"
                >
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0.85 }}
                    animate={{ scale: 1.85, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-10 h-10 rounded-full border-2 border-[#F1889B]"
                  />

                  {HEART_BURST_PARTICLES.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                      animate={{
                        x: p.x,
                        y: p.y,
                        scale: [0.2, p.scale * 1.15, p.scale * 0.7],
                        opacity: [0, 1, 0],
                        rotate: p.rotate,
                      }}
                      transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute"
                    >
                      {p.type === 'heart' ? (
                        <Heart className="w-3.5 h-3.5 fill-[#F28D9E] text-[#DC677D]" />
                      ) : (
                        <SparkleIcon className="w-3.5 h-3.5 text-[#F7D774]" />
                      )}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div className="sage-outer-rim rounded-full p-[2.5px]">
              <motion.button
                type="button"
                onClick={handleFavoriteClick}
                aria-pressed={isFavorite}
                aria-label={
                  isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'
                }
                animate={
                  isFavorite
                    ? { scale: [1, 1.24, 0.92, 1.08, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className={`sage-glass sage-glass-hover w-9 h-9 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
                  isFavorite ? 'text-[#DF697F]' : 'text-[#668737]'
                }`}
              >
                <Heart
                  className={`w-[18px] h-[18px] transition-colors duration-200 ${
                    isFavorite ? 'fill-[#F28D9E] text-[#DF697F]' : ''
                  }`}
                  strokeWidth={2.4}
                />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Product photo, rarity badges & title area */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-2 min-h-[84px] sm:min-h-[92px] gap-1.5">
          {product.imageUrl && isSafeImageUrl(product.imageUrl) ? (
            <>
              <div className="relative w-full max-w-[132px] aspect-[1.22/1]">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-white/85 border border-white shadow-xs">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {rarities.length > 0 && (
                  <div
                    className="absolute -bottom-1.5 -right-1.5 bg-white/92 backdrop-blur-xs rounded-full px-1 py-0.5 border border-white shadow-sm flex items-center gap-0.5"
                    aria-label={`Свойства: ${rarities.join(', ')}`}
                  >
                    {rarities.map((code) => (
                      <img
                        key={code}
                        src={RARITY_BADGE_META[code].iconSrc}
                        alt={RARITY_BADGE_META[code].label}
                        title={RARITY_BADGE_META[code].label}
                        className="w-[18px] h-[18px] sm:w-5 sm:h-5 object-contain"
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs sm:text-[13px] font-extrabold text-[#57772C] text-center line-clamp-1 px-1 w-full">
                {product.title}
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1.5 px-1">
              {rarities.length > 0 && (
                <div
                  className="bg-white/85 rounded-full px-1.5 py-0.5 border border-white shadow-xs flex items-center gap-1"
                  aria-label={`Свойства: ${rarities.join(', ')}`}
                >
                  {rarities.map((code) => (
                    <img
                      key={code}
                      src={RARITY_BADGE_META[code].iconSrc}
                      alt={RARITY_BADGE_META[code].label}
                      title={RARITY_BADGE_META[code].label}
                      className="w-5 h-5 object-contain"
                    />
                  ))}
                </div>
              )}
              <p className="text-xs font-bold text-[#7D9D4E]/80 text-center line-clamp-1">
                {product.title}
              </p>
            </div>
          )}
        </div>

        {/* Bottom row: price in available currencies + stock-aware в корзину pill */}
        <div className="relative z-20 flex items-end justify-between gap-2 pt-1.5 min-h-[42px]">
          <div className="flex flex-col leading-tight shrink-0 min-w-0">
            {product.priceUah !== null && (
              <div className="inline-flex items-center gap-1.5">
                <CloverIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                <span className="text-[13px] sm:text-sm font-extrabold text-[#618134] tabular-nums whitespace-nowrap">
                  {product.priceUah} грн
                </span>
              </div>
            )}
            {product.priceStars !== null && (
              <div
                className={`inline-flex items-center gap-1 pl-0.5 ${
                  product.priceUah !== null ? 'mt-0.5' : ''
                }`}
              >
                <Star
                  className="w-3.5 h-3.5 fill-[#F6D365] text-[#D8A636] shrink-0"
                  strokeWidth={2.2}
                />
                <span className="text-[12px] sm:text-[13px] font-extrabold text-[#9A7A2C] tabular-nums whitespace-nowrap">
                  {product.priceStars} зв.
                </span>
              </div>
            )}
          </div>

          <div className="relative shrink-0">
            {/* Clover & sparkle fountain burst on "в корзину" click */}
            <AnimatePresence>
              {showCartBurst && (
                <div
                  key={cartBurstKey}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
                  aria-hidden="true"
                >
                  <motion.span
                    initial={{ scale: 0.75, opacity: 0.85 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-full border-2 border-[#A2C36C]"
                  />

                  {CLOVER_CART_BURST.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: 0, scale: 0.25, opacity: 0, rotate: 0 }}
                      animate={{
                        x: p.x,
                        y: p.y,
                        scale: [0.25, p.scale * 1.15, p.scale * 0.75],
                        opacity: [0, 1, 0.9, 0],
                        rotate: p.rotate,
                      }}
                      transition={{
                        duration: 0.74,
                        delay: p.delay,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute"
                    >
                      {p.type === 'clover' ? (
                        <CloverIcon className="w-5 h-5" withStem={p.withStem} />
                      ) : (
                        <SparkleIcon className="w-3.5 h-3.5 text-[#F6DE7B]" />
                      )}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              disabled={!canAddToCart}
              onClick={handleAddToCartClick}
              whileTap={canAddToCart ? { scale: 0.93 } : undefined}
              animate={justAdded ? { scale: [1, 1.1, 0.96, 1] } : { scale: 1 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              title={
                isOutOfStock
                  ? 'Товар закончился'
                  : isAtStockLimit
                  ? `Максимум в наличии: ${product.stock} шт.`
                  : 'Добавить в корзину'
              }
              className={`min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 rounded-full inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-extrabold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
                canAddToCart
                  ? 'sage-pill-active text-white cursor-pointer'
                  : 'bg-[#C4D6A8] border-[1.5px] border-white/80 text-white/95 cursor-not-allowed'
              }`}
            >
              {isOutOfStock ? (
                <span>закончился</span>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2.8} />
                  <span>добавлено</span>
                </>
              ) : isAtStockLimit ? (
                <>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2.6} />
                  <span>
                    {product.stock === 1 ? 'в корзине' : `макс · ${cartQuantity}`}
                  </span>
                </>
              ) : (
                <>
                  <CuteCartIcon className="w-4 h-4 shrink-0" strokeColor="#FFFFFF" />
                  <span>
                    {cartQuantity > 0 ? `в корзину · ${cartQuantity}` : 'в корзину'}
                  </span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </article>
    </div>
  );
};
