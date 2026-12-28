import { format, isSameDay, subDays } from "date-fns";
import { http } from "msw";

import type {
  CreatePosOrderPayload,
  PosOrder,
  PosOrderItem,
  PosOrderType,
  PosPayment,
  PosPaymentMethod,
  PosProduct,
  PosSummary,
} from "@/types/pos.types";
import {
  getDefaultChoiceIds,
  getDiscountLabel,
  getEarnedPoints,
  getOrderTotals,
  getPaidAmount,
  getSelectedChoices,
  getUnitPrice,
} from "@/utils/pos.utils";
import { MOCK_ACCOUNTS } from "./accounts";
import { API_URL, failure, paginate, success, TOKEN_PREFIX, withSession } from "./helpers";
import { createCustomerSamples, createProductSamples, VOUCHERS } from "./posData";

const URL_BASE = `${API_URL}/cms/pos`;
const METHODS: PosPaymentMethod[] = ["cash", "qris", "card", "transfer", "qris", "cash"];
const TYPES: PosOrderType[] = ["dine-in", "takeaway", "dine-in", "delivery"];

const createNumber = (date: Date, sequence: number) => `TRX-${format(date, "yyMMdd")}-${String(sequence).padStart(3, "0")}`;

const toOrderItem = (product: PosProduct, choiceIds: string[], quantity: number, note = ""): PosOrderItem => ({
  product_id: product.id,
  name: product.name,
  emoji: product.emoji,
  choices: getSelectedChoices(product, choiceIds).map(({ name }) => name),
  note,
  quantity,
  unit_price: getUnitPrice(product, choiceIds),
});

/** Penjualan tujuh hari terakhir, supaya riwayat dan grafiknya langsung berisi. Yang terbaru lebih dulu. */
const createOrderSamples = (products: PosProduct[]): PosOrder[] => {
  const now = new Date();
  const customers = createCustomerSamples();

  const orders = Array.from({ length: 7 }, (_, index) => 6 - index).flatMap((daysAgo) => {
    const count = 7 + ((daysAgo * 3) % 5);

    return Array.from({ length: count }, (_, index) => {
      const seed = daysAgo * 13 + index * 7;
      const date = subDays(now, daysAgo);
      // Hari ini mundur dari sekarang, supaya tidak ada transaksi di masa depan
      if (daysAgo === 0) date.setMinutes(date.getMinutes() - (count - index) * 17);
      else date.setHours(9 + index, (seed * 11) % 60, 0, 0);

      const items = Array.from({ length: 1 + (seed % 3) }, (_, line) => {
        const product = products[(seed * 5 + line * 9) % products.length]!;
        return toOrderItem(product, getDefaultChoiceIds(product), 1 + ((seed + line) % 2));
      });
      const totals = getOrderTotals(items.map((item) => ({ unitPrice: item.unit_price, quantity: item.quantity })), null);
      const method = METHODS[seed % METHODS.length]!;
      const received = method === "cash" ? Math.ceil(totals.total / 50_000) * 50_000 : totals.total;
      const customer = seed % 3 === 0 ? customers[seed % customers.length] : undefined;
      const orderType = TYPES[seed % TYPES.length]!;
      const isRefunded = seed % 17 === 5;

      return {
        number: createNumber(date, index + 1),
        status: isRefunded ? ("refunded" as const) : ("paid" as const),
        created_at: date.toISOString(),
        cashier: MOCK_ACCOUNTS[seed % 2]!.name,
        customer_name: customer?.name ?? null,
        order_type: orderType,
        table_number: orderType === "dine-in" ? String(1 + (seed % 12)) : "",
        items,
        item_count: totals.itemCount,
        subtotal: totals.subtotal,
        discount_label: "",
        discount_amount: 0,
        tax: totals.tax,
        total: totals.total,
        payments: [{ method, amount: received }],
        payment_method: method,
        change: received - totals.total,
        points_earned: customer ? getEarnedPoints(totals.total) : 0,
        refund_reason: isRefunded ? "Pesanan salah dibuat" : null,
      };
    });
  });

  return orders.map((order, index) => ({ id: index + 1, ...order })).reverse();
};

let products = createProductSamples();
let customers = createCustomerSamples();
let orders = createOrderSamples(products);

const changeStock = (items: Pick<PosOrderItem, "product_id" | "quantity">[], direction: 1 | -1) => {
  products = products.map((product) => {
    const quantity = items.filter((item) => item.product_id === product.id).reduce((sum, item) => sum + item.quantity, 0);
    return quantity ? { ...product, stock: product.stock + direction * quantity } : product;
  });
};

