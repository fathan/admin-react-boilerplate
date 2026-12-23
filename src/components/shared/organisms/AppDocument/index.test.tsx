import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import AppDocument, { type AppDocumentProps } from ".";

const BASE: AppDocumentProps = {
  title: "Invoice",
  number: "INV-001",
  issuer: { name: "PT Contoh" },
  items: [
    { name: "Kopi", quantity: 2, unit: "kg", price: 100_000 },
    { name: "Teh", quantity: 1, price: 50_000 },
  ],
};
const setup = (props: Partial<AppDocumentProps> = {}) => renderWithProviders(<AppDocument {...BASE} {...props} />);
const headers = () => screen.getAllByRole("columnheader").map((cell) => cell.textContent);

describe("AppDocument", () => {
  it("shows items, adjustments, total, and the amount in words", () => {
    setup({ adjustments: [{ label: "PPN 11%", percent: 11 }], hasAmountInWords: true });

    expect(within(screen.getAllByRole("row")[1]!).getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
      "1", "Kopi", "2 kg", "Rp 100.000", "Rp 200.000",
    ]);
    expect(screen.getByText("PPN 11%").nextSibling).toHaveTextContent("Rp 27.500");
    expect(screen.getByText("Rp 277.500")).toBeInTheDocument();
    expect(screen.getByText("Dua ratus tujuh puluh tujuh ribu lima ratus rupiah")).toBeInTheDocument();
  });

  it("leaves out prices and totals when no item has a price", () => {
    setup({ title: "Surat Jalan", items: [{ name: "Kopi", quantity: 2, unit: "dus" }], hasAmountInWords: true });
    expect(headers()).toEqual(["No", "Deskripsi", "Jumlah"]);
    expect(screen.queryByText("Subtotal")).not.toBeInTheDocument();
    expect(screen.queryByText(/Terbilang/)).not.toBeInTheDocument();
  });

  it("only adds the discount column when it is used", () => {
    const { rerender } = setup();
    expect(headers()).not.toContain("Potongan");
    rerender(<AppDocument {...BASE} items={[{ name: "Kopi", quantity: 1, price: 100_000, discount: 5_000 }]} />);
    expect(headers()).toContain("Potongan");
    expect(screen.getAllByText("Rp 95.000").length).toBeGreaterThan(0);
  });
});
