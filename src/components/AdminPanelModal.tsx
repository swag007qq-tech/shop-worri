import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  LogOut,
  Package,
  Pencil,
  Plus,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CloverIcon, CuteCrownIcon, SparkleIcon } from './DecorativeArt';
import {
  isSafeImageUrl,
  normalizeRarities,
  ProductItem,
  RARITY_BADGE_META,
  RARITY_BADGE_ORDER,
  RarityBadge,
} from '../types/shop';

interface AdminPanelModalProps {
  open: boolean;
  token: string | null;
  products: ProductItem[];
  onClose: () => void;
  onLogout: () => void;
  onProductsChanged: () => Promise<void>;
  onSessionExpired: () => void;
}

interface FormState {
  title: string;
  imageUrl: string;
  priceUah: string;
  priceStars: string;
  stock: string;
  rarities: RarityBadge[];
}

const EMPTY_FORM: FormState = {
  title: '',
  imageUrl: '',
  priceUah: '',
  priceStars: '',
  stock: '1',
  rarities: [],
};

const compressImageFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Неподдерживаемый формат изображения'));
      img.onload = () => {
        const maxSide = 760;
        let width = img.width;
        let height = img.height;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        resolve(compressed);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
};

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  open,
  token,
  products,
  onClose,
  onLogout,
  onProductsChanged,
  onSessionExpired,
}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setConfirmDeleteId(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (product: ProductItem) => {
    setEditingId(product.id);
    setForm({
      title: product.title,
      imageUrl: product.imageUrl || '',
      priceUah: product.priceUah !== null ? String(product.priceUah) : '',
      priceStars: product.priceStars !== null ? String(product.priceStars) : '',
      stock: String(product.stock),
      rarities: normalizeRarities(product.rarities),
    });
    setFormError('');
    setFormOpen(true);
  };

  const toggleRarity = (code: RarityBadge) => {
    setForm((prev) => {
      const exists = prev.rarities.includes(code);
      const next = exists
        ? prev.rarities.filter((item) => item !== code)
        : [...prev.rarities, code];
      return { ...prev, rarities: normalizeRarities(next) };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('выберите файл изображения (jpg, png, webp)');
      return;
    }

    setUploadingImage(true);
    setFormError('');
    try {
      const compressedDataUrl = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
    } catch {
      setFormError('не удалось обработать фотографию');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      onSessionExpired();
      return;
    }

    const title = form.title.trim();
    const imageUrl = form.imageUrl.trim();
    const hasUah = form.priceUah.trim() !== '';
    const hasStars = form.priceStars.trim() !== '';
    const priceUah = hasUah ? Number(form.priceUah) : null;
    const priceStars = hasStars ? Number(form.priceStars) : null;
    const stock = Number(form.stock);

    if (!imageUrl || !isSafeImageUrl(imageUrl)) {
      setFormError('обязательно добавьте фотографию товара (загрузите файл или вставьте ссылку)');
      return;
    }
    if (!title) {
      setFormError('обязательно укажите название товара');
      return;
    }
    if (!hasUah && !hasStars) {
      setFormError('укажите цену хотя бы в одной валюте: в гривнах или в звёздах');
      return;
    }
    if (hasUah && (!Number.isFinite(priceUah) || (priceUah ?? -1) < 0)) {
      setFormError('введите корректную цену в гривнах');
      return;
    }
    if (hasStars && (!Number.isFinite(priceStars) || (priceStars ?? -1) < 0)) {
      setFormError('введите корректную цену в звёздах');
      return;
    }
    const minStock = editingId === null ? 1 : 0;
    if (!Number.isInteger(stock) || stock < minStock) {
      setFormError(
        editingId === null
          ? 'укажите количество штук (минимум 1)'
          : 'количество штук должно быть целым числом от 0'
      );
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const url = editingId === null ? '/api/products' : `/api/products/${editingId}`;
      const method = editingId === null ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          imageUrl,
          priceUah,
          priceStars,
          stock,
          rarities: normalizeRarities(form.rarities),
        }),
      });

      if (res.status === 401) {
        setSaving(false);
        onSessionExpired();
        return;
      }

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(data.error ? data.error.toLowerCase() : 'не удалось сохранить товар');
        setSaving(false);
        return;
      }

      await onProductsChanged();
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      setFormError('ошибка сети при сохранении товара');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId: number) => {
    if (!token) {
      onSessionExpired();
      return;
    }

    setDeletingId(productId);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        onSessionExpired();
        return;
      }
      if (res.ok) {
        await onProductsChanged();
      }
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const totalCartPeople = products.reduce((sum, p) => sum + (p.inCartUsersCount ?? 0), 0);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center px-3 sm:px-5 py-4 sm:py-6"
          role="dialog"
          aria-modal="true"
          aria-label="Панель администратора"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#4E6B2D]/35 backdrop-blur-xs"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[920px] max-h-[90dvh] flex flex-col"
          >
            <div className="sage-outer-rim rounded-[32px] p-1.5 flex flex-col max-h-[90dvh]">
              <div className="bg-[#F6FAEB] rounded-[27px] border border-white/95 shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden">
                {/* Header */}
                <div className="px-4 sm:px-6 py-4 border-b border-[#DCEBC0] flex flex-wrap items-center justify-between gap-3 bg-[#EFF6DD]/70">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="sage-glass w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0">
                      <CuteCrownIcon className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#57772C] truncate">
                          панель администратора
                        </h2>
                        <SparkleIcon className="w-4 h-4 text-[#DFD28B] shrink-0" />
                      </div>
                      <p className="text-xs font-bold text-[#7F9E52]">
                        управление товарами, ценами и статистика корзин
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="sage-pill-active min-h-[40px] px-3.5 sm:px-4 rounded-full inline-flex items-center gap-1.5 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" strokeWidth={2.7} />
                      <span>добавить товар</span>
                    </button>

                    <button
                      type="button"
                      onClick={onLogout}
                      title="Выйти из админ-панели"
                      className="sage-glass sage-glass-hover min-h-[40px] px-3 rounded-full inline-flex items-center gap-1.5 text-[#668637] text-xs font-extrabold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={2.3} />
                      <span className="hidden sm:inline">выйти</span>
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Закрыть"
                      className="sage-glass sage-glass-hover w-10 h-10 rounded-full inline-flex items-center justify-center text-[#648436] cursor-pointer"
                    >
                      <X className="w-4 h-4" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {/* Summary bar */}
                <div className="px-4 sm:px-6 py-2.5 border-b border-[#E3EFCA] bg-[#F8FBEF] flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-extrabold text-[#628235]">
                  <span className="sage-glass px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#759744]" />
                    товаров: {products.length}
                  </span>
                  <span className="sage-glass px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                    <CloverIcon className="w-3.5 h-3.5" />
                    всего штук: {totalStock}
                  </span>
                  <span className="sage-glass px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#759744]" />
                    добавлений в корзины: {totalCartPeople}
                  </span>
                </div>

                {/* Scrollable Workspace */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {/* Add / Edit Form */}
                  <AnimatePresence>
                    {formOpen && (
                      <motion.form
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleSave}
                        className="sage-outer-rim rounded-[26px] p-1"
                      >
                        <div className="bg-white/85 rounded-[22px] border border-white p-4 sm:p-5 space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base sm:text-lg font-extrabold text-[#58782D]">
                              {editingId === null
                                ? 'новый товар'
                                : `редактирование товара #${editingId}`}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setFormOpen(false);
                                setEditingId(null);
                                setFormError('');
                              }}
                              className="text-xs font-extrabold text-[#7D9D4E] hover:text-[#58782D] cursor-pointer"
                            >
                              отмена
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 items-start">
                            {/* Photo Upload + Preview */}
                            <div className="space-y-2">
                              <label className="block text-xs font-extrabold text-[#5E7E33]">
                                фотография *
                              </label>
                              <div className="sage-glass rounded-[20px] aspect-square w-full max-w-[200px] overflow-hidden flex flex-col items-center justify-center relative border-2 border-dashed border-[#BED88C]">
                                {form.imageUrl && isSafeImageUrl(form.imageUrl) ? (
                                  <>
                                    <img
                                      src={form.imageUrl}
                                      alt="Предпросмотр товара"
                                      className="w-full h-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                                      aria-label="Удалить фото"
                                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 text-[#CF5C72] inline-flex items-center justify-center shadow-sm cursor-pointer"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full h-full flex flex-col items-center justify-center gap-2 p-3 text-center text-[#6F903F] hover:bg-white/50 transition-colors cursor-pointer"
                                  >
                                    {uploadingImage ? (
                                      <Loader2 className="w-7 h-7 animate-spin" />
                                    ) : (
                                      <ImagePlus className="w-7 h-7" strokeWidth={2.1} />
                                    )}
                                    <span className="text-xs font-extrabold leading-snug">
                                      нажмите, чтобы выбрать фото
                                    </span>
                                  </button>
                                )}
                              </div>

                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                              />

                              <div className="flex flex-col gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="sage-glass sage-glass-hover w-full py-1.5 px-2.5 rounded-full text-xs font-extrabold text-[#5E7E33] cursor-pointer"
                                >
                                  загрузить с устройства
                                </button>
                                <div className="sage-glass rounded-full px-2.5 py-1.5 flex items-center gap-1.5">
                                  <LinkIcon className="w-3.5 h-3.5 text-[#7F9E52] shrink-0" />
                                  <input
                                    type="url"
                                    value={
                                      form.imageUrl.startsWith('data:') ? '' : form.imageUrl
                                    }
                                    onChange={(e) =>
                                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                                    }
                                    placeholder="или ссылка https://..."
                                    className="w-full min-w-0 bg-transparent text-[11px] font-bold text-[#5A7A2F] placeholder:text-[#9DB67A] focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Text & Price Fields */}
                            <div className="space-y-3.5">
                              <div>
                                <label
                                  htmlFor="admin-product-title"
                                  className="block text-xs font-extrabold text-[#5E7E33] mb-1"
                                >
                                  название товара *
                                </label>
                                <input
                                  id="admin-product-title"
                                  type="text"
                                  maxLength={120}
                                  value={form.title}
                                  onChange={(e) =>
                                    setForm((prev) => ({ ...prev, title: e.target.value }))
                                  }
                                  placeholder="например: неон котик / флай райд питомец"
                                  className="w-full sage-glass rounded-2xl px-3.5 py-2.5 text-sm font-extrabold text-[#58782D] placeholder:text-[#9DB67A] focus:outline-none focus:ring-2 focus:ring-[#89AF52]"
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label
                                    htmlFor="admin-price-uah"
                                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#5E7E33] mb-1"
                                  >
                                    <CloverIcon className="w-3.5 h-3.5" />
                                    <span>цена в гривнах (грн)</span>
                                  </label>
                                  <input
                                    id="admin-price-uah"
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={form.priceUah}
                                    onChange={(e) =>
                                      setForm((prev) => ({ ...prev, priceUah: e.target.value }))
                                    }
                                    placeholder="не указывать, если только за зв."
                                    className="w-full sage-glass rounded-2xl px-3.5 py-2.5 text-sm font-extrabold text-[#58782D] placeholder:text-[#9DB67A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#89AF52]"
                                  />
                                </div>

                                <div>
                                  <label
                                    htmlFor="admin-price-stars"
                                    className="flex items-center gap-1.5 text-xs font-extrabold text-[#9A7A2C] mb-1"
                                  >
                                    <Star
                                      className="w-3.5 h-3.5 fill-[#F6D365] text-[#D8A636]"
                                      strokeWidth={2.2}
                                    />
                                    <span>цена в звёздах (зв.)</span>
                                  </label>
                                  <input
                                    id="admin-price-stars"
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={form.priceStars}
                                    onChange={(e) =>
                                      setForm((prev) => ({
                                        ...prev,
                                        priceStars: e.target.value,
                                      }))
                                    }
                                    placeholder="не указывать, если только за грн"
                                    className="w-full sage-glass rounded-2xl px-3.5 py-2.5 text-sm font-extrabold text-[#8B6A1A] placeholder:text-[#B5A576] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D8A636]"
                                  />
                                </div>
                              </div>

                              <p className="text-[11px] font-bold text-[#7D9D4E]">
                                можно указать цену в одной валюте или в обеих сразу — если поле
                                пустое, товар продаётся только за вторую валюту
                              </p>

                              <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-3.5 items-start">
                                <div>
                                  <label
                                    htmlFor="admin-stock"
                                    className="block text-xs font-extrabold text-[#5E7E33] mb-1"
                                  >
                                    сколько штук в наличии *
                                  </label>
                                  <input
                                    id="admin-stock"
                                    type="number"
                                    min={editingId === null ? 1 : 0}
                                    step={1}
                                    value={form.stock}
                                    onChange={(e) =>
                                      setForm((prev) => ({ ...prev, stock: e.target.value }))
                                    }
                                    className="w-full sage-glass rounded-2xl px-3.5 py-2.5 text-sm font-extrabold text-[#58782D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#89AF52]"
                                  />
                                </div>

                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <span className="block text-xs font-extrabold text-[#5E7E33]">
                                      значки редкости (необязательно)
                                    </span>
                                    {form.rarities.length > 0 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setForm((prev) => ({ ...prev, rarities: [] }))
                                        }
                                        className="text-[11px] font-extrabold text-[#85A358] hover:text-[#57772C] cursor-pointer"
                                      >
                                        убрать все
                                      </button>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    {RARITY_BADGE_ORDER.map((code) => {
                                      const meta = RARITY_BADGE_META[code];
                                      const active = form.rarities.includes(code);
                                      return (
                                        <button
                                          key={code}
                                          type="button"
                                          aria-pressed={active}
                                          title={meta.label}
                                          onClick={() => toggleRarity(code)}
                                          className={`min-h-[42px] px-2.5 py-1.5 rounded-2xl inline-flex items-center gap-1.5 border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#89AF52] ${
                                            active
                                              ? 'bg-[#E9F5D0] border-[#7EA546] shadow-sm scale-[1.03]'
                                              : 'sage-glass border-white/85 opacity-65 hover:opacity-100'
                                          }`}
                                        >
                                          <img
                                            src={meta.iconSrc}
                                            alt={meta.label}
                                            className="w-7 h-7 object-contain shrink-0"
                                          />
                                          <span
                                            className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-extrabold ${
                                              active
                                                ? 'bg-[#749B3E] text-white'
                                                : 'bg-white/80 text-[#9AB374]'
                                            }`}
                                          >
                                            {active ? <Check className="w-2.5 h-2.5" strokeWidth={3} /> : null}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {formError && (
                            <p className="text-xs sm:text-sm font-extrabold text-[#CF596E]">
                              {formError}
                            </p>
                          )}

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setFormOpen(false);
                                setEditingId(null);
                                setFormError('');
                              }}
                              className="sage-glass sage-glass-hover min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-extrabold text-[#648436] cursor-pointer"
                            >
                              отмена
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="sage-pill-active min-h-[42px] px-5 rounded-full inline-flex items-center gap-1.5 text-white text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-70"
                            >
                              {saving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Check className="w-4 h-4" strokeWidth={2.7} />
                              )}
                              <span>
                                {editingId === null ? 'добавить товар' : 'сохранить изменения'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Products Inventory List */}
                  {products.length === 0 ? (
                    <div className="sage-glass rounded-[24px] p-8 text-center space-y-2">
                      <Package className="w-9 h-9 mx-auto text-[#89AA56]" />
                      <p className="text-base font-extrabold text-[#5D7D32]">
                        товаров пока нет
                      </p>
                      <p className="text-xs font-bold text-[#7F9E52]">
                        нажмите «добавить товар», чтобы выложить первый товар на витрину
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {products.map((product) => {
                        const cartPeople = product.inCartUsersCount ?? 0;
                        const isConfirmingDelete = confirmDeleteId === product.id;

                        return (
                          <div
                            key={product.id}
                            className="sage-outer-rim rounded-[24px] p-[3px]"
                          >
                            <div className="sage-glass rounded-[21px] p-3 flex flex-col justify-between gap-3 h-full">
                              <div className="flex items-start gap-3">
                                {/* Thumbnail */}
                                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-[#ECF5D7] border border-white/90 overflow-hidden shrink-0 flex items-center justify-center">
                                  {product.imageUrl && isSafeImageUrl(product.imageUrl) ? (
                                    <img
                                      src={product.imageUrl}
                                      alt={product.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <CloverIcon className="w-7 h-7 opacity-80" />
                                  )}
                                </div>

                                {/* Details */}
                                <div className="min-w-0 flex-1 space-y-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <h4 className="text-sm sm:text-[15px] font-extrabold text-[#57772C] truncate">
                                      {product.title}
                                    </h4>
                                    {normalizeRarities(product.rarities).length > 0 && (
                                      <div className="flex items-center gap-0.5 shrink-0">
                                        {normalizeRarities(product.rarities).map((code) => (
                                          <img
                                            key={code}
                                            src={RARITY_BADGE_META[code].iconSrc}
                                            alt={RARITY_BADGE_META[code].label}
                                            title={RARITY_BADGE_META[code].label}
                                            className="w-[18px] h-[18px] object-contain"
                                          />
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-extrabold tabular-nums">
                                    {product.priceUah !== null && (
                                      <span className="inline-flex items-center gap-1 text-[#638435]">
                                        <CloverIcon className="w-3.5 h-3.5 shrink-0" />
                                        {product.priceUah} грн
                                      </span>
                                    )}
                                    {product.priceStars !== null && (
                                      <span className="inline-flex items-center gap-1 text-[#9A7A2C]">
                                        <Star
                                          className="w-3.5 h-3.5 fill-[#F6D365] text-[#D8A636] shrink-0"
                                          strokeWidth={2.2}
                                        />
                                        {product.priceStars} зв.
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                    <span
                                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                                        product.stock > 0
                                          ? 'bg-[#E3F0C7] text-[#5B7B30]'
                                          : 'bg-[#FBE2E6] text-[#B94A5E]'
                                      }`}
                                    >
                                      в наличии: {product.stock} шт.
                                    </span>
                                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/85 text-[#668737] inline-flex items-center gap-1">
                                      <Users className="w-3 h-3" />
                                      в корзине у {cartPeople} чел.
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#DCEBC0]/70">
                                <button
                                  type="button"
                                  onClick={() => openEditForm(product)}
                                  className="sage-glass sage-glass-hover min-h-[34px] px-3 rounded-full inline-flex items-center gap-1 text-xs font-extrabold text-[#5E7E33] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>изменить</span>
                                </button>

                                {isConfirmingDelete ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={deletingId === product.id}
                                      onClick={() => handleDelete(product.id)}
                                      className="min-h-[34px] px-3 rounded-full bg-[#DF697F] text-white text-xs font-extrabold cursor-pointer hover:brightness-105 disabled:opacity-70"
                                    >
                                      {deletingId === product.id ? 'удаляем..' : 'да, удалить'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="sage-glass min-h-[34px] px-2.5 rounded-full text-xs font-extrabold text-[#648436] cursor-pointer"
                                    >
                                      нет
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(product.id)}
                                    className="min-h-[34px] px-3 rounded-full bg-white/75 hover:bg-[#FDECEF] text-[#C85A6F] text-xs font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>удалить</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
