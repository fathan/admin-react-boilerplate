import { POS_CONFIG } from "@/config/pos";
import type {
  PosCategory,
  PosDiscount,
  PosOrderStatus,
  PosOrderType,
  PosPayment,
  PosPaymentMethod,
  PosProduct,
} from "@/types/pos.types";

export const CATEGORY_LABELS: Record<PosCategory, string> = {
  coffee: "Kopi",
  "non-coffee": "Non-kopi",
  food: "Makanan",
  snack: "Camilan",
  dessert: "Dessert",
  merchandise: "Merchandise",
};

export const PAYMENT_LABELS: Record<PosPaymentMethod | "split", string> = {
  cash: "Tunai",
  qris: "QRIS",
  card: "Kartu",
  transfer: "Transfer",
  split: "Gabungan",
};

export const ORDER_TYPE_LABELS: Record<PosOrderType, string> = {
  "dine-in": "Makan di tempat",
  takeaway: "Bawa pulang",
  delivery: "Diantar",
};

export const STATUS_LABELS: Record<PosOrderStatus, string> = { paid: "Lunas", refunded: "Dikembalikan" };

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

/** Pilihan bawaan: yang pertama dari setiap kelompok yang wajib. */
export const getDefaultChoiceIds = ({ options }: Pick<PosProduct, "options">) =>
  options.flatMap(({ is_multiple, choices }) => (is_multiple || !choices[0] ? [] : [choices[0].id]));

export const getSelectedChoices = ({ options }: Pick<PosProduct, "options">, choiceIds: string[]) =>
  options.flatMap(({ choices }) => choices.filter(({ id }) => choiceIds.includes(id)));

export const getUnitPrice = (product: Pick<PosProduct, "price" | "options">, choiceIds: string[]) =>
  getSelectedChoices(product, choiceIds).reduce((sum, { price }) => sum + price, product.price);

/** Item dengan produk, pilihan, dan catatan yang sama digabung menjadi satu baris. */
export const getItemKey = (productId: number, choiceIds: string[], note: string) =>
  [productId, [...choiceIds].sort().join("+"), note.trim()].join("|");

export const getDiscountAmount = (subtotal: number, discount: PosDiscount | null) => {
  if (!discount || subtotal < (discount.min_subtotal ?? 0)) return 0;
  const amount = discount.type === "percent" ? Math.round((subtotal * discount.value) / 100) : discount.value;
  return Math.max(0, Math.min(amount, discount.max_amount ?? Infinity, subtotal));
};

export const getDiscountLabel = ({ type, value, voucher_code }: PosDiscount) => {
  const name = voucher_code ? `Voucher ${voucher_code}` : "Diskon";
  return type === "percent" ? `${name} ${value}%` : name;
};

/** Dipakai di layar kasir dan di API tiruan, supaya hasilnya selalu sama. */
export const getOrderTotals = (items: { unitPrice: number; quantity: number }[], discount: PosDiscount | null) => {
  const subtotal = items.reduce((sum, { unitPrice, quantity }) => sum + unitPrice * quantity, 0);
  const discountAmount = getDiscountAmount(subtotal, discount);
  const tax = Math.round(((subtotal - discountAmount) * POS_CONFIG.taxPercent) / 100);

  return {
    subtotal,
    discountAmount,
    tax,
    total: subtotal - discountAmount + tax,
    itemCount: items.reduce((sum, { quantity }) => sum + quantity, 0),
  };
};

export const getPaidAmount = (payments: PosPayment[]) => payments.reduce((sum, { amount }) => sum + amount, 0);

/** Uang pas dan pecahan terdekat di atasnya, mis. 47.000 → 47.000, 50.000, 100.000. */
export const getCashSuggestions = (due: number) => {
  if (due <= 0) return [];
  const rounded = [10_000, 20_000, 50_000, 100_000].map((note) => Math.ceil(due / note) * note);
  return [...new Set([due, ...rounded])].sort((a, b) => a - b).slice(0, 4);
};

export const getEarnedPoints = (total: number) => Math.floor(total / POS_CONFIG.amountPerPoint);
