import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import AppChart from ".";

// jsdom tidak punya canvas 2D. Isi grafik diuji lewat `buildChartConfig`.
vi.mock("react-chartjs-2", () => ({
  Chart: ({ type, "aria-label": ariaLabel }: { type: string; "aria-label": string }) => (
    <canvas role="img" aria-label={ariaLabel} data-type={type} />
  ),
}));

describe("AppChart", () => {
  it("draws a named chart", () => {
    renderWithProviders(
      <AppChart type="line" labels={["Jan"]} series={[{ name: "A", values: [1] }]} ariaLabel="Grafik penjualan" />
    );

    expect(screen.getByRole("img", { name: "Grafik penjualan" })).toHaveAttribute("data-type", "line");
  });

  it("shows a message when there is no data", () => {
    renderWithProviders(<AppChart type="pie" data={[]} />);

    expect(screen.getByText("Tidak ada data")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
