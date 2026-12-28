import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { CreatePosOrderPayload, PosOrder, PosProduct, PosSummary } from "@/types/pos.types";
import { API_URL, TOKEN_PREFIX } from "./helpers";
import { posHandlers } from "./pos";

const server = setupServer(...posHandlers);

const call = async <T>(path: string, body?: object, role = "admin") => {
  const response = await fetch(`${API_URL}/cms/pos${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${TOKEN_PREFIX}${role}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const { data, message } = await response.json();
  return { status: response.status, data: data as T, message: message as string };
};

const findProduct = async (name: string) =>
  (await call<PosProduct[]>("/products")).data.find((product) => product.name === name)!;

const createPayload = (productId: number, changes: Partial<CreatePosOrderPayload> = {}): CreatePosOrderPayload => ({
  items: [{ product_id: productId, choice_ids: [], note: "", quantity: 2 }],
  customer_id: null,
  order_type: "takeaway",
  table_number: "",
  discount: null,
  payments: [{ method: "cash", amount: 100_000 }],
  ...changes,
});

describe("mock POS API", () => {
  beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
  afterAll(() => server.close());

  it("sells, lowers the stock, and returns it after a refund", async () => {
    const espresso = await findProduct("Espresso");
    const { status, data: order } = await call<PosOrder>("/orders", createPayload(espresso.id));

    expect(status).toBe(201);
    expect(order).toMatchObject({ subtotal: 36_000, tax: 3_960, total: 39_960, change: 60_040, payment_method: "cash" });
    expect((await findProduct("Espresso")).stock).toBe(espresso.stock - 2);

    const refund = await call<PosOrder>(`/orders/${order.id}/refund`, { reason: "Salah pesan" });
    expect(refund.data).toMatchObject({ status: "refunded", refund_reason: "Salah pesan" });
    expect((await findProduct("Espresso")).stock).toBe(espresso.stock);
    expect((await call(`/orders/${order.id}/refund`, { reason: "Lagi" })).status).toBe(422);
  });

  it("refuses more than the stock, and payments that do not add up", async () => {
    const soldOut = await findProduct("Jus Alpukat");
    expect((await call("/orders", createPayload(soldOut.id))).message).toBe("Stok Jus Alpukat tinggal 0.");

    const { id } = await findProduct("Espresso");
    expect((await call("/orders", createPayload(id, { payments: [{ method: "cash", amount: 1000 }] }))).status).toBe(422);
    expect((await call("/orders", createPayload(id, { payments: [{ method: "qris", amount: 90_000 }] }))).status).toBe(422);
  });

  it("takes the voucher rules from the server and accepts split payments", async () => {
    const { id } = await findProduct("Espresso");
    const { data } = await call<PosOrder>(
      "/orders",
      createPayload(id, {
        discount: { type: "percent", value: 90, voucher_code: "SENJA10" },
        payments: [{ method: "qris", amount: 20_000 }, { method: "cash", amount: 20_000 }],
      })
    );
    expect(data).toMatchObject({ discount_amount: 3_600, payment_method: "split" });
  });

  it("summarises seven days and checks permissions", async () => {
    const { data } = await call<PosSummary>("/orders/summary");
    expect(data.daily).toHaveLength(7);
    expect(data.revenue).toBeGreaterThan(0);
    expect(data.top_products).toHaveLength(5);

    expect((await call("/orders/summary", undefined, "viewer")).status).toBe(403);
  });
});
