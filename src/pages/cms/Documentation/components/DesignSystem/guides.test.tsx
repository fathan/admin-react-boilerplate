import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import Accessibility from "./Accessibility";
import ComponentGuidelines from "./ComponentGuidelines";
import Content from "./Content";
import DataVisualization from "./DataVisualization";
import Iconography from "./Iconography";
import Patterns from "./Patterns";
import Theming from "./Theming";

// jsdom tidak punya canvas
vi.mock("react-chartjs-2", () => ({ Chart: () => null }));

const renderPage = (Page: React.ComponentType) =>
  renderWithProviders(
    <MemoryRouter>
      <Page />
    </MemoryRouter>
  );

describe("design system guides", () => {
  it.each([
    ["Accessibility", Accessibility, "1. Kontras teks"],
    ["Component Guidelines", ComponentGuidelines, "1. Tombol"],
    ["Iconography", Iconography, "1. Satu pustaka: Lucide"],
    ["Theming", Theming, "1. Yang bisa diatur pengguna"],
    ["Content & Format", Content, "1. Gaya bahasa"],
    ["Data Visualization", DataVisualization, "1. Memilih bentuk"],
  ])("renders %s without errors", (_, Page, title) => {
    const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    renderPage(Page);

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(logError).not.toHaveBeenCalled();
    logError.mockRestore();
  });

  it("shows each data state in Patterns", async () => {
    const user = userEvent.setup();
    renderPage(Patterns);

    await user.click(screen.getByLabelText("Kosong"));
    expect(await screen.findByRole("heading", { name: "Belum ada tag" })).toBeInTheDocument();
    await user.click(screen.getByLabelText("Gagal"));
    expect(await screen.findByText("Server tidak merespons.")).toBeInTheDocument();
  });
});
