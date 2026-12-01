import { normalizeRarities, ProductItem, RarityBadge } from '../types/shop';
import { SHOP_ITEMS_TABLE, supabase } from './supabase';

export interface SupabaseProductRow {
  id: number;
  title: string;
  image_url: string | null;
  price_uah: number | string | null;
  price_stars: number | string | null;
  stock: number;
  rarities: string[] | null;
  cart_visitors: string[] | null;
  created_at?: string;
}

export interface ProductPayload {
  title: string;
  imageUrl: string;
  priceUah: number | null;
  priceStars: number | null;
  stock: number;
  rarities: RarityBadge[];
}

export const mapRowToProduct = (row: SupabaseProductRow): ProductItem => {
  const rawRarities = Array.isArray(row.rarities)
    ? row.rarities.map((r) => String(r).toUpperCase() as RarityBadge)
    : [];

  return {
    id: Number(row.id),
    title: String(row.title ?? ''),
    imageUrl: String(row.image_url ?? ''),
    priceUah:
      row.price_uah === null || row.price_uah === undefined || row.price_uah === ''
        ? null
        : Number(row.price_uah),
    priceStars:
      row.price_stars === null || row.price_stars === undefined || row.price_stars === ''
        ? null
        : Number(row.price_stars),
    stock: Number.isFinite(Number(row.stock)) ? Number(row.stock) : 0,
    rarities: normalizeRarities(rawRarities),
    inCartUsersCount: Array.isArray(row.cart_visitors) ? row.cart_visitors.length : 0,
  };
};

const formatSupabaseError = (err: { message?: string; code?: string } | null): string => {
  if (!err) return 'не удалось выполнить операцию в базе данных';
  if (err.code === '42P01' || err.code === 'PGRST205') {
    return 'таблица shop_worri_items ещё не создана в Supabase';
  }
  if (err.code === '42501') {
    return 'нет прав на запись: отключите RLS для таблицы shop_worri_items в Supabase';
  }
  return err.message || 'ошибка базы данных Supabase';
};

export const fetchShopProducts = async (): Promise<ProductItem[]> => {
  const { data, error } = await supabase
    .from(SHOP_ITEMS_TABLE)
    .select('id, title, image_url, price_uah, price_stars, stock, rarities, cart_visitors')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(formatSupabaseError(error));
  }

  return (data ?? []).map((row) => mapRowToProduct(row as SupabaseProductRow));
};

export const createShopProduct = async (payload: ProductPayload): Promise<ProductItem> => {
  const { data, error } = await supabase
    .from(SHOP_ITEMS_TABLE)
    .insert({
      title: payload.title.trim(),
      image_url: payload.imageUrl.trim(),
      price_uah: payload.priceUah,
      price_stars: payload.priceStars,
      stock: payload.stock,
      rarities: normalizeRarities(payload.rarities),
      cart_visitors: [],
    })
    .select('id, title, image_url, price_uah, price_stars, stock, rarities, cart_visitors')
    .single();

  if (error || !data) {
    throw new Error(formatSupabaseError(error));
  }

  return mapRowToProduct(data as SupabaseProductRow);
};

export const updateShopProduct = async (
  id: number,
  payload: ProductPayload
): Promise<ProductItem> => {
  const { data, error } = await supabase
    .from(SHOP_ITEMS_TABLE)
    .update({
      title: payload.title.trim(),
      image_url: payload.imageUrl.trim(),
      price_uah: payload.priceUah,
      price_stars: payload.priceStars,
      stock: payload.stock,
      rarities: normalizeRarities(payload.rarities),
    })
    .eq('id', id)
    .select('id, title, image_url, price_uah, price_stars, stock, rarities, cart_visitors')
    .single();

  if (error || !data) {
    throw new Error(formatSupabaseError(error));
  }

  return mapRowToProduct(data as SupabaseProductRow);
};

export const deleteShopProduct = async (id: number): Promise<void> => {
  const { error } = await supabase.from(SHOP_ITEMS_TABLE).delete().eq('id', id);
  if (error) {
    throw new Error(formatSupabaseError(error));
  }
};

export const syncVisitorCartCounts = async (
  visitorId: string,
  activeProductIds: number[]
): Promise<Record<number, number> | null> => {
  if (!visitorId) return null;

  const { data, error } = await supabase
    .from(SHOP_ITEMS_TABLE)
    .select('id, cart_visitors');

  if (error || !data) {
    return null;
  }

  const activeSet = new Set(activeProductIds);
  const counts: Record<number, number> = {};
  const updates: Array<{ id: number; visitors: string[] }> = [];

  for (const row of data as Array<{ id: number; cart_visitors: string[] | null }>) {
    const current = Array.isArray(row.cart_visitors) ? row.cart_visitors : [];
    const hasVisitor = current.includes(visitorId);
    const shouldHave = activeSet.has(row.id);

    if (shouldHave && !hasVisitor) {
      const next = [...current, visitorId];
      counts[row.id] = next.length;
      updates.push({ id: row.id, visitors: next });
    } else if (!shouldHave && hasVisitor) {
      const next = current.filter((v) => v !== visitorId);
      counts[row.id] = next.length;
      updates.push({ id: row.id, visitors: next });
    } else {
      counts[row.id] = current.length;
    }
  }

  if (updates.length > 0) {
    await Promise.all(
      updates.map((u) =>
        supabase
          .from(SHOP_ITEMS_TABLE)
          .update({ cart_visitors: u.visitors })
          .eq('id', u.id)
      )
    );
  }

  return counts;
};
