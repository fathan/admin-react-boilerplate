import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UITable, { type UITableColumn, type UITableProps } from ".";

type Item = { id: number; name: string; city: string | null; total: number };

const data: Item[] = [
  { id: 1, name: "Rani", city: "Solo", total: 10 },
  { id: 2, name: "Dimas", city: null, total: 0 },
  { id: 3, name: "Tika", city: "Solo", total: 5 },
];
const columns: UITableColumn<Item>[] = [
  { key: "name", header: "Nama", footer: "Total" },
  { key: "city", header: "Kota" },
  { key: "total", header: "Jumlah", align: "right", footer: (rows) => rows.reduce((sum, row) => sum + row.total, 0) },
];

const setup = (props: Partial<UITableProps<Item>> = {}) =>
  renderWithProviders(<UITable caption="Pesanan" columns={columns} data={data} rowKey="id" {...props} />);
const rowTexts = () => screen.getAllByRole("row").map((row) => row.textContent);

describe("UITable", () => {
  it("shows values, a dash for empty ones, zero as zero, and the footer", () => {
    setup();

    expect(screen.getByRole("table", { name: "Pesanan" })).toBeInTheDocument();
    expect(rowTexts()).toEqual(["NamaKotaJumlah", "RaniSolo10", "Dimas-0", "TikaSolo5", "Total15"]);
  });

  it("renders custom cells", async () => {
    const onEdit = vi.fn();
    setup({
      columns: [
        ...columns,
        { key: "actions", header: "Aksi", cell: (row) => <button onClick={() => onEdit(row.id)}>Edit {row.name}</button> },
      ],
    });

    await userEvent.click(screen.getByRole("button", { name: "Edit Tika" }));
    expect(onEdit).toHaveBeenCalledWith(3);
  });

  it("groups rows in order of first appearance", () => {
    setup({ groupBy: (row) => row.city ?? "Tanpa kota" });

    expect(rowTexts()).toEqual([
      "NamaKotaJumlah", "Solo", "RaniSolo10", "TikaSolo5", "Tanpa kota", "Dimas-0", "Total15",
    ]);
  });

  it("shows an empty message without a footer", () => {
    setup({ data: [] });

    expect(screen.getByText("Belum ada data")).toBeInTheDocument();
    expect(screen.queryByText("Total")).not.toBeInTheDocument();
  });

  it("shows loading instead of data", () => {
    setup({ isLoading: true });

    expect(screen.getByRole("status")).toHaveTextContent("Memuat Pesanan");
    expect(screen.queryByText("Rani")).not.toBeInTheDocument();
  });

  it("shows a failure with a retry instead of an empty message", async () => {
    const onRetry = vi.fn();
    setup({ data: [], error: new Error("gagal"), onRetry });

    expect(screen.queryByText("Belum ada data")).not.toBeInTheDocument();
    await userEvent.click(within(screen.getByRole("table")).getByRole("button"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
