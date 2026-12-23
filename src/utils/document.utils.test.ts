import { describe, expect, it } from "vitest";

import { getDocumentTotals, getItemTotal } from "./document.utils";

describe("document totals", () => {
  it("applies adjustments in order", () => {
    const totals = getDocumentTotals(
      [{ name: "Kopi", quantity: 2, price: 100_000 }, { name: "Teh", quantity: 1, price: 50_000, discount: 10_000 }],
      [{ label: "Diskon 10%", percent: -10 }, { label: "Ongkir", amount: 20_000 }, { label: "PPN 11%", percent: 11 }]
    );
    expect(totals.subtotal).toBe(240_000);
    expect(totals.adjustments.map(({ value }) => value)).toEqual([-24_000, 20_000, 25_960]);
    expect(totals.total).toBe(261_960);
  });

  it("rounds every step, so the printed numbers add up", () => {
    const { subtotal, adjustments, total } = getDocumentTotals(
      [{ name: "Gula", quantity: 1.333, price: 14_999 }],
      [{ label: "PPN", percent: 11 }]
    );
    expect(Number.isInteger(subtotal)).toBe(true);
    expect(subtotal + adjustments[0]!.value).toBe(total);
  });

  it("copes with no items and items without a price", () => {
    expect(getDocumentTotals([]).total).toBe(0);
    expect(getItemTotal({ name: "Dus", quantity: 3 })).toBe(0);
  });
});
