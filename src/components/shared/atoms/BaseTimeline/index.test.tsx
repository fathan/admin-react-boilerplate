import { screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import BaseTimeline from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseTimeline", () => {
  it("renders every item in order with its title, description and time", () => {
    renderWithProviders(
      <BaseTimeline
        items={[
          { id: "1", title: "Pesanan dibuat", description: "Menunggu pembayaran", time: "10:00", status: "info" },
          { id: "2", title: "Pembayaran diterima", time: "10:05", status: "success" },
        ]}
      />
    )

    const list = screen.getByRole("list")
    const entries = list.querySelectorAll("li")
    expect(entries).toHaveLength(2)
    expect(screen.getByText("Pesanan dibuat")).toBeInTheDocument()
    expect(screen.getByText("Menunggu pembayaran")).toBeInTheDocument()
    expect(screen.getByText("10:05")).toBeInTheDocument()
  })

  it("renders an empty list without items", () => {
    renderWithProviders(<BaseTimeline items={[]} />)

    expect(screen.getByRole("list").querySelectorAll("li")).toHaveLength(0)
  })
})
