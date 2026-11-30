import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

type RarityBadge = 'M' | 'N' | 'F' | 'R';
const ALLOWED_RARITIES: RarityBadge[] = ['M', 'N', 'F', 'R'];

interface StoredProduct {
  id: number;
  title: string;
  imageUrl: string;
  priceUah: number | null;
  priceStars: number | null;
  stock: number;
  rarities?: RarityBadge[];
}

interface StoreData {
  nextId: number;
  products: StoredProduct[];
  cartVisitors: Record<string, string[]>;
  adminPasswordHash: string | null;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const SEED_PRODUCTS: StoredProduct[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Товар #${i + 1}`,
  imageUrl: '',
  priceUah: 0,
  priceStars: 0,
  stock: 1,
  rarities: [],
}));

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

const readStore = (): StoreData => {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      nextId: SEED_PRODUCTS.length + 1,
      products: SEED_PRODUCTS,
      cartVisitors: {},
      adminPasswordHash: null,
    };
    writeStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      nextId: typeof parsed.nextId === 'number' && parsed.nextId > 0 ? parsed.nextId : 9,
      products: Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS,
      cartVisitors:
        parsed.cartVisitors && typeof parsed.cartVisitors === 'object'
          ? parsed.cartVisitors
          : {},
      adminPasswordHash:
        typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
    };
  } catch {
    return {
      nextId: SEED_PRODUCTS.length + 1,
      products: SEED_PRODUCTS,
      cartVisitors: {},
      adminPasswordHash: null,
    };
  }
};

const writeStore = (data: StoreData) => {
  ensureDataDir();
  const tempPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
};

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const verifyScryptHash = (password: string, storedHash: string): boolean => {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
};

const verifyPlainPasscodeTimingSafe = (input: string, expected: string): boolean => {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
};

const isAdminConfigured = (store: StoreData): boolean => {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  return Boolean((envPass && envPass.length > 0) || store.adminPasswordHash);
};

const verifyAdminPassword = (input: string, store: StoreData): boolean => {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    return verifyPlainPasscodeTimingSafe(input, envPass);
  }
  if (store.adminPasswordHash) {
    return verifyScryptHash(input, store.adminPasswordHash);
  }
  return false;
};

const createSessionToken = (): string => {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
};

const verifySessionToken = (token: string): boolean => {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
};

const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Требуется вход администратора' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Сессия истекла, войдите снова' });
    return;
  }
  next();
};

const getClientIp = (req: Request): string => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
};

const checkRateLimit = (ip: string): boolean => {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    return true;
  }
  return existing.count < 12;
};

const recordFailedAttempt = (ip: string) => {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 });
  } else {
    existing.count += 1;
  }
};

const clearFailedAttempts = (ip: string) => {
  loginAttempts.delete(ip);
};

const isSafeImageUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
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

const parseNullablePrice = (value: unknown): number | null | 'invalid' => {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 10_000_000) return 'invalid';
  return Math.round(num * 100) / 100;
};

const parseRarities = (value: unknown): RarityBadge[] | 'invalid' => {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return 'invalid';
  const picked = new Set<RarityBadge>();
  for (const entry of value) {
    if (typeof entry !== 'string') return 'invalid';
    const upper = entry.trim().toUpperCase();
    if (!ALLOWED_RARITIES.includes(upper as RarityBadge)) return 'invalid';
    picked.add(upper as RarityBadge);
  }
  return ALLOWED_RARITIES.filter((code) => picked.has(code));
};

const serializeProducts = (store: StoreData) => {
  return store.products.map((product) => {
    const visitors = store.cartVisitors[String(product.id)] || [];
    const parsedRarities = parseRarities(product.rarities);
    return {
      ...product,
      rarities: parsedRarities === 'invalid' ? [] : parsedRarities,
      inCartUsersCount: visitors.length,
    };
  });
};

const sseClients = new Set<Response>();

