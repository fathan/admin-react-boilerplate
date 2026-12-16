import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIPdfPreview from ".";

const frame = () => screen.queryByTitle<HTMLIFrameElement>("Pratinjau PDF");

const setPdfViewer = (isEnabled: boolean | undefined) =>
  Object.defineProperty(navigator, "pdfViewerEnabled", { value: isEnabled, configurable: true });

describe("UIPdfPreview", () => {
  beforeEach(() => {
    setPdfViewer(true);
    URL.createObjectURL = vi.fn(() => "blob:http://localhost/pdf");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => setPdfViewer(undefined));

  it("shows a PDF from a URL in the browser viewer", () => {
    renderWithProviders(<UIPdfPreview src="/files/laporan.pdf" />);

    expect(frame()).toHaveAttribute("src", "/files/laporan.pdf");
  });

  it("passes the page and toolbar options to the viewer", () => {
    renderWithProviders(<UIPdfPreview src="/files/laporan.pdf#lama" page={3} showToolbar={false} />);

    expect(frame()).toHaveAttribute("src", "/files/laporan.pdf#page=3&toolbar=0&navpanes=0");
  });

  it("shows a File as PDF no matter its type, and releases it afterwards", () => {
    const file = new File(["<script>alert(1)</script>"], "jahat.pdf", { type: "text/html" });
    const { unmount } = renderWithProviders(<UIPdfPreview src={file} />);

    expect(frame()).toHaveAttribute("src", "blob:http://localhost/pdf");
    expect(vi.mocked(URL.createObjectURL).mock.calls[0]![0]).toMatchObject({ type: "application/pdf" });

    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:http://localhost/pdf");
  });

  it("refuses URLs that could run a script", () => {
    renderWithProviders(<UIPdfPreview src="javascript:alert(1)" />);

    expect(frame()).not.toBeInTheDocument();
    expect(screen.getByText("Alamat PDF tidak valid")).toBeInTheDocument();
  });

  it("offers a download when the browser has no PDF viewer", () => {
    setPdfViewer(false);
    renderWithProviders(<UIPdfPreview src="/files/laporan.pdf?v=2" />);

    expect(frame()).not.toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Unduh PDF" });
    expect(link).toHaveAttribute("href", "/files/laporan.pdf?v=2");
    expect(link).toHaveAttribute("download", "laporan.pdf");
  });

  it("shows the loading, error, and empty states", async () => {
    const onRetry = vi.fn();
    const { unmount } = renderWithProviders(<UIPdfPreview isLoading />);
    expect(screen.getByText("Memuat PDF...")).toBeInTheDocument();
    unmount();

    const failed = renderWithProviders(
      <UIPdfPreview error={{ message: "Dokumen tidak ditemukan", status: 404 }} onRetry={onRetry} />
    );
    expect(screen.getByText("Dokumen tidak ditemukan")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();
    failed.unmount();

    renderWithProviders(<UIPdfPreview />);
    expect(screen.getByText("Belum ada PDF")).toBeInTheDocument();
  });
});
