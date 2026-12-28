export type PosCategory = "coffee" | "non-coffee" | "food" | "snack" | "dessert" | "merchandise";
export type PosPaymentMethod = "cash" | "qris" | "card" | "transfer";
export type PosOrderType = "dine-in" | "takeaway" | "delivery";
export type PosOrderStatus = "paid" | "refunded";

export interface PosChoice {
  /** Unik di dalam satu produk. */
  id: string;
  name: string;
  /** Tambahan harga. */
  price: number;
}

export interface PosOptionGroup {
  id: string;
  name: string;
  /** `false`: wajib pilih satu, dan pilihan pertama menjadi bawaan. */
  is_multiple: boolean;
  choices: PosChoice[];
}

export interface PosProduct {
  id: number;
  sku: string;
  barcode: string;
  name: string;
  category: PosCategory;
  price: number;
  stock: number;
  /** Pengganti foto produk. */
  emoji: string;
  options: PosOptionGroup[];
}

export interface PosCustomer {
  id: number;
  name: string;
  phone: string;
  points: number;
}

export interface PosDiscount {
  type: "percent" | "amount";
  value: number;
  /** Kosong berarti diskon manual dari kasir. */
  voucher_code?: string;
  min_subtotal?: number;
  max_amount?: number;
}

export interface PosVoucher extends PosDiscount {
  voucher_code: string;
  description: string;
}

export interface PosPayment {
  method: PosPaymentMethod;
  amount: number;
}

export interface PosOrderItem {
  product_id: number;
  name: string;
  emoji: string;
  /** Nama pilihan, mis. `["Large", "Boba"]`. */
  choices: string[];
  note: string;
  quantity: number;
  unit_price: number;
}

export interface PosOrder {
  id: number;
  number: string;
  status: PosOrderStatus;
  created_at: string;
  cashier: string;
  customer_name: string | null;
  order_type: PosOrderType;
  table_number: string;
  items: PosOrderItem[];
  item_count: number;
  subtotal: number;
  discount_label: string;
  discount_amount: number;
  tax: number;
  total: number;
  payments: PosPayment[];
  /** Untuk filter. `split` jika dibayar dengan lebih dari satu cara. */
  payment_method: PosPaymentMethod | "split";
  change: number;
  points_earned: number;
  refund_reason: string | null;
}

export interface CreatePosOrderPayload {
  items: { product_id: number; choice_ids: string[]; note: string; quantity: number }[];
  customer_id: number | null;
  order_type: PosOrderType;
  table_number: string;
  discount: PosDiscount | null;
  payments: PosPayment[];
}

export interface PosSummary {
  revenue: number;
  /** Perubahan omzet dari kemarin, dalam persen. `null` jika kemarin tidak ada penjualan. */
  revenue_change: number | null;
  order_count: number;
  average: number;
  item_count: number;
  /** Tujuh hari terakhir, dari yang terlama. */
  daily: { date: string; total: number }[];
  top_products: { name: string; emoji: string; quantity: number }[];
}
