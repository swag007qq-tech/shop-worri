import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { CartFavoritesDrawer, DrawerMode } from './components/CartFavoritesDrawer';
import { BrandMascotLogo, CloudBackdrop } from './components/DecorativeArt';
import { IntroSplash } from './components/IntroSplash';
import { MoneyStarsCelebration } from './components/MoneyStarsCelebration';
import { MusicPlayerCard } from './components/MusicPlayerCard';
import { PaymentCurrency, PaymentMethodModal } from './components/PaymentMethodModal';
import { ProductCard } from './components/ProductCard';
import { ReviewsView } from './components/ReviewsView';
import { ActiveTab, TopNavAndSearch } from './components/TopNavAndSearch';
import {
  CartEntry,
  DEFAULT_CATALOG_PRODUCTS,
  normalizeRarities,
  ProductItem,
} from './types/shop';

const FAVORITES_STORAGE_KEY = 'shop_worri_favorites';
const CART_STORAGE_KEY = 'shop_worri_cart';
const VISITOR_STORAGE_KEY = 'shop_worri_visitor_id';

const getOrCreateVisitorId = (): string => {
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]+$/.test(existing)) {
      return existing;
    }
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return `v_${Date.now()}`;
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [showPaymentChoice, setShowPaymentChoice] = useState(false);
  const [paymentCurrency, setPaymentCurrency] = useState<PaymentCurrency>('uah');
  const [showPurchaseCelebration, setShowPurchaseCelebration] = useState(false);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [visitorId] = useState<string>(() => getOrCreateVisitorId());

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { products?: ProductItem[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch {
      setProducts((prev) => (prev.length > 0 ? prev : DEFAULT_CATALOG_PRODUCTS));
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Real-time synchronization across all connected visitors & tabs
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let fallbackTimer: number | null = null;
    let hasConnectedOnce = false;

    const startFallbackPolling = () => {
      if (fallbackTimer !== null) return;
      fallbackTimer = window.setInterval(() => {
        if (document.visibilityState === 'visible') {
          void fetchProducts();
        }
      }, 6000);
    };

    const stopFallbackPolling = () => {
      if (fallbackTimer !== null) {
        window.clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
    };

    if (typeof EventSource !== 'undefined') {
      eventSource = new EventSource('/api/events');

      eventSource.onopen = () => {
        stopFallbackPolling();
        if (hasConnectedOnce) {
          void fetchProducts();
        }
        hasConnectedOnce = true;
      };

      eventSource.addEventListener('product:created', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as {
            product?: ProductItem;
          };
          const created = parsed.product;
          if (!created) return;
          setProducts((prev) => {
            const exists = prev.some((p) => p.id === created.id);
            return exists
              ? prev.map((p) => (p.id === created.id ? created : p))
              : [...prev, created];
          });
        } catch {
          // Ignore malformed event payload
        }
      });

      eventSource.addEventListener('product:updated', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as {
            product?: ProductItem;
          };
          const updated = parsed.product;
          if (!updated) return;
          setProducts((prev) => {
            const exists = prev.some((p) => p.id === updated.id);
            return exists
              ? prev.map((p) => (p.id === updated.id ? updated : p))
              : [...prev, updated];
          });
        } catch {
          // Ignore malformed event payload
        }
      });

      eventSource.addEventListener('product:deleted', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as {
            deletedId?: number;
          };
          const deletedId = parsed.deletedId;
          if (typeof deletedId !== 'number') return;
          setProducts((prev) => prev.filter((p) => p.id !== deletedId));
        } catch {
          // Ignore malformed event payload
        }
      });

      eventSource.addEventListener('cart:counts', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as {
            counts?: Record<number, number>;
          };
          const counts = parsed.counts;
          if (!counts) return;
          setProducts((prev) =>
            prev.map((p) => ({
              ...p,
              inCartUsersCount: counts[p.id] ?? p.inCartUsersCount ?? 0,
            }))
          );
        } catch {
          // Ignore malformed event payload
        }
      });

      eventSource.onerror = () => {
        startFallbackPolling();
      };
    } else {
      startFallbackPolling();
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void fetchProducts();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      stopFallbackPolling();
      if (eventSource) {
        eventSource.close();
      }
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [fetchProducts]);

  // Keep cart and favorites aligned with live product stock & deletions
  useEffect(() => {
    if (isLoadingCatalog) return;
    setCart((prev) => {
      const next = prev
        .map((entry) => {
          const product = products.find((p) => p.id === entry.productId);
          if (!product || product.stock <= 0) return null;
          return {
            productId: entry.productId,
            quantity: Math.min(entry.quantity, product.stock),
          };
        })
        .filter((item): item is CartEntry => Boolean(item));

      if (
        next.length === prev.length &&
        next.every(
          (item, idx) =>
            item.productId === prev[idx].productId && item.quantity === prev[idx].quantity
        )
      ) {
        return prev;
      }
      return next;
    });

    setFavorites((prev) => {
      const validIds = new Set(products.map((p) => p.id));
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [products, isLoadingCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }

    const activeIds = cart.filter((c) => c.quantity > 0).map((c) => c.productId);
    fetch('/api/cart/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId, productIds: activeIds }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts?: Record<number, number> } | null) => {
        if (!data?.counts) return;
        const counts = data.counts;
        setProducts((prev) =>
          prev.map((p) => ({
            ...p,
            inCartUsersCount: counts[p.id] ?? p.inCartUsersCount ?? 0,
          }))
        );
      })
      .catch(() => {
        // Ignore network errors during cart sync
      });
  }, [cart, visitorId]);

  const handleToggleFavorite = (productId: number) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId: number, delta: number) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product ? product.stock : 0;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = Math.min(item.quantity + delta, maxStock);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const {
    totalUahSum,
    totalStarsSum,
    canPayUah,
    canPayStars,
    orderLines,
  } = useMemo(() => {
    let uah = 0;
    let stars = 0;
    let allUah = cart.length > 0;
    let allStars = cart.length > 0;

    const lines = cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        if (product.priceUah === null) {
          allUah = false;
        } else {
          uah += product.priceUah * entry.quantity;
        }
        if (product.priceStars === null) {
          allStars = false;
        } else {
          stars += product.priceStars * entry.quantity;
        }
        const rarityList = normalizeRarities(product.rarities);
        const labelWithRarity =
          rarityList.length > 0 ? `${product.title} [${rarityList.join('')}]` : product.title;
        return {
          title: labelWithRarity,
          quantity: entry.quantity,
        };
      })
      .filter((item): item is { title: string; quantity: number } => Boolean(item));

    return {
      totalUahSum: uah,
      totalStarsSum: stars,
      canPayUah: allUah && lines.length > 0,
      canPayStars: allStars && lines.length > 0,
      orderLines: lines,
    };
  }, [cart, products]);

  const telegramOrderUrl = useMemo(() => {
    const getStarsLabel = (count: number) => {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (mod10 === 1 && mod100 !== 11) return 'звезда';
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'звезды';
      return 'звёзд';
    };

    let formattedTotal = '';
    if (paymentCurrency === 'stars') {
      formattedTotal = `${totalStarsSum} ${getStarsLabel(totalStarsSum)}`;
    } else if (paymentCurrency === 'uah') {
      formattedTotal = `${totalUahSum} грн`;
    } else {
      const parts: string[] = [];
      if (totalUahSum > 0) parts.push(`${totalUahSum} грн`);
      if (totalStarsSum > 0) parts.push(`${totalStarsSum} ${getStarsLabel(totalStarsSum)}`);
      formattedTotal = parts.join(' + ') || '0 грн';
    }

    let itemsBlock = '';
    if (orderLines.length === 1) {
      const only = orderLines[0];
      itemsBlock =
        only.quantity > 1
          ? ` ${only.title} — ${only.quantity} шт.`
          : ` ${only.title}`;
    } else if (orderLines.length > 1) {
      const bullets = orderLines
        .map((item) => `• ${item.title} — ${item.quantity} шт.`)
        .join('\n');
      itemsBlock = `\n${bullets}\nвсего товаров: ${totalCartCount} шт.`;
    }

    const message = `здравствуйте!! хочу приобрести:${itemsBlock}\nобщая сумма: ${formattedTotal}`;
    return `https://t.me/vuksuaaa?text=${encodeURIComponent(message)}`;
  }, [orderLines, paymentCurrency, totalCartCount, totalStarsSum, totalUahSum]);

  const handleBuy = () => {
    setDrawerMode(null);
    setShowPaymentChoice(true);
  };

  const handleSelectPaymentMethod = (method: PaymentCurrency) => {
    setPaymentCurrency(method);
    setShowPaymentChoice(false);
    setShowPurchaseCelebration(true);
  };

  const handleOpenAdmin = () => {
    if (adminToken) {
      fetchProducts();
      setAdminPanelOpen(true);
    } else {
      setAdminLoginOpen(true);
    }
  };

  const handleAdminAuthenticated = (token: string) => {
    setAdminToken(token);
    setAdminLoginOpen(false);
    fetchProducts();
    setAdminPanelOpen(true);
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminPanelOpen(false);
  };

  const handleAdminSessionExpired = () => {
    setAdminToken(null);
    setAdminPanelOpen(false);
    setAdminLoginOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const normalizeText = (value: string) =>
      value.trim().toLowerCase().replace(/ё/g, 'е');

    const q = normalizeText(searchQuery);
    if (!q) return products;

    const tokens = q.split(/\s+/).filter(Boolean);
    const rarityAliases: Record<'M' | 'N' | 'F' | 'R', string[]> = {
      M: ['m', 'mega', 'мега'],
      N: ['n', 'neon', 'неон'],
      F: ['f', 'fly', 'флай'],
      R: ['r', 'ride', 'райд'],
    };

    return products.filter((product) => {
      const titleNorm = normalizeText(product.title);
      const rarities = normalizeRarities(product.rarities);
      const combinedRarity = rarities.join('').toLowerCase();
      const rarityWords = rarities.flatMap((code) => rarityAliases[code]);

      return tokens.every((token) => {
        if (titleNorm.includes(token)) return true;
        if (combinedRarity && combinedRarity === token) return true;
        if (
          combinedRarity &&
          token.length >= 2 &&
          /^[mnfr]+$/.test(token) &&
          [...token].every((ch) => combinedRarity.includes(ch))
        ) {
          return true;
        }
        return rarityWords.some((word) =>
          token.length === 1 ? word === token : word.startsWith(token)
        );
      });
    });
  }, [products, searchQuery]);

  return (
    <div className="relative min-h-dvh w-full max-w-full overflow-x-clip flex flex-col">
      <IntroSplash />
      <CloudBackdrop />

      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-7 py-3 sm:py-5 lg:py-5 flex-1">
        <div className="flex flex-col gap-4 sm:gap-5 lg:gap-3.5">
          {/* Top Section: Brand Logo + Top Nav & Search */}
          <div
            className={`flex flex-col lg:flex-row gap-4 sm:gap-5 lg:gap-4 ${
              activeTab === 'reviews' ? 'lg:items-center' : 'lg:items-end'
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:block items-center gap-4 lg:w-[31%] lg:max-w-[440px] shrink-0">
              <BrandMascotLogo className="w-full max-w-[280px] sm:max-w-[320px] lg:max-w-full mx-auto" />
              <div className="lg:hidden">
                <MusicPlayerCard />
              </div>
            </div>

            <header className="flex-1 min-w-0 lg:pb-1">
              <TopNavAndSearch
                activeTab={activeTab}
                onTabChange={setActiveTab}
                favoritesCount={favorites.length}
                cartCount={totalCartCount}
                onOpenFavorites={() => setDrawerMode('favorites')}
                onOpenCart={() => setDrawerMode('cart')}
                isAdminLoggedIn={Boolean(adminToken)}
                onOpenAdmin={handleOpenAdmin}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            </header>
          </div>

          {/* Main Section: Desktop Left Music Player + Active View (Catalog or Reviews) */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-start gap-4 sm:gap-5 lg:gap-5">
            <aside className="hidden lg:block lg:w-[24.2%] lg:max-w-[340px] shrink-0 lg:pt-2">
              <MusicPlayerCard />
            </aside>

            <div className="flex-1 min-w-0 pb-12 sm:pb-14 lg:pb-8">
              {activeTab === 'catalog' ? (
                <section aria-label="Каталог товаров">
                  {isLoadingCatalog ? (
                    <div className="grid grid-cols-1 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 auto-rows-fr items-stretch gap-3.5 sm:gap-4">
                      {Array.from({ length: 8 }, (_, idx) => (
                        <div
                          key={idx}
                          className="sage-outer-rim rounded-[28px] p-[3.5px] h-full w-full"
                        >
                          <div className="sage-product-card rounded-[24px] p-3.5 min-h-[212px] sm:min-h-[224px] animate-pulse bg-[#F4F8E6]/90" />
                        </div>
                      ))}
                    </div>
                  ) : products.length === 0 ? (
                    <div className="sage-outer-rim rounded-[30px] p-1.5 max-w-[460px] mx-auto mt-4">
                      <div className="sage-glass rounded-[25px] p-6 text-center space-y-1.5">
                        <p className="text-base font-extrabold text-[#5D7D32]">
                          товаров пока нет
                        </p>
                        <p className="text-xs font-bold text-[#7F9E52]">
                          скоро здесь появятся новые петы и товары
                        </p>
                      </div>
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="sage-outer-rim rounded-[30px] p-1.5 max-w-[460px] mx-auto mt-4">
                      <div className="sage-glass rounded-[25px] p-6 text-center space-y-2">
                        <p className="text-base font-extrabold text-[#5D7D32]">
                          по запросу «{searchQuery.trim()}» ничего не найдено
                        </p>
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="sage-pill-active px-4 py-2 rounded-full text-xs font-extrabold text-white cursor-pointer"
                        >
                          показать все товары
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 min-[460px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 auto-rows-fr items-stretch gap-3.5 sm:gap-4">
                      {filteredProducts.map((product) => {
                        const cartItem = cart.find((c) => c.productId === product.id);
                        return (
                          <ProductCard
                            key={product.id}
                            product={product}
                            isFavorite={favorites.includes(product.id)}
                            cartQuantity={cartItem ? cartItem.quantity : 0}
                            onToggleFavorite={handleToggleFavorite}
                            onAddToCart={handleAddToCart}
                          />
                        );
                      })}
                    </div>
                  )}
                </section>
              ) : (
                <ReviewsView />
              )}
            </div>
          </div>
        </div>
      </main>

      <CartFavoritesDrawer
        mode={drawerMode}
        onClose={() => setDrawerMode(null)}
        products={products}
        favorites={favorites}
        cart={cart}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        onUpdateCartQuantity={handleUpdateCartQuantity}
        onRemoveFromCart={handleRemoveFromCart}
        onBuy={handleBuy}
      />

      <PaymentMethodModal
        open={showPaymentChoice}
        canPayUah={canPayUah}
        canPayStars={canPayStars}
        totalUah={totalUahSum}
        totalStars={totalStarsSum}
        totalItemsCount={totalCartCount}
        onSelectMethod={handleSelectPaymentMethod}
        onClose={() => setShowPaymentChoice(false)}
      />

      <MoneyStarsCelebration
        open={showPurchaseCelebration}
        telegramUrl={telegramOrderUrl}
        onClose={() => setShowPurchaseCelebration(false)}
      />

      <AdminLoginModal
        open={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onAuthenticated={handleAdminAuthenticated}
      />

      <AdminPanelModal
        open={adminPanelOpen}
        token={adminToken}
        products={products}
        onClose={() => setAdminPanelOpen(false)}
        onLogout={handleAdminLogout}
        onProductsChanged={fetchProducts}
        onSessionExpired={handleAdminSessionExpired}
      />
    </div>
  );
}
