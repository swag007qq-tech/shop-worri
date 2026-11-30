import React from 'react';
import { motion } from 'motion/react';
import { Heart, Home, Search, X } from 'lucide-react';
import { CuteCartIcon, CuteCrownIcon, SparkleIcon } from './DecorativeArt';

export type ActiveTab = 'catalog' | 'reviews';

interface TopNavAndSearchProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  favoritesCount: number;
  cartCount: number;
  onOpenFavorites: () => void;
  onOpenCart: () => void;
  isAdminLoggedIn: boolean;
  onOpenAdmin: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const TopNavAndSearch: React.FC<TopNavAndSearchProps> = ({
  activeTab,
  onTabChange,
  favoritesCount,
  cartCount,
  onOpenFavorites,
  onOpenCart,
  isAdminLoggedIn,
  onOpenAdmin,
  searchQuery,
  onSearchChange,
}) => {

  const isCatalog = activeTab === 'catalog';
  const isReviews = activeTab === 'reviews';

  return (
    <div className="w-full flex flex-col gap-3 sm:gap-3.5">
      {/* Top Navigation Row */}
      <nav
        aria-label="Основная навигация"
        className="w-full flex flex-wrap items-center gap-2 sm:gap-2.5 lg:gap-3"
      >
        {/* Tab 1: каталог */}
        <div className="sage-outer-rim rounded-full p-1 sm:p-[5px] flex-1 min-[420px]:flex-initial">
          <button
            type="button"
            onClick={() => onTabChange('catalog')}
            aria-current={isCatalog ? 'page' : undefined}
            className={`w-full min-h-[46px] sm:min-h-[54px] px-4 sm:px-6 rounded-full inline-flex items-center justify-center gap-2 font-extrabold text-sm sm:text-[17px] tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
              isCatalog
                ? 'sage-pill-active text-white'
                : 'sage-glass sage-glass-hover text-[#628235]'
            }`}
          >
            {isCatalog ? (
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0 fill-white"
                aria-hidden="true"
              >
                <path d="M12 3.2L3 10.6V20a1.5 1.5 0 001.5 1.5h15A1.5 1.5 0 0021 20v-9.4L12 3.2zm1.8 14.3h-3.6v-4.2a1.8 1.8 0 013.6 0v4.2z" />
              </svg>
            ) : (
              <Home className="w-5 h-5 shrink-0 text-[#6B8C3B]" strokeWidth={2.3} />
            )}
            <span>каталог</span>
            <SparkleIcon
              className={`w-3.5 h-3.5 shrink-0 ${
                isCatalog ? 'text-[#FAF0B8]' : 'text-[#EADCA0]'
              }`}
            />
          </button>
        </div>

        {/* Tab 2: отзывы */}
        <div className="sage-outer-rim rounded-full p-1 sm:p-[5px] flex-1 min-[420px]:flex-initial">
          <button
            type="button"
            onClick={() => onTabChange('reviews')}
            aria-current={isReviews ? 'page' : undefined}
            className={`w-full min-h-[46px] sm:min-h-[54px] px-4 sm:px-6 rounded-full inline-flex items-center justify-center gap-2 font-extrabold text-sm sm:text-[17px] tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
              isReviews
                ? 'sage-pill-active text-white'
                : 'sage-glass sage-glass-hover text-[#628235]'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0 ${
                isReviews ? 'fill-white' : 'fill-[#7C9D4A]'
              }`}
              aria-hidden="true"
            >
              <path d="M12 3C6.48 3 2 6.8 2 11.5c0 2.38 1.15 4.53 3 6.07V21l3.6-1.95c1.08.3 2.22.45 3.4.45 5.52 0 10-3.8 10-8.5S17.52 3 12 3zm-3.5 9.5a1.1 1.1 0 110-2.2 1.1 1.1 0 010 2.2zm3.5 0a1.1 1.1 0 110-2.2 1.1 1.1 0 010 2.2zm3.5 0a1.1 1.1 0 110-2.2 1.1 1.1 0 010 2.2z" />
            </svg>
            <span>отзывы</span>
            {isReviews && <SparkleIcon className="w-3.5 h-3.5 text-[#FAF0B8] shrink-0" />}
          </button>
        </div>

        {/* Favorites & Cart circular buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="sage-outer-rim rounded-full p-1 sm:p-[5px] relative">
            <button
              type="button"
              onClick={onOpenFavorites}
              aria-label={`Избранное (${favoritesCount})`}
              className="sage-glass sage-glass-hover w-11 h-11 sm:w-[54px] sm:h-[54px] rounded-full inline-flex items-center justify-center text-[#688938] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
            >
              <Heart
                className={`w-[22px] h-[22px] transition-colors ${
                  favoritesCount > 0 ? 'fill-[#F28D9E] text-[#DF697F]' : ''
                }`}
                strokeWidth={2.4}
              />
            </button>
            {favoritesCount > 0 && (
              <motion.span
                key={`fav-badge-${favoritesCount}`}
                initial={{ scale: 0.7 }}
                animate={{ scale: [1.25, 1] }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute -top-1 -right-1 min-w-[21px] h-[21px] px-1 rounded-full bg-[#EB7D91] border-2 border-white text-white text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center shadow-sm"
              >
                {favoritesCount}
              </motion.span>
            )}
          </div>

          <div className="sage-outer-rim rounded-full p-1 sm:p-[5px] relative">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Корзина (${cartCount})`}
              className="sage-glass sage-glass-hover w-11 h-11 sm:w-[54px] sm:h-[54px] rounded-full inline-flex items-center justify-center text-[#688938] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D]"
            >
              <CuteCartIcon className="w-6 h-6" />
            </button>
            {cartCount > 0 && (
              <motion.span
                key={`cart-badge-${cartCount}`}
                initial={{ scale: 0.7 }}
                animate={{ scale: [1.28, 1] }}
                transition={{ duration: 0.28 }}
                className="pointer-events-none absolute -top-1 -right-1 min-w-[21px] h-[21px] px-1 rounded-full bg-[#8EAE5D] border-2 border-white text-white text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center shadow-sm"
              >
                {cartCount}
              </motion.span>
            )}
          </div>
        </div>

        {/* Admin login button: войти как администратор */}
        <div className="sage-outer-rim rounded-full p-1 sm:p-[5px] w-full sm:w-auto sm:ml-auto">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`w-full min-h-[46px] sm:min-h-[54px] px-4 sm:px-5 rounded-full inline-flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7CA24D] ${
              isAdminLoggedIn
                ? 'sage-pill-active text-white'
                : 'sage-glass sage-glass-hover text-[#5E7E32]'
            }`}
          >
            <CuteCrownIcon className="w-6 h-6 shrink-0" />
            <span className="flex flex-col items-start leading-[1.08] text-left">
              <span
                className={`text-sm sm:text-[17px] font-extrabold tracking-tight ${
                  isAdminLoggedIn ? 'text-white' : 'text-[#5E7E32]'
                }`}
              >
                {isAdminLoggedIn ? 'админ-панель' : 'войти'}
              </span>
              <span
                className={`text-[11px] sm:text-[12px] font-bold whitespace-nowrap ${
                  isAdminLoggedIn ? 'text-white/90' : 'text-[#6A8B3A]'
                }`}
              >
                {isAdminLoggedIn ? 'управление' : 'как администратор'}
              </span>
            </span>
            <SparkleIcon
              className={`w-3.5 h-3.5 shrink-0 hidden sm:block ${
                isAdminLoggedIn ? 'text-[#FAF0B8]' : 'text-[#F6EEB8]'
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Search Row (shown only in Catalog tab) */}
      {isCatalog && (
        <div className="w-full">
          <div className="sage-outer-rim rounded-full p-[3px] w-full min-w-0">
            <div className="sage-glass min-h-[42px] sm:min-h-[44px] rounded-full px-4 flex items-center gap-2.5">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#709041] shrink-0" strokeWidth={2.5} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="поиск петов и товаров.."
                aria-label="Поиск петов и товаров"
                className="w-full min-w-0 bg-transparent text-sm sm:text-[15px] font-bold text-[#5E7E33] placeholder:text-[#9DB67A] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Очистить поиск"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#709041] hover:bg-white/70 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                </button>
              ) : (
                <SparkleIcon className="w-4 h-4 text-[#7D9D4E] shrink-0" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