const getSummary = (): PosSummary => {
  const now = new Date();
  const paid = orders.filter(({ status }) => status === "paid");
  const getDay = (daysAgo: number) => paid.filter((order) => isSameDay(new Date(order.created_at), subDays(now, daysAgo)));
  const sum = (list: PosOrder[]) => list.reduce((total, order) => total + order.total, 0);

  const today = getDay(0);
  const revenue = sum(today);
  const yesterday = sum(getDay(1));

  const sold = new Map<string, { name: string; emoji: string; quantity: number }>();
  for (const { name, emoji, quantity } of paid.flatMap(({ items }) => items)) {
    sold.set(name, { name, emoji, quantity: (sold.get(name)?.quantity ?? 0) + quantity });
  }

  return {
    revenue,
    revenue_change: yesterday ? Math.round(((revenue - yesterday) / yesterday) * 100) : null,
    order_count: today.length,
    average: today.length ? Math.round(revenue / today.length) : 0,
    item_count: today.reduce((total, order) => total + order.item_count, 0),
    daily: Array.from({ length: 7 }, (_, index) => ({
      date: format(subDays(now, 6 - index), "yyyy-MM-dd"),
      total: sum(getDay(6 - index)),
    })),
    top_products: [...sold.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
  };
};

const createOrder = (payload: CreatePosOrderPayload, cashier: string) => {
  const { items: requested, payments, order_type, table_number } = payload;
  if (!requested.length) return failure(422, "Pesanan masih kosong.");

  const items: PosOrderItem[] = [];
  for (const { product_id, choice_ids, note, quantity } of requested) {
    const product = products.find(({ id }) => id === product_id);
    if (!product || quantity < 1) return failure(422, "Ada produk yang tidak tersedia lagi.");

    const ordered = requested.filter((item) => item.product_id === product_id).reduce((sum, item) => sum + item.quantity, 0);
    if (ordered > product.stock) return failure(422, `Stok ${product.name} tinggal ${product.stock}.`);
    items.push(toOrderItem(product, choice_ids, quantity, note));
  }

  // Aturan voucher selalu diambil dari server, bukan dari browser
  const voucher = VOUCHERS.find(({ voucher_code }) => voucher_code === payload.discount?.voucher_code);
  if (payload.discount?.voucher_code && !voucher) return failure(422, "Voucher tidak berlaku.");
  const discount = voucher ?? payload.discount;

  const totals = getOrderTotals(items.map((item) => ({ unitPrice: item.unit_price, quantity: item.quantity })), discount);
  const nonCash = getPaidAmount(payments.filter(({ method }) => method !== "cash"));
  const paid = getPaidAmount(payments);
  if (paid < totals.total) return failure(422, "Pembayaran belum cukup.");
  if (nonCash > totals.total) return failure(422, "Pembayaran non-tunai melebihi total.");

  const now = new Date();
  const customer = customers.find(({ id }) => id === payload.customer_id);
  const points = customer ? getEarnedPoints(totals.total) : 0;
  const methods = new Set<PosPaymentMethod>(payments.map(({ method }: PosPayment) => method));

  const order: PosOrder = {
    id: Math.max(0, ...orders.map(({ id }) => id)) + 1,
    number: createNumber(now, orders.filter(({ created_at }) => isSameDay(new Date(created_at), now)).length + 1),
    status: "paid",
    created_at: now.toISOString(),
    cashier,
    customer_name: customer?.name ?? null,
    order_type,
    table_number: order_type === "dine-in" ? table_number : "",
    items,
    item_count: totals.itemCount,
    subtotal: totals.subtotal,
    discount_label: discount && totals.discountAmount ? getDiscountLabel(discount) : "",
    discount_amount: totals.discountAmount,
    tax: totals.tax,
    total: totals.total,
    payments,
    payment_method: methods.size > 1 ? "split" : ([...methods][0] ?? "cash"),
    change: paid - totals.total,
    points_earned: points,
    refund_reason: null,
  };

  orders = [order, ...orders];
  changeStock(items, -1);
  customers = customers.map((item) => (item.id === customer?.id ? { ...item, points: item.points + points } : item));
  return success(order, "Transaksi berhasil", 201);
};

/** API tiruan kasir. Stok dan transaksi kembali ke data awal saat halaman di-refresh. */
export const posHandlers = [
  http.get(`${URL_BASE}/products`, withSession(() => success(products), ["pos.create"])),
  http.get(`${URL_BASE}/customers`, withSession(() => success(customers), ["pos.create"])),

  http.get(
    `${URL_BASE}/vouchers/:code`,
    withSession(({ params }) => {
      const voucher = VOUCHERS.find(({ voucher_code }) => voucher_code === String(params["code"]).toUpperCase());
      return voucher ? success(voucher) : failure(404, "Kode voucher tidak ditemukan.");
    }, ["pos.create"])
  ),

  http.get(`${URL_BASE}/orders/summary`, withSession(() => success(getSummary()), ["pos.view"])),
  http.get(
    `${URL_BASE}/orders`,
    withSession(({ request }) => success(paginate(request, orders, ["number", "customer_name", "cashier"])), ["pos.view"])
  ),

  http.post(
    `${URL_BASE}/orders`,
    withSession(async ({ request }) => {
      const role = request.headers.get("Authorization")?.replace(`Bearer ${TOKEN_PREFIX}`, "");
      const cashier = MOCK_ACCOUNTS.find((account) => account.role === role)?.name ?? "Kasir";
      return createOrder((await request.json()) as CreatePosOrderPayload, cashier);
    }, ["pos.create"])
  ),

  http.post(
    `${URL_BASE}/orders/:id/refund`,
    withSession(async ({ params, request }) => {
      const order = orders.find(({ id }) => id === Number(params["id"]));
      if (!order) return failure(404, "Transaksi tidak ditemukan.");
      if (order.status === "refunded") return failure(422, "Transaksi ini sudah dikembalikan.");

      const { reason } = (await request.json()) as { reason: string };
      const refunded: PosOrder = { ...order, status: "refunded", refund_reason: reason };
      orders = orders.map((item) => (item.id === order.id ? refunded : item));
      changeStock(order.items, 1);
      customers = customers.map((item) =>
        item.name === order.customer_name ? { ...item, points: Math.max(0, item.points - order.points_earned) } : item
      );
      return success(refunded, "Transaksi dikembalikan");
    }, ["pos.update"])
  ),
];
