import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIDiffViewer from ".";

describe("UIDiffViewer", () => {
  it("shows changed fields with labels and formatters", () => {
    renderWithProviders(
      <UIDiffViewer
        before={{ name: "Paket", price: 10, updated_at: "a" }}
        after={{ name: "Paket", price: 20, updated_at: "b" }}
        labels={{ price: "Harga" }}
        formatters={{ price: (value) => `Rp${String(value)}` }}
        ignoreKeys={["updated_at"]}
      />
    );

    const rows = screen.getAllByRole("row").slice(1);
    expect(rows).toHaveLength(1);
    expect(within(rows[0] as HTMLElement).getByText("Harga")).toBeInTheDocument();
    expect(screen.getByText("Rp10").tagName).toBe("DEL");
    expect(screen.getByText("Rp20").tagName).toBe("INS");
  });

  it("marks a missing side as empty", () => {
    renderWithProviders(<UIDiffViewer before={null} after={{ name: "Rani" }} />);
    expect(screen.getByText("(kosong)")).toBeInTheDocument();
    expect(screen.getByText("Ditambah")).toBeInTheDocument();
  });

  it("says so when nothing changed", () => {
    renderWithProviders(<UIDiffViewer before={{ a: 1 }} after={{ a: 1 }} />);
    expect(screen.getByText("Tidak ada perubahan")).toBeInTheDocument();
  });
});
