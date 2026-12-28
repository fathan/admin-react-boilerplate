import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getResponse } from "msw";
import { MemoryRouter } from "react-router-dom";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { posHandlers } from "@/mocks/pos";
import { api } from "@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { EMPTY_DRAFT, usePosStore } from "@/stores/posStore";
import { renderWithProviders } from "@/test/test-utils";
import CmsPosCashier from "./Cashier";
import CmsPosTransactions from "./Transactions";

// jsdom tidak punya canvas 2D
vi.mock("react-chartjs-2", () => ({ Chart: () => <canvas /> }));

const originalMatchMedia = window.matchMedia;

beforeAll(() => {
  api.defaults.adapter = "fetch";
  api.defaults.env = {
    ...api.defaults.env,
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => (await getResponse(posHandlers, new Request(input, init)))!,
  };
  // Keranjang di samping katalog hanya ada di layar lebar
  window.matchMedia = (query) => ({ ...originalMatchMedia(query), matches: query.includes("min-width: 1024px") });
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
});

beforeEach(() => {
  usePosStore.setState({ ...EMPTY_DRAFT, heldOrders: [] });
  useAuthStore.getState().setAuth("mock-token-admin", { id: 2, name: "Admin", email: "admin@example.com", role: "admin" });
});

const renderPage = (page: ReactElement) =>
  renderWithProviders(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>{page}</MemoryRouter>
    </QueryClientProvider>
  );

describe("cashier", () => {
  it("sells a scanned product and shows the change", async () => {
    const user = userEvent.setup();
    renderPage(<CmsPosCashier />);
    await screen.findByRole("button", { name: /Espresso/ });
    const cart = within(screen.getByRole("complementary", { name: "Pesanan" }));
    expect(cart.getByRole("button", { name: "Bayar" })).toBeDisabled();

    // Pemindai mengetik barcode lalu Enter
    await user.type(screen.getByRole("textbox", { name: "Cari produk atau pindai barcode" }), "200000000001{Enter}");
    expect(cart.getByText("Subtotal (1 item)")).toBeInTheDocument();
    expect(cart.getByText("Rp 19.980")).toBeInTheDocument();

    await user.click(cart.getByRole("button", { name: "Bayar" }));
    const payment = within(await screen.findByRole("dialog", { name: "Pembayaran" }));
    await user.click(payment.getByRole("button", { name: "Rp 50.000" }));
    expect(payment.getByText("Rp 30.020")).toBeInTheDocument();
    await user.click(payment.getByRole("button", { name: "Selesaikan pembayaran" }));

    const success = within(await screen.findByRole("dialog", { name: "Transaksi berhasil" }));
    expect(success.getByText("Rp 30.020")).toBeInTheDocument();
    expect(success.getByText("Kopi Senja")).toBeInTheDocument();
    expect(usePosStore.getState().items).toEqual([]);
  });

  it("adds options and splits the payment", async () => {
    const user = userEvent.setup();
    renderPage(<CmsPosCashier />);

    await user.click(await screen.findByRole("button", { name: /Caffe Latte/ }));
    const options = within(await screen.findByRole("dialog", { name: /Caffe Latte/ }));
    await user.click(options.getByRole("radio", { name: /Large/ }));
    await user.click(options.getByRole("checkbox", { name: /Boba/ }));
    await user.click(options.getByRole("button", { name: /Tambah · Rp 39.000/ }));
    expect(await screen.findByText("Large, Dingin, Gula normal, Boba")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Bayar" }));
    const payment = within(await screen.findByRole("dialog", { name: "Pembayaran" }));
    await user.click(payment.getByRole("button", { name: "QRIS" }));
    const amount = payment.getByRole("textbox", { name: "Jumlah dibayar" });
    await user.clear(amount);
    await user.type(amount, "20000");
    await user.click(payment.getByRole("button", { name: /Tambah pembayaran/ }));
    expect(payment.getByText("Sisa tagihan")).toBeInTheDocument();
    await user.click(payment.getByRole("button", { name: "Tunai" }));
    await user.click(payment.getByRole("button", { name: "Uang pas" }));
    await user.click(payment.getByRole("button", { name: "Selesaikan pembayaran" }));

    expect(await screen.findByRole("dialog", { name: "Transaksi berhasil" })).toBeInTheDocument();
  });

  it("applies a voucher and explains a wrong code", async () => {
    const user = userEvent.setup();
    usePosStore.getState().addItem({ productId: 1, choiceIds: [], note: "", quantity: 2 });
    renderPage(<CmsPosCashier />);
    await screen.findByText("Subtotal (2 item)");

    await user.click(screen.getByRole("button", { name: "Tambah diskon atau voucher" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Diskon" }));
    const code = dialog.getByRole("textbox", { name: "Kode voucher" });
    await user.type(code, "salah");
    await user.click(dialog.getByRole("button", { name: "Pakai diskon" }));
    expect(await dialog.findByText("Kode voucher tidak ditemukan.")).toBeInTheDocument();

    await user.clear(code);
    await user.type(code, "senja10");
    await user.click(dialog.getByRole("button", { name: "Pakai diskon" }));
    expect(await screen.findByText("-Rp 3.600")).toBeInTheDocument();
  });

  it("holds an order with a shortcut and resumes it", async () => {
    const user = userEvent.setup();
    usePosStore.getState().addItem({ productId: 1, choiceIds: [], note: "", quantity: 2 });
    renderPage(<CmsPosCashier />);
    await screen.findByText("Subtotal (2 item)");

    await user.keyboard("{F8}");
    await user.type(await screen.findByRole("textbox", { name: "Nama atau keterangan" }), "Budi{Enter}");
    expect(await screen.findByText("Belum ada pesanan")).toBeInTheDocument();

    await user.click(await screen.findByRole("button", { name: "Pesanan ditahan (1)" }));
    await user.click(await screen.findByRole("button", { name: "Lanjutkan pesanan Budi" }));
    expect(await screen.findByText("Subtotal (2 item)")).toBeInTheDocument();
  });
});

describe("transactions", () => {
  it("shows the summary and refunds an order with a reason", async () => {
    const user = userEvent.setup();
    usePosStore.getState().clearDraft();
    renderPage(<CmsPosTransactions />);
    expect(await screen.findByText("Omzet hari ini")).toBeInTheDocument();

    const row = (await screen.findAllByRole("row")).find((item) => within(item).queryByText("Lunas"))!;
    const number = within(row).getByText(/^TRX-/).textContent!;
    await user.click(within(row).getByRole("button", { name: "Detail" }));

    const dialog = within(await screen.findByRole("dialog", { name: number }));
    await user.click(dialog.getByRole("button", { name: "Refund" }));
    expect(dialog.getByRole("button", { name: "Kembalikan dana" })).toBeDisabled();
    await user.type(dialog.getByRole("textbox", { name: /Alasan/ }), "Salah pesan");
    await user.click(dialog.getByRole("button", { name: "Kembalikan dana" }));

    await waitFor(() => expect(screen.queryByRole("dialog", { name: number })).not.toBeInTheDocument());
    await waitFor(() => {
      const refunded = screen.getAllByRole("row").find((item) => within(item).queryByText(number))!;
      expect(within(refunded).getByText("Dikembalikan")).toBeInTheDocument();
    });
  });
});
