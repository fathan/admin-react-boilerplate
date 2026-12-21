import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useIdleTimer, type IdleTimer, type UseIdleTimerOptions } from "./useIdleTimer"

const SECOND = 1000
const STORAGE_KEY = "idle-timer:last-activity"

let timer: IdleTimer

const Probe = (options: UseIdleTimerOptions) => {
  timer = useIdleTimer(options)
  return <p data-testid="state">{timer.state}</p>
}

const state = () => screen.getByTestId("state").textContent
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })
const fire = (name: string) =>
  act(() => {
    window.dispatchEvent(new Event(name))
  })

describe("useIdleTimer", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
    vi.setSystemTime(new Date(2026, 11, 21, 10, 0, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("prompts before the timeout and then goes idle", () => {
    const onPrompt = vi.fn()
    const onIdle = vi.fn()
    render(<Probe timeout={60} promptBefore={10} onPrompt={onPrompt} onIdle={onIdle} />)
    expect(state()).toBe("active")

    advance(49 * SECOND)
    expect(state()).toBe("active")

    advance(SECOND)
    expect(state()).toBe("prompted")
    expect(onPrompt).toHaveBeenCalledTimes(1)
    expect(timer.idleAt).toBe(Date.now() + 10 * SECOND)

    advance(10 * SECOND)
    expect(state()).toBe("idle")
    expect(onIdle).toHaveBeenCalledTimes(1)

    advance(60 * SECOND)
    expect(onPrompt).toHaveBeenCalledTimes(1)
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it("goes idle without a prompt when promptBefore is zero", () => {
    const onIdle = vi.fn()
    render(<Probe timeout={30} onIdle={onIdle} />)

    advance(30 * SECOND)
    expect(state()).toBe("idle")
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it("postpones the prompt on activity", () => {
    render(<Probe timeout={60} promptBefore={10} />)

    advance(40 * SECOND)
    fire("mousemove")
    advance(40 * SECOND)
    expect(state()).toBe("active")

    advance(10 * SECOND)
    expect(state()).toBe("prompted")
  })

  it("keeps the prompt open on activity unless asked otherwise", () => {
    const { unmount } = render(<Probe timeout={60} promptBefore={10} />)
    advance(50 * SECOND)
    fire("keydown")
    expect(state()).toBe("prompted")
    unmount()

    render(<Probe timeout={60} promptBefore={10} dismissPromptOnActivity />)
    advance(50 * SECOND)
    fire("keydown")
    expect(state()).toBe("active")
  })

  it("returns to active on reset", () => {
    const onActive = vi.fn()
    render(<Probe timeout={60} promptBefore={10} onActive={onActive} />)
    advance(55 * SECOND)

    act(() => timer.reset())
    expect(state()).toBe("active")
    expect(timer.idleAt).toBeNull()
    expect(onActive).toHaveBeenCalledTimes(1)

    advance(49 * SECOND)
    expect(state()).toBe("active")
  })

  it("can be revived after going idle", () => {
    render(<Probe timeout={10} />)
    advance(10 * SECOND)
    expect(state()).toBe("idle")

    act(() => timer.reset())
    expect(state()).toBe("active")
    advance(10 * SECOND)
    expect(state()).toBe("idle")
  })

  it("goes idle at once with idleNow", () => {
    const onIdle = vi.fn()
    render(<Probe timeout={60} onIdle={onIdle} />)

    act(() => timer.idleNow())
    expect(state()).toBe("idle")
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it("ignores an old activity record left by an earlier session", () => {
    localStorage.setItem(STORAGE_KEY, String(Date.now() - 3_600_000))
    render(<Probe timeout={60} />)

    expect(state()).toBe("active")
  })

  it("shares activity with other tabs", () => {
    render(<Probe timeout={60} promptBefore={10} />)
    advance(50 * SECOND)
    expect(state()).toBe("prompted")

    // Tab lain mencatat aktivitas.
    act(() => {
      localStorage.setItem(STORAGE_KEY, String(Date.now()))
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
    })
    expect(state()).toBe("active")

    advance(30 * SECOND)
    act(() => {
      localStorage.setItem(STORAGE_KEY, String(Date.now()))
    })
    // Tanpa event pun, pemeriksaan terjadwal membaca catatan tab lain.
    advance(20 * SECOND)
    expect(state()).toBe("active")
  })

  it("writes its own activity for other tabs", () => {
    render(<Probe timeout={60} />)
    advance(5 * SECOND)
    fire("mousedown")

    expect(Number(localStorage.getItem(STORAGE_KEY))).toBe(Date.now())
  })

  it("keeps tabs separate when crossTab is false", () => {
    render(<Probe timeout={60} promptBefore={10} crossTab={false} />)
    advance(50 * SECOND)

    act(() => {
      localStorage.setItem(STORAGE_KEY, String(Date.now()))
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
    })
    expect(state()).toBe("prompted")
  })

  it("catches up after the computer sleeps", () => {
    const onIdle = vi.fn()
    render(<Probe timeout={60} promptBefore={10} onIdle={onIdle} />)

    // Jam melompat tanpa timer berjalan, seperti laptop yang ditutup.
    vi.setSystemTime(Date.now() + 2 * 3_600_000)
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })

    expect(state()).toBe("idle")
    expect(onIdle).toHaveBeenCalledTimes(1)
  })

  it("does nothing while disabled", () => {
    const onIdle = vi.fn()
    render(<Probe timeout={10} onIdle={onIdle} disabled />)

    advance(60 * SECOND)
    expect(state()).toBe("active")
    expect(onIdle).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("closes the prompt when disabled while it is open", () => {
    const { rerender } = render(<Probe timeout={60} promptBefore={10} />)
    advance(50 * SECOND)
    expect(state()).toBe("prompted")

    rerender(<Probe timeout={60} promptBefore={10} disabled />)
    expect(state()).toBe("active")
  })

  it("stops after unmount", () => {
    // Jumlah timer tidak dipakai: localStorage di jsdom menjadwalkan event storage lewat timernya sendiri.
    const onPrompt = vi.fn()
    const onIdle = vi.fn()
    const { unmount } = render(<Probe timeout={60} promptBefore={10} onPrompt={onPrompt} onIdle={onIdle} />)
    unmount()

    advance(120 * SECOND)
    expect(onPrompt).not.toHaveBeenCalled()
    expect(onIdle).not.toHaveBeenCalled()
  })
})
