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

  it("renders extra content below the description", () => {
    renderWithProviders(<BaseTimeline items={[{ title: "Komentar", content: <button type="button">Balas</button> }]} />)

    expect(screen.getByRole("listitem")).toContainElement(screen.getByRole("button", { name: "Balas" }))
  })

  it("puts the content before, after, or on alternating sides of the marker", () => {
    const items = [{ title: "Satu" }, { title: "Dua" }]
    const isBeforeMarker = (text: string) => {
      const item = screen.getByText(text).closest("li")!
      const marker = item.querySelector(".chakra-timeline__indicator")!
      return !!(screen.getByText(text).compareDocumentPosition(marker) & Node.DOCUMENT_POSITION_FOLLOWING)
    }

    const { unmount } = renderWithProviders(<BaseTimeline items={items} />)
    expect([isBeforeMarker("Satu"), isBeforeMarker("Dua")]).toEqual([false, false])
    unmount()

    const start = renderWithProviders(<BaseTimeline items={items} contentPlacement="start" />)
    expect([isBeforeMarker("Satu"), isBeforeMarker("Dua")]).toEqual([true, true])
    start.unmount()

    renderWithProviders(<BaseTimeline items={items} contentPlacement="alternate" />)
    expect([isBeforeMarker("Satu"), isBeforeMarker("Dua")]).toEqual([false, true])
  })

  it("renders an empty list without items", () => {
    renderWithProviders(<BaseTimeline items={[]} />)

    expect(screen.getByRole("list").querySelectorAll("li")).toHaveLength(0)
  })
})
