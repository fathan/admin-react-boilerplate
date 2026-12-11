import { act, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest"
import BaseClock from "."
import { renderWithProviders } from "@/test/test-utils"

describe("BaseClock", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
    vi.setSystemTime(new Date(2026, 11, 11, 9, 5, 7, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders the current time as HH:mm:ss", () => {
    renderWithProviders(<BaseClock />)

    expect(screen.getByText("09:05:07")).toBeInTheDocument()
  })

  it("ticks every second", () => {
    renderWithProviders(<BaseClock />)

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(screen.getByText("09:05:08")).toBeInTheDocument()
  })

  it("renders HH:mm when format is set", () => {
    renderWithProviders(<BaseClock format="HH:mm" />)

    expect(screen.getByText("09:05")).toBeInTheDocument()
  })

  it("shows the date when showDate is set", () => {
    renderWithProviders(<BaseClock showDate />)

    expect(screen.getByText("Friday, 11 December 2026")).toBeInTheDocument()
  })

  it("stops ticking after unmount", () => {
    const { unmount } = renderWithProviders(<BaseClock />)
    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })
})
