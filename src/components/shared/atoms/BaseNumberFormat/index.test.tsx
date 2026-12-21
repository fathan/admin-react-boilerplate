import { act, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Provider } from "@/components/ui/provider"
import i18n from "@/i18n/config"
import { renderWithProviders } from "@/test/test-utils"
import BaseNumberFormat from "."

describe("BaseNumberFormat", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("id")
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("formats numbers and currency", () => {
    renderWithProviders(
      <>
        <BaseNumberFormat value={1234567.891} />
        <BaseNumberFormat value={1500000} type="currency" />
        <BaseNumberFormat value="2500000.00" type="currency" />
      </>
    )

    expect(screen.getByText("1.234.567,89")).toBeInTheDocument()
    expect(screen.getByText("Rp 1.500.000")).toBeInTheDocument()
    expect(screen.getByText("Rp 2.500.000")).toBeInTheDocument()
  })

  it("formats percentages, file sizes and words", () => {
    renderWithProviders(
      <>
        <BaseNumberFormat value={12.5} type="percent" />
        <BaseNumberFormat value={2516582} type="fileSize" />
        <BaseNumberFormat value={1500000} type="terbilang" terbilangUnit="rupiah" terbilangCase="sentence" />
      </>
    )

    expect(screen.getByText("12,5%")).toBeInTheDocument()
    expect(screen.getByText("2,4 MB")).toBeInTheDocument()
    expect(screen.getByText("Satu juta lima ratus ribu rupiah")).toBeInTheDocument()
  })

  it("renders the fallback for empty or broken values", () => {
    renderWithProviders(
      <>
        <BaseNumberFormat value={null} />
        <BaseNumberFormat value="abc" fallback="Belum ada data" />
      </>
    )

    expect(screen.getByText("-")).toBeInTheDocument()
    expect(screen.getByText("Belum ada data")).toBeInTheDocument()
  })

  it("adds a prefix and a suffix", () => {
    renderWithProviders(<BaseNumberFormat value={99000} type="currency" suffix="/bulan" data-testid="harga" />)

    expect(screen.getByTestId("harga")).toHaveTextContent("Rp 99.000/bulan")
  })

  it("shows the full value in a tooltip for compact numbers", async () => {
    const user = userEvent.setup()
    renderWithProviders(<BaseNumberFormat value={1500000} type="currency" compact />)

    const compact = screen.getByText("Rp 1,5 jt")
    expect(compact).toHaveAttribute("tabindex", "0")

    await user.hover(compact)
    await waitFor(() => {
      expect(screen.getByText("Rp 1.500.000")).toBeInTheDocument()
    })
  })

  it("has no tooltip when the value is already complete", () => {
    renderWithProviders(
      <>
        <BaseNumberFormat value={1500000} type="currency" />
        <BaseNumberFormat value={1500000} type="currency" compact showTooltip={false} />
      </>
    )

    expect(screen.getByText("Rp 1.500.000")).not.toHaveAttribute("tabindex")
    expect(screen.getByText("Rp 1,5 jt")).not.toHaveAttribute("tabindex")
  })

  it("colours trends and can invert them", () => {
    renderWithProviders(
      <>
        <BaseNumberFormat value={12.5} type="percent" showSign trend data-testid="naik" />
        <BaseNumberFormat value={-3.4} type="percent" trend data-testid="turun" />
        <BaseNumberFormat value={0} type="percent" trend data-testid="tetap" />
      </>
    )

    expect(screen.getByTestId("naik")).toHaveTextContent("+12,5%")
    expect(screen.getByTestId("naik")).toHaveAttribute("data-trend", "up")
    expect(screen.getByTestId("turun")).toHaveAttribute("data-trend", "down")
    expect(screen.getByTestId("tetap")).toHaveAttribute("data-trend", "flat")
    expect(screen.getByTestId("naik").querySelector("svg")).not.toBeNull()
  })

  it("follows the app language and switches with it", async () => {
    renderWithProviders(<BaseNumberFormat value={1234.5} />)
    expect(screen.getByText("1.234,5")).toBeInTheDocument()

    await act(async () => {
      await i18n.changeLanguage("en")
    })
    expect(screen.getByText("1,234.5")).toBeInTheDocument()
  })

  it("lets the locale prop override the app language", () => {
    renderWithProviders(<BaseNumberFormat value={1234.5} locale="en" />)

    expect(screen.getByText("1,234.5")).toBeInTheDocument()
  })

  describe("animation", () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] })
    })

    const frames = (ms: number) =>
      act(() => {
        vi.advanceTimersByTime(ms)
      })

    it("counts up from zero and reads the final value to screen readers", () => {
      renderWithProviders(<BaseNumberFormat value={1000} animate data-testid="angka" />)

      // Teks yang terlihat bergerak; teks tersembunyi untuk pembaca layar sudah nilai akhir.
      expect(screen.getByText("1.000")).toBeInTheDocument()
      frames(200)
      const moving = Number(screen.getByTestId("angka").querySelector("[aria-hidden]")?.textContent?.replace(/\./g, ""))
      expect(moving).toBeGreaterThan(0)
      expect(moving).toBeLessThan(1000)

      frames(1000)
      expect(screen.getByTestId("angka")).toHaveTextContent(/^1\.000$/)
    })

    it("continues from the shown value when the value changes", () => {
      const { rerender } = renderWithProviders(<BaseNumberFormat value={100} animate={400} data-testid="angka" />)
      frames(500)
      expect(screen.getByTestId("angka")).toHaveTextContent(/^100$/)

      rerender(
        <Provider>
          <BaseNumberFormat value={200} animate={400} data-testid="angka" />
        </Provider>
      )
      frames(100)
      const moving = Number(screen.getByTestId("angka").querySelector("[aria-hidden]")?.textContent)
      expect(moving).toBeGreaterThan(100)
      expect(moving).toBeLessThan(200)

      frames(400)
      expect(screen.getByTestId("angka")).toHaveTextContent(/^200$/)
    })

    it("does not animate words", () => {
      renderWithProviders(<BaseNumberFormat value={25} type="terbilang" animate />)

      expect(screen.getByText("dua puluh lima")).toBeInTheDocument()
    })

    it("skips the animation when the user prefers reduced motion", () => {
      const original = window.matchMedia
      window.matchMedia = ((query: string) => ({ ...original(query), matches: query.includes("reduce") })) as typeof window.matchMedia
      try {
        renderWithProviders(<BaseNumberFormat value={1000} animate data-testid="angka" />)
        expect(screen.getByTestId("angka")).toHaveTextContent(/^1\.000$/)
      } finally {
        window.matchMedia = original
      }
    })
  })
})
