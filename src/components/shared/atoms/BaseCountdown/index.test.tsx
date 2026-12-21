import { act, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Provider } from "@/components/ui/provider"
import i18n from "@/i18n/config"
import { renderWithProviders } from "@/test/test-utils"
import BaseCountdown from "."

const NOW = new Date(2026, 11, 21, 10, 0, 0, 0)
const SECOND = 1000
const DAY = 24 * 60 * 60 * SECOND
const later = (ms: number) => new Date(NOW.getTime() + ms)

/** Maju per detik, supaya efek React sempat menjadwalkan timer berikutnya seperti di browser. */
const advance = (ms: number) => {
  for (let left = ms; left > 0; left -= SECOND) {
    act(() => {
      vi.advanceTimersByTime(Math.min(SECOND, left))
    })
  }
}

describe("BaseCountdown", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("id")
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("counts down a duration every second", () => {
    renderWithProviders(<BaseCountdown duration={60} />)
    expect(screen.getByText("1:00")).toBeInTheDocument()

    advance(SECOND)
    expect(screen.getByText("0:59")).toBeInTheDocument()

    advance(9 * SECOND)
    expect(screen.getByText("0:50")).toBeInTheDocument()
  })

  it("calls onComplete once and stops at zero", () => {
    const onComplete = vi.fn()
    renderWithProviders(<BaseCountdown duration={2} onComplete={onComplete} />)

    advance(2 * SECOND)
    expect(screen.getByText("0:00")).toBeInTheDocument()
    expect(screen.getByRole("timer")).toHaveAttribute("data-status", "completed")
    expect(onComplete).toHaveBeenCalledTimes(1)

    advance(5 * SECOND)
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it("shows completedText when done", () => {
    renderWithProviders(<BaseCountdown duration={1} completedText="Promo berakhir" />)

    advance(SECOND)
    expect(screen.getByText("Promo berakhir")).toBeInTheDocument()
  })

  it("counts down to a target date", () => {
    renderWithProviders(<BaseCountdown target={later(2 * DAY + 3 * 3_600_000 + 15 * 60_000 + 20 * SECOND)} />)

    expect(screen.getByText("2 hari 03:15:20")).toBeInTheDocument()
  })

  it("accepts an ISO string target", () => {
    renderWithProviders(<BaseCountdown target={later(90 * SECOND).toISOString()} />)

    expect(screen.getByText("1:30")).toBeInTheDocument()
  })

  it("is complete at once for a past target without calling onComplete", () => {
    const onComplete = vi.fn()
    renderWithProviders(<BaseCountdown target={later(-SECOND)} onComplete={onComplete} completedText="Selesai" />)

    expect(screen.getByText("Selesai")).toBeInTheDocument()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("waits for start when autoStart is false", () => {
    renderWithProviders(
      <BaseCountdown duration={10} autoStart={false}>
        {({ text, status, start }) => (
          <button type="button" onClick={start}>
            {text} {status}
          </button>
        )}
      </BaseCountdown>
    )
    expect(screen.getByRole("button")).toHaveTextContent("0:10 idle")

    advance(3 * SECOND)
    expect(screen.getByRole("button")).toHaveTextContent("0:10 idle")

    act(() => {
      screen.getByRole("button").click()
    })
    advance(3 * SECOND)
    expect(screen.getByRole("button")).toHaveTextContent("0:07 running")
  })

  it("pauses, resumes, resets and restarts", () => {
    let controls: { pause: () => void; resume: () => void; reset: () => void; start: () => void } | undefined
    renderWithProviders(
      <BaseCountdown duration={10}>
        {(state) => {
          controls = state
          return <span data-testid="value">{state.text}</span>
        }}
      </BaseCountdown>
    )
    const value = () => screen.getByTestId("value").textContent

    advance(2 * SECOND)
    act(() => controls?.pause())
    advance(5 * SECOND)
    expect(value()).toBe("0:08")

    act(() => controls?.resume())
    advance(3 * SECOND)
    expect(value()).toBe("0:05")

    act(() => controls?.reset())
    advance(2 * SECOND)
    expect(value()).toBe("0:10")

    act(() => controls?.start())
    advance(SECOND)
    expect(value()).toBe("0:09")
  })

  it("restarts when the duration changes", () => {
    const { rerender } = renderWithProviders(<BaseCountdown duration={10} />)
    advance(4 * SECOND)
    expect(screen.getByText("0:06")).toBeInTheDocument()

    rerender(
      <Provider>
        <BaseCountdown duration={30} />
      </Provider>
    )
    expect(screen.getByText("0:30")).toBeInTheDocument()
  })

  it("supports other formats", () => {
    renderWithProviders(
      <>
        <BaseCountdown duration={299} format="mm:ss" />
        <BaseCountdown duration={3605} format="long" />
      </>
    )

    expect(screen.getByText("04:59")).toBeInTheDocument()
    expect(screen.getByText("1 jam 5 detik")).toBeInTheDocument()
  })

  it("renders segments with labels", () => {
    renderWithProviders(<BaseCountdown variant="segments" target={later(DAY + 2 * 3_600_000 + 3 * 60_000 + 4 * SECOND)} />)

    for (const [value, label] of [["01", "hari"], ["02", "jam"], ["03", "menit"], ["04", "detik"]]) {
      expect(screen.getByText(value!)).toBeInTheDocument()
      expect(screen.getByText(label!)).toBeInTheDocument()
    }
  })

  it("hides the day segment below one day and accepts custom segments and labels", () => {
    renderWithProviders(
      <>
        <BaseCountdown variant="segments" duration={3 * 60} data-testid="auto" />
        <BaseCountdown
          variant="segments"
          duration={2 * 3600}
          segments={["minutes", "seconds"]}
          segmentLabels={{ minutes: "Mnt", seconds: "Dtk" }}
          data-testid="custom"
        />
      </>
    )

    expect(screen.getByTestId("auto")).not.toHaveTextContent("hari")
    expect(screen.getByTestId("custom")).toHaveTextContent("120Mnt:00Dtk")
  })

  it("marks the last seconds as urgent", () => {
    renderWithProviders(<BaseCountdown duration={12} urgentThreshold={10} />)
    expect(screen.getByRole("timer")).not.toHaveAttribute("data-urgent")

    advance(2 * SECOND)
    expect(screen.getByRole("timer")).toHaveAttribute("data-urgent", "true")
  })

  it("has a timer role with a spoken label and a duration attribute", () => {
    renderWithProviders(<BaseCountdown duration={299} />)

    expect(screen.getByRole("timer")).toHaveAttribute("aria-label", "4 menit 59 detik")
    expect(screen.getByText("4:59")).toHaveAttribute("datetime", "PT4M59S")
  })

  it("follows the app language", async () => {
    renderWithProviders(<BaseCountdown target={later(2 * DAY + 5 * SECOND)} />)
    expect(screen.getByText("2 hari 00:00:05")).toBeInTheDocument()

    await act(async () => {
      await i18n.changeLanguage("en")
    })
    expect(screen.getByText("2 days 00:00:05")).toBeInTheDocument()
  })

  it("catches up when the tab becomes visible again", () => {
    const onComplete = vi.fn()
    renderWithProviders(<BaseCountdown duration={60} onComplete={onComplete} />)

    // Jam melompat tanpa timer berjalan, seperti tab yang lama tidur.
    vi.setSystemTime(later(90 * SECOND))
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })

    expect(screen.getByText("0:00")).toBeInTheDocument()
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it("stops its timer after unmount", () => {
    const { unmount } = renderWithProviders(<BaseCountdown duration={60} />)
    unmount()

    expect(vi.getTimerCount()).toBe(0)
  })

  it("renders the fallback without a valid target or duration", () => {
    renderWithProviders(
      <>
        <BaseCountdown />
        <BaseCountdown target="rusak" fallback="Tidak ada jadwal" />
      </>
    )

    expect(screen.getByText("-")).toBeInTheDocument()
    expect(screen.getByText("Tidak ada jadwal")).toBeInTheDocument()
  })
})
