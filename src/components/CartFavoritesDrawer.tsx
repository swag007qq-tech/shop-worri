import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Minus, Plus, ShoppingCart, Star, Trash2, X } from 'lucide-react';
import { CloverIcon, CuteCartIcon } from './DecorativeArt';
import {
  CartEntry,
  isSafeImageUrl,
  normalizeRarities,
  ProductItem,
  RARITY_BADGE_META,
} from '../types/shop';

export type DrawerMode = 'cart' | 'favorites' | null;

interface CartFavoritesDrawerProps {
  mode: DrawerMode;
  onClose: () => void;
  products: ProductItem[];
  favorites: number[];
  cart: CartEntry[];
  onToggleFavorite: (productId: number) => void;
  onAddToCart: (productId: number) => void;
  onUpdateCartQuantity: (productId: number, delta: number) => void;
  onRemoveFromCart: (productId: number) => void;
  onBuy: () => void;
}

export const CartFavoritesDrawer: React.FC<CartFavoritesDrawerProps> = ({
  mode,
  onClose,
  products,
  favorites,
  cart,
  onToggleFavorite,
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveFromCart,
  onBuy,
}) => {
  useEffect(() => {
    if (!mode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, onClose]);

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const cartItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter((item): item is { product: ProductItem; quantity: number } => Boolean(item));

  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const hasAnyUah = cartItems.some((item) => item.product.priceUah !== null);
  const hasAnyStars = cartItems.some((item) => item.product.priceStars !== null);
  const totalUahPrice = cartItems.reduce(
    (sum, item) => sum + (item.product.priceUah ?? 0) * item.quantity,
    0
  );
  const totalStarsPrice = cartItems.reduce(
    (sum, item) => sum + (item.product.priceStars ?? 0) * item.quantity,
    0
  );

  return (
    <AnimatePresence>
      {mode && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={mode === 'cart' ? 'Корзина' : 'Избранное'}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#526D31]/25 backdrop-blur-xs"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-[420px] h-full bg-[#F5F9E8] border-l-2 border-white/90 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-4 sm:px-5 py-4 border-b border-[#D9E8BD] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="sage-glass w-10 h-10 rounded-full inline-flex items-center justify-center text-[#698A39]">
                  {mode === 'cart' ? (
                    <CuteCartIcon className="w-5 h-5" />
                  ) : (
                    <Heart className="w-5 h-5 fill-[#EE7E92] text-[#DC657B]" strokeWidth={2.2} />
                  )}
                </span>
                <h2 className="text-lg font-extrabold text-[#5E7E32]">
                  {mode === 'cart' ? 'корзина' : 'избранное'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="sage-glass sage-glass-hover w-10 h-10 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
              >
                <X className="w-5 h-5" strokeWidth={2.4} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {mode === 'cart' ? (
                cartItems.length === 0 ? (
                  <div className="sage-glass rounded-3xl p-6 text-center space-y-2 mt-6">
                    <ShoppingCart className="w-8 h-8 mx-auto text-[#89AA56]" strokeWidth={2} />
                    <p className="text-base font-extrabold text-[#628235]">корзина пока пуста</p>
                    <p className="text-sm font-semibold text-[#86A35B]">
                      нажмите «в корзину» на любой карточке товара
                    </p>
                  </div>
                ) : (
                  cartItems.map(({ product, quantity }) => {
                    const atLimit = quantity >= product.stock;
                    return (
                      <div
                        key={product.id}
                        className="sage-outer-rim rounded-[22px] p-[3px]"
                      >
                        <div className="sage-glass rounded-[19px] p-3 flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {product.imageUrl && isSafeImageUrl(product.imageUrl) && (
                              <img
                                src={product.imageUrl}
                                alt={product.title}
                                className="w-11 h-11 rounded-xl object-cover border border-white shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1 min-w-0">
                                <p className="text-sm font-extrabold text-[#5D7D32] truncate">
                                  {product.title}
                                </p>
                                {normalizeRarities(product.rarities).length > 0 && (
                                  <div className="flex items-center gap-0.5 shrink-0">
                                    {normalizeRarities(product.rarities).map((code) => (
                                      <img
                                        key={code}
                                        src={RARITY_BADGE_META[code].iconSrc}
                                        alt={RARITY_BADGE_META[code].label}
                                        className="w-4 h-4 object-contain"
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
                                {product.priceUah !== null && (
                                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#6A8B3A] tabular-nums">
                                    <CloverIcon className="w-4 h-4 shrink-0" />
                                    {product.priceUah * quantity} грн
                                  </span>
                                )}
                                {product.priceStars !== null && (
                                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#9A7A2C] tabular-nums">
                                    <Star
                                      className="w-3.5 h-3.5 fill-[#F6D365] text-[#D8A636] shrink-0"
                                      strokeWidth={2.2}
                                    />
                                    {product.priceStars * quantity} зв.
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-bold text-[#85A358] mt-0.5">
                                доступно: {product.stock} шт.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onUpdateCartQuantity(product.id, -1)}
                              aria-label="Уменьшить количество"
                              className="sage-glass sage-glass-hover w-8 h-8 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            </button>

                            <span className="w-6 text-center text-sm font-extrabold text-[#5D7D32] tabular-nums">
                              {quantity}
                            </span>

                            <button
                              type="button"
                              disabled={atLimit}
                              onClick={() => onUpdateCartQuantity(product.id, 1)}
                              aria-label="Увеличить количество"
                              title={atLimit ? `Максимум в наличии: ${product.stock} шт.` : undefined}
                              className={`sage-glass w-8 h-8 rounded-full inline-flex items-center justify-center ${
                                atLimit
                                  ? 'opacity-45 text-[#9AB374] cursor-not-allowed'
                                  : 'sage-glass-hover text-[#648436] cursor-pointer'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                            </button>

                            <button
                              type="button"
                              onClick={() => onRemoveFromCart(product.id)}
                              aria-label="Удалить из корзины"
                              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-[#94AD6D] hover:text-[#CF5C72] hover:bg-white/60 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={2.2} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )
              ) : favoriteProducts.length === 0 ? (
                <div className="sage-glass rounded-3xl p-6 text-center space-y-2 mt-6">
                  <Heart className="w-8 h-8 mx-auto text-[#89AA56]" strokeWidth={2} />
                  <p className="text-base font-extrabold text-[#628235]">в избранном пусто</p>
                  <p className="text-sm font-semibold text-[#86A35B]">
                    нажмите на сердечко на карточке, чтобы сохранить товар
                  </p>
                </div>
              ) : (
                favoriteProducts.map((product) => {
                  const cartItem = cart.find((c) => c.productId === product.id);
                  const currentQty = cartItem ? cartItem.quantity : 0;
                  const canAddMore = product.stock > 0 && currentQty < product.stock;

                  return (
                    <div
                      key={product.id}
                      className="sage-outer-rim rounded-[22px] p-[3px]"
                    >
                      <div className="sage-glass rounded-[19px] p-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {product.imageUrl && isSafeImageUrl(product.imageUrl) && (
                            <img
                              src={product.imageUrl}
                              alt={product.title}
                              className="w-11 h-11 rounded-xl object-cover border border-white shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 min-w-0">
                              <p className="text-sm font-extrabold text-[#5D7D32] truncate">
                                {product.title}
                              </p>
                              {normalizeRarities(product.rarities).length > 0 && (
                                <div className="flex items-center gap-0.5 shrink-0">
                                  {normalizeRarities(product.rarities).map((code) => (
                                    <img
                                      key={code}
                                      src={RARITY_BADGE_META[code].iconSrc}
                                      alt={RARITY_BADGE_META[code].label}
                                      className="w-4 h-4 object-contain"
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
                              {product.priceUah !== null && (
                                <span className="inline-flex items-center gap-1 text-sm font-bold text-[#6A8B3A] tabular-nums">
                                  <CloverIcon className="w-4 h-4 shrink-0" />
                                  {product.priceUah} грн
                                </span>
                              )}
                              {product.priceStars !== null && (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#9A7A2C] tabular-nums">
                                  <Star
                                    className="w-3.5 h-3.5 fill-[#F6D365] text-[#D8A636] shrink-0"
                                    strokeWidth={2.2}
                                  />
                                  {product.priceStars} зв.
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={!canAddMore}
                            onClick={() => onAddToCart(product.id)}
                            className={`min-h-[38px] px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-white text-xs font-extrabold whitespace-nowrap ${
                              canAddMore
                                ? 'sage-pill-active cursor-pointer'
                                : 'bg-[#C4D6A8] cursor-not-allowed'
                            }`}
                          >
                            <CuteCartIcon className="w-3.5 h-3.5" strokeColor="#FFFFFF" />
                            <span>
                              {product.stock <= 0
                                ? 'нет'
                                : currentQty >= product.stock
                                ? 'в корзине'
                                : 'в корзину'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleFavorite(product.id)}
                            aria-label="Убрать из избранного"
                            className="sage-glass sage-glass-hover w-9 h-9 rounded-full inline-flex items-center justify-center text-[#DC657B] cursor-pointer"
                          >
                            <Heart className="w-4 h-4 fill-[#EE7E92]" strokeWidth={2.2} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer summary + Buy button for cart */}
            {mode === 'cart' && (
              <div className="p-4 sm:p-5 border-t border-[#D9E8BD] bg-[#EFF6DD]/90 space-y-3">
                <div className="flex items-center justify-between text-sm font-bold text-[#719242]">
                  <span>всего товаров:</span>
                  <span className="tabular-nums font-extrabold text-[#5D7D32]">
                    {totalItemsCount} шт.
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-base font-extrabold text-[#5D7D32]">
                  <span>на общую сумму:</span>
                  <div className="flex items-center gap-2 flex-wrap justify-end tabular-nums text-base sm:text-lg">
                    {hasAnyUah && (
                      <span className="inline-flex items-center gap-1">
                        <CloverIcon className="w-5 h-5" />
                        {totalUahPrice} грн
                      </span>
                    )}
                    {hasAnyUah && hasAnyStars && (
                      <span className="text-[#B6CE8D]" aria-hidden="true">
                        /
                      </span>
                    )}
                    {hasAnyStars && (
                      <span className="inline-flex items-center gap-1 text-[#9A7A2C]">
                        <Star className="w-4 h-4 fill-[#F6D365] text-[#D8A636]" strokeWidth={2.2} />
                        {totalStarsPrice} зв.
                      </span>
                    )}
                  </div>
                </div>

                <div className="sage-outer-rim rounded-full p-1">
                  <button
                    type="button"
                    disabled={cartItems.length === 0}
                    onClick={onBuy}
                    className={`w-full min-h-[48px] rounded-full inline-flex items-center justify-center gap-2 font-extrabold text-base tracking-wide whitespace-nowrap transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
                      cartItems.length === 0
                        ? 'bg-[#B9CFA0] text-white/75 cursor-not-allowed'
                        : 'sage-pill-active text-white cursor-pointer'
                    }`}
                  >
                    <span>купить</span>
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
