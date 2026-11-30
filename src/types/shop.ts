export type RarityBadge = 'M' | 'N' | 'F' | 'R';

export const RARITY_BADGE_ORDER: RarityBadge[] = ['M', 'N', 'F', 'R'];

export const RARITY_BADGE_META: Record<
  RarityBadge,
  { code: RarityBadge; label: string; iconSrc: string }
> = {
  M: { code: 'M', label: 'Mega Neon (M)', iconSrc: '/assets/badge-m.png' },
  N: { code: 'N', label: 'Neon (N)', iconSrc: '/assets/badge-n.png' },
  F: { code: 'F', label: 'Fly (F)', iconSrc: '/assets/badge-f.png' },
  R: { code: 'R', label: 'Ride (R)', iconSrc: '/assets/badge-r.png' },
};

export const normalizeRarities = (list?: RarityBadge[]): RarityBadge[] => {
  if (!Array.isArray(list)) return [];
  const set = new Set<RarityBadge>(list.filter((b): b is RarityBadge => b in RARITY_BADGE_META));
  return RARITY_BADGE_ORDER.filter((code) => set.has(code));
};

export interface ProductItem {
  id: number;
  title: string;
  imageUrl: string;
  priceUah: number | null;
  priceStars: number | null;
  stock: number;
  rarities?: RarityBadge[];
  inCartUsersCount?: number;
}

export interface CartEntry {
  productId: number;
  quantity: number;
}

export const isSafeImageUrl = (value: string): boolean => {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 2_200_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const DEFAULT_CATALOG_PRODUCTS: ProductItem[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Товар #${i + 1}`,
  imageUrl: '',
  priceUah: 0,
  priceStars: 0,
  stock: 1,
  rarities: [],
  inCartUsersCount: 0,
}));
