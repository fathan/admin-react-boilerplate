import { screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";

import AppReceipt from ".";

const row = (label: string) => screen.getByText(label).parentElement;

it("works out the total and the change", () => {
  const items = [{ name: "Kopi Susu", quantity: 2, price: 18_000, discount: 1_000 }];
  const { rerender } = renderWithProviders(
    <AppReceipt store={{ name: "Kedai" }} number="1" items={items} payment={{ method: "Tunai", amount: 50_000 }} />
  );
  expect(row("2 x 18.000")).toHaveTextContent("36.000");
  expect(row("TOTAL")).toHaveTextContent("Rp 35.000");
  expect(row("Kembali")).toHaveTextContent("15.000");

  rerender(<AppReceipt store={{ name: "Kedai" }} number="1" items={items} payment={{ method: "QRIS", amount: 35_000 }} />);
  expect(screen.queryByText("Kembali")).not.toBeInTheDocument();
});
