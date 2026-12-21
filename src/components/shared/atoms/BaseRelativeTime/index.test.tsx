import { act, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import i18n from "@/i18n/config"
import { renderWithProviders } from "@/test/test-utils"
import BaseRelativeTime from "."

const NOW = new Date(2026, 11, 21, 10, 0, 0, 0)
const ago = (ms: number) => new Date(NOW.getTime() - ms)

describe("BaseRelativeTime", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("id")
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders the relative time in a time element", () => {
    renderWithProviders(<BaseRelativeTime date={ago(5 * 60_000)} />)

    const time = screen.getByText("5 menit yang lalu")
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("datetime", ago(5 * 60_000).toISOString())
  })

  it("accepts ISO strings and timestamps", () => {
    renderWithProviders(
      <>
        <BaseRelativeTime date={ago(3 * 3_600_000).toISOString()} />
        <BaseRelativeTime date={ago(2 * 86_400_000).getTime()} />
      </>
    )

    expect(screen.getByText("3 jam yang lalu")).toBeInTheDocument()
    expect(screen.getByText("kemarin dulu")).toBeInTheDocument()
  })

  it("updates itself as time passes", () => {
    renderWithProviders(<BaseRelativeTime date={ago(58_000)} />)
    expect(screen.getByText("58 detik yang lalu")).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("59 detik yang lalu")).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByText("1 menit yang lalu")).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText("2 menit yang lalu")).toBeInTheDocument()
  })

  it("goes from just now to seconds", () => {
    renderWithProviders(<BaseRelativeTime date={NOW} />)
    expect(screen.getByText("baru saja")).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(screen.getByText("10 detik yang lalu")).toBeInTheDocument()
  })

  it("counts down to a future date", () => {
    renderWithProviders(<BaseRelativeTime date={new Date(NOW.getTime() + 2 * 60_000)} />)
    expect(screen.getByText("dalam 2 menit")).toBeInTheDocument()

    // Tepat di batas menit; jeda pembaruan terpendek adalah 50 ms.
    act(() => {
      vi.advanceTimersByTime(50)
    })
    expect(screen.getByText("dalam 1 menit")).toBeInTheDocument()
  })

  it("does not update when live is false", () => {
    renderWithProviders(<BaseRelativeTime date={ago(58_000)} live={false} />)

    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByText("58 detik yang lalu")).toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("uses a fixed reference time without timers", () => {
    renderWithProviders(<BaseRelativeTime date={ago(0)} now={new Date(NOW.getTime() + 3_600_000)} />)

    expect(screen.getByText("1 jam yang lalu")).toBeInTheDocument()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("refreshes when the tab becomes visible again", () => {
    renderWithProviders(<BaseRelativeTime date={ago(5 * 60_000)} />)

    // Jam melompat tanpa timer berjalan, seperti tab yang lama tidur.
    vi.setSystemTime(new Date(NOW.getTime() + 3 * 3_600_000))
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })

    expect(screen.getByText("3 jam yang lalu")).toBeInTheDocument()
  })

  it("stops its timer after unmount", () => {
    const { unmount } = renderWithProviders(<BaseRelativeTime date={ago(5 * 60_000)} />)
    expect(vi.getTimerCount()).toBeGreaterThan(0)

    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("renders the fallback for empty or broken dates", () => {
    renderWithProviders(
      <>
        <BaseRelativeTime date={null} />
        <BaseRelativeTime date="rusak" fallback="Belum pernah" />
      </>
    )

    expect(screen.getByText("-")).toBeInTheDocument()
    expect(screen.getByText("Belum pernah")).toBeInTheDocument()
  })

  it("follows the app language and switches with it", async () => {
    renderWithProviders(<BaseRelativeTime date={ago(86_400_000)} />)
    expect(screen.getByText("kemarin")).toBeInTheDocument()

    await act(async () => {
      await i18n.changeLanguage("en")
    })
    expect(screen.getByText("yesterday")).toBeInTheDocument()
  })

  it("lets the locale prop override the app language", () => {
    renderWithProviders(<BaseRelativeTime date={ago(5 * 60_000)} locale="en" />)

    expect(screen.getByText("5 minutes ago")).toBeInTheDocument()
  })

  it("passes format options through", () => {
    renderWithProviders(
      <>
        <BaseRelativeTime date={ago(5 * 60_000)} formatStyle="short" />
        <BaseRelativeTime date={ago(86_400_000)} numeric="always" />
        <BaseRelativeTime date={ago(8 * 86_400_000)} absoluteAfter={7 * 86_400} />
      </>
    )

    expect(screen.getByText("5 mnt lalu")).toBeInTheDocument()
    expect(screen.getByText("1 hari yang lalu")).toBeInTheDocument()
    expect(screen.getByText("13 Des 2026, 10:00")).toBeInTheDocument()
  })

  it("renders custom content through children", () => {
    renderWithProviders(
      <BaseRelativeTime date={ago(5 * 60_000)}>
        {({ text, unit }) => `Diperbarui ${text} (${unit})`}
      </BaseRelativeTime>
    )

    expect(screen.getByText("Diperbarui 5 menit yang lalu (minute)")).toBeInTheDocument()
  })

  it("passes text props to the element", () => {
    renderWithProviders(<BaseRelativeTime date={ago(5 * 60_000)} className="text-muted" data-testid="waktu" />)

    expect(screen.getByTestId("waktu")).toHaveClass("text-muted")
  })

  it("is focusable only when the tooltip is on", () => {
    renderWithProviders(
      <>
        <BaseRelativeTime date={ago(60_000)} />
        <BaseRelativeTime date={ago(120_000)} showTooltip={false} />
      </>
    )

    expect(screen.getByText("1 menit yang lalu")).toHaveAttribute("tabindex", "0")
    expect(screen.getByText("2 menit yang lalu")).not.toHaveAttribute("tabindex")
  })

  it("shows the full date in a tooltip on hover", async () => {
    vi.useRealTimers()
    const date = new Date(2026, 11, 21, 9, 55, 30)
    const user = userEvent.setup()
    renderWithProviders(<BaseRelativeTime date={date} now={NOW} />)

    await user.hover(screen.getByText("4 menit yang lalu"))

    await waitFor(() => {
      expect(screen.getByText("Senin, 21 Desember 2026, 09:55:30")).toBeInTheDocument()
    })
  })
})