const broadcastEvent = (eventName: string, payload: unknown) => {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    if (client.writableEnded || client.destroyed) {
      sseClients.delete(client);
      continue;
    }
    try {
      client.write(frame);
    } catch {
      sseClients.delete(client);
    }
  }
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '3mb' }));

  // Check whether an admin password is already configured
  app.get('/api/admin/status', (_req, res) => {
    const store = readStore();
    res.json({ configured: isAdminConfigured(store) });
  });

  // One-time first-run password claim when ADMIN_PASSCODE is unset
  app.post('/api/admin/claim', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Слишком много попыток, подождите 5 минут' });
      return;
    }

    const store = readStore();
    if (isAdminConfigured(store)) {
      res.status(409).json({ error: 'Пароль администратора уже задан' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Пароль должен содержать от 4 до 128 символов' });
      return;
    }

    store.adminPasswordHash = hashPassword(password);
    writeStore(store);
    clearFailedAttempts(ip);

    const token = createSessionToken();
    res.json({ token });
  });

  // Admin password login
  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Слишком много попыток, подождите 5 минут' });
      return;
    }

    const store = readStore();
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: 'Сначала задайте пароль администратора' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyAdminPassword(password, store)) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Неверный пароль' });
      return;
    }

    clearFailedAttempts(ip);
    const token = createSessionToken();
    res.json({ token });
  });

  // Real-time Server-Sent Events stream for instant catalog & cart updates across all visitors
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    sseClients.add(res);
    res.write('event: ready\ndata: {"ok":true}\n\n');

    const heartbeat = setInterval(() => {
      if (res.writableEnded || res.destroyed) {
        clearInterval(heartbeat);
        sseClients.delete(res);
        return;
      }
      res.write(': ping\n\n');
    }, 25_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  // Public product list + live inCartUsersCount (never cached)
  app.get('/api/products', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const store = readStore();
    res.json({ products: serializeProducts(store) });
  });

  // Sync a visitor's active cart product IDs so admin sees exact count of people with item in cart
  app.post('/api/cart/sync', (req, res) => {
    const visitorId =
      typeof req.body?.visitorId === 'string' ? req.body.visitorId.trim() : '';
    const rawIds: unknown[] = Array.isArray(req.body?.productIds) ? req.body.productIds : [];

    if (!visitorId || visitorId.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(visitorId)) {
      res.status(400).json({ error: 'Некорректный идентификатор посетителя' });
      return;
    }

    const store = readStore();
    const validProductIds = new Set(store.products.map((p) => p.id));
    const activeIds = new Set(
      rawIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && validProductIds.has(id))
    );

    for (const product of store.products) {
      const key = String(product.id);
      const current = new Set(store.cartVisitors[key] || []);
      if (activeIds.has(product.id)) {
        current.add(visitorId);
      } else {
        current.delete(visitorId);
      }
      if (current.size > 0) {
        store.cartVisitors[key] = Array.from(current);
      } else {
        delete store.cartVisitors[key];
      }
    }

    writeStore(store);

    const counts: Record<number, number> = {};
    for (const product of store.products) {
      counts[product.id] = (store.cartVisitors[String(product.id)] || []).length;
    }
    broadcastEvent('cart:counts', { counts });
    res.json({ counts });
  });

  // Admin: create product
  app.post('/api/products', requireAdmin, (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const priceUah = parseNullablePrice(req.body?.priceUah);
    const priceStars = parseNullablePrice(req.body?.priceStars);
    const stockRaw = Number(req.body?.stock);
    const rarities = parseRarities(req.body?.rarities);

    if (!title || title.length > 120) {
      res.status(400).json({ error: 'Укажите название товара (до 120 символов)' });
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Загрузите корректное фото товара или укажите ссылку' });
      return;
    }
    if (priceUah === 'invalid' || priceStars === 'invalid') {
      res.status(400).json({ error: 'Укажите корректную цену' });
      return;
    }
    if (priceUah === null && priceStars === null) {
      res
        .status(400)
        .json({ error: 'Укажите цену хотя бы в одной валюте: в гривнах или в звёздах' });
      return;
    }
    if (!Number.isInteger(stockRaw) || stockRaw < 1 || stockRaw > 100000) {
      res.status(400).json({ error: 'Количество должно быть целым числом от 1' });
      return;
    }
    if (rarities === 'invalid') {
      res.status(400).json({ error: 'Некорректные значки редкости товара' });
      return;
    }

    const store = readStore();
    const newProduct: StoredProduct = {
      id: store.nextId,
      title,
      imageUrl,
      priceUah,
      priceStars,
      stock: stockRaw,
      rarities,
    };
    store.nextId += 1;
    store.products.push(newProduct);
    writeStore(store);

    const createdProduct = { ...newProduct, inCartUsersCount: 0 };
    broadcastEvent('product:created', { product: createdProduct });

    res.status(201).json({
      product: createdProduct,
    });
  });

  // Admin: update product
  app.put('/api/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Некорректный ID товара' });
      return;
    }

    const store = readStore();
    const index = store.products.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Товар не найден' });
      return;
    }

    const existing = store.products[index];
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const rawImageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
    const imageUrl = rawImageUrl || existing.imageUrl;
    const priceUah = parseNullablePrice(req.body?.priceUah);
    const priceStars = parseNullablePrice(req.body?.priceStars);
    const stockRaw = Number(req.body?.stock);
    const rarities =
      req.body?.rarities === undefined
        ? parseRarities(existing.rarities)
        : parseRarities(req.body?.rarities);

    if (!title || title.length > 120) {
      res.status(400).json({ error: 'Укажите название товара (до 120 символов)' });
      return;
    }
    if (imageUrl && !isSafeImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Укажите корректную фотографию товара' });
      return;
    }
    if (!imageUrl) {
      res.status(400).json({ error: 'Для товара обязательно нужна фотография' });
      return;
    }
    if (priceUah === 'invalid' || priceStars === 'invalid') {
      res.status(400).json({ error: 'Укажите корректную цену' });
      return;
    }
    if (priceUah === null && priceStars === null) {
      res
        .status(400)
        .json({ error: 'Укажите цену хотя бы в одной валюте: в гривнах или в звёздах' });
      return;
    }
    if (!Number.isInteger(stockRaw) || stockRaw < 0 || stockRaw > 100000) {
      res.status(400).json({ error: 'Количество должно быть целым числом от 0' });
      return;
    }
    if (rarities === 'invalid') {
      res.status(400).json({ error: 'Некорректные значки редкости товара' });
      return;
    }

    const updated: StoredProduct = {
      id,
      title,
      imageUrl,
      priceUah,
      priceStars,
      stock: stockRaw,
      rarities,
    };
    store.products[index] = updated;
    writeStore(store);

    const inCartUsersCount = (store.cartVisitors[String(id)] || []).length;
    const updatedProduct = { ...updated, inCartUsersCount };
    broadcastEvent('product:updated', { product: updatedProduct });

    res.json({
      product: updatedProduct,
    });
  });

  // Admin: delete product
  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Некорректный ID товара' });
      return;
    }

    const store = readStore();
    const nextProducts = store.products.filter((p) => p.id !== id);
    if (nextProducts.length === store.products.length) {
      res.status(404).json({ error: 'Товар не найден' });
      return;
    }

    store.products = nextProducts;
    delete store.cartVisitors[String(id)];
    writeStore(store);

    broadcastEvent('product:deleted', { deletedId: id });
    res.json({ deletedId: id });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
