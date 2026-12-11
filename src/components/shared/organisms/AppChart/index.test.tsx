import { screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import AppChart, { CHART_PALETTE, niceMax } from "."
import { renderWithProviders } from "@/test/test-utils"

describe("niceMax", () => {
  it("rounds the axis maximum up to a readable value", () => {
    expect(niceMax(873)).toBe(1000)
    expect(niceMax(42)).toBe(50)
    expect(niceMax(0)).toBe(1)
    expect(niceMax(3)).toBe(5)
  })
})

describe("AppChart", () => {
  it("renders a line chart with a legend entry per series", () => {
    renderWithProviders(
      <AppChart
        type="line"
        labels={["Sen", "Sel", "Rab"]}
        series={[
          { name: "Penjualan", values: [10, 20, 15] },
          { name: "Target", values: [12, 18, 20], color: "#ef4444" },
        ]}
      />
    )

    expect(screen.getByRole("img", { name: "Grafik" })).toBeInTheDocument()
    expect(screen.getByText("Penjualan")).toBeInTheDocument()
    expect(screen.getByText("Target")).toBeInTheDocument()
  })

  it("renders a bar chart and uses the palette when no color is given", () => {
    const { container } = renderWithProviders(
      <AppChart type="bar" labels={["A", "B"]} series={[{ name: "Q1", values: [5, 8] }]} />
    )

    const bars = container.querySelectorAll("rect")
    expect(bars).toHaveLength(2)
    expect(bars[0]).toHaveAttribute("fill", CHART_PALETTE[0])
  })

  it("renders pie percentages in the legend", () => {
    renderWithProviders(
      <AppChart
        type="pie"
        data={[
          { label: "Online", value: 3 },
          { label: "Offline", value: 1 },
        ]}
      />
    )

    expect(screen.getByText("Online (75%)")).toBeInTheDocument()
    expect(screen.getByText("Offline (25%)")).toBeInTheDocument()
  })

  it("shows an empty message when there is no data", () => {
    renderWithProviders(<AppChart type="pie" data={[{ label: "X", value: 0 }]} />)

    expect(screen.getByText("Tidak ada data")).toBeInTheDocument()
  })
})
