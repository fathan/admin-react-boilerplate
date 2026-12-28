import { describe, expect, it } from "vitest";

import type { PosOptionGroup } from "@/types/pos.types";
import { getCashSuggestions, getDefaultChoiceIds, getDiscountAmount, getItemKey, getOrderTotals, getUnitPrice } from "./pos.utils";

const options: PosOptionGroup[] = [
  { id: "size", name: "Ukuran", is_multiple: false, choices: [{ id: "r", name: "Regular", price: 0 }, { id: "l", name: "Large", price: 6000 }] },
  { id: "top", name: "Tambahan", is_multiple: true, choices: [{ id: "b", name: "Boba", price: 5000 }] },
];

describe("product options", () => {
  it("preselects only the required groups", () => {
    expect(getDefaultChoiceIds({ options })).toEqual(["r"]);
  });

  it("adds the price of every choice", () => {
    expect(getUnitPrice({ price: 25000, options }, ["l", "b"])).toBe(36000);
  });

  it("treats the same choices in another order as one item", () => {
    expect(getItemKey(1, ["l", "b"], "")).toBe(getItemKey(1, ["b", "l"], " "));
    expect(getItemKey(1, ["l"], "")).not.toBe(getItemKey(1, ["l"], "tanpa es"));
  });
});

describe("getDiscountAmount", () => {
  it("limits the discount to its maximum and to the subtotal", () => {
    expect(getDiscountAmount(400_000, { type: "percent", value: 10, max_amount: 25_000 })).toBe(25_000);
    expect(getDiscountAmount(10_000, { type: "amount", value: 20_000 })).toBe(10_000);
  });

  it("waits for the minimum spend", () => {
    const voucher = { type: "amount" as const, value: 20_000, min_subtotal: 100_000 };
    expect(getDiscountAmount(99_999, voucher)).toBe(0);
    expect(getDiscountAmount(100_000, voucher)).toBe(20_000);
  });
});

describe("getOrderTotals", () => {
  it("charges tax after the discount", () => {
    expect(getOrderTotals([{ unitPrice: 25_000, quantity: 2 }, { unitPrice: 50_000, quantity: 1 }], { type: "percent", value: 10 })).toEqual({
      subtotal: 100_000,
      discountAmount: 10_000,
      tax: 9_900,
      total: 99_900,
      itemCount: 3,
    });
  });
});

describe("getCashSuggestions", () => {
  it("offers the exact amount and the notes above it", () => {
    expect(getCashSuggestions(47_000)).toEqual([47_000, 50_000, 60_000, 100_000]);
    expect(getCashSuggestions(100_000)).toEqual([100_000]);
    expect(getCashSuggestions(0)).toEqual([]);
  });
});
